import { dirname, extname, resolve } from 'node:path';
import valueParser from 'postcss-value-parser';
import { parse, parseCss } from 'svelte/compiler';

type Rule = ReturnType<typeof parseCss>['children'][number];
type Node = Extract<Rule, { type: 'Rule' }>['block']['children'][number];

export type Sheet = { path: string; source: string };
type Problem = { path: string; offset: number; message: string };

function children(sheet: Sheet) {
	return extname(sheet.path) === '.svelte'
		? (parse(sheet.source, { modern: true }).css?.children ?? [])
		: parseCss(sheet.source).children;
}

function importSite(prelude: string, file: string) {
	const [address, layer] = valueParser(prelude).nodes.filter(
		(node) => node.type !== 'space' && node.type !== 'comment'
	);
	const arg =
		address?.type === 'function' && address.value.toLowerCase() === 'url'
			? address.nodes[0]
			: address;
	const path = arg?.value;
	return {
		target:
			path !== undefined && (path.startsWith('./') || path.startsWith('../'))
				? resolve(dirname(file), path)
				: undefined,
		named:
			layer?.type === 'function' &&
			layer.value.toLowerCase() === 'layer' &&
			layer.nodes.some((node) => node.type === 'word' && node.value.length > 0)
	};
}

export function checkLayers(sheets: Sheet[]): Problem[] {
	const paths = new Set(sheets.map(({ path }) => resolve(path)));
	const problems: Problem[] = [];

	function walk(path: string, nodes: Node[], inside: boolean) {
		for (const node of nodes) {
			if (node.type === 'Atrule') {
				const name = node.name.toLowerCase();
				if (name === 'import') {
					const { target, named } = importSite(node.prelude, path);
					const checked = target !== undefined && paths.has(target);
					if (!inside && !named && !checked) {
						problems.push({ path, offset: node.start, message: 'import needs a named layer' });
					}
					continue;
				}
				if (node.block) {
					walk(
						path,
						node.block.children,
						inside || (name === 'layer' && node.prelude.trim() !== '')
					);
				}
			} else if (!inside) {
				problems.push({ path, offset: node.start, message: 'style outside a named layer' });
			}
		}
	}

	for (const sheet of sheets) {
		walk(sheet.path, children(sheet), false);
	}
	return problems;
}
