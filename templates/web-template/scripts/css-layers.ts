import { dirname, extname, resolve } from 'node:path';
import postcss, { type ChildNode } from 'postcss';
import valueParser from 'postcss-value-parser';
import { parse } from 'svelte/compiler';

export type Sheet = { path: string; source: string };
type Problem = { path: string; offset: number; message: string };

function stylesheet(sheet: Sheet) {
	if (extname(sheet.path) !== '.svelte') {
		return { source: sheet.source, offset: 0 };
	}
	try {
		const { css } = parse(sheet.source, { modern: true });
		return { source: css?.content.styles ?? '', offset: css?.content.start ?? 0 };
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		throw new Error(`${sheet.path}: ${message}`, { cause: error });
	}
}

function importSite(prelude: string, file: string, servedRoot: string) {
	const [address, layer] = valueParser(prelude).nodes.filter(
		(node) => node.type !== 'space' && node.type !== 'comment'
	);
	const arg =
		address?.type === 'function' && address.value.toLowerCase() === 'url'
			? address.nodes[0]
			: address;
	const path = arg?.value;
	let target: string | undefined;
	if (path !== undefined && !path.startsWith('//') && !/^[\w+.-]+:/.test(path)) {
		target = path.startsWith('/') ? resolve(servedRoot, `.${path}`) : resolve(dirname(file), path);
	}
	const isLayer = layer?.value.toLowerCase() === 'layer';
	const named =
		layer?.type === 'function' &&
		isLayer &&
		layer.nodes.some((node) => node.type === 'word' && node.value.length > 0);
	return {
		target,
		named,
		anonymous: isLayer && !named
	};
}

export function checkLayers(sheets: Sheet[], servedRoot = 'static'): Problem[] {
	const paths = new Set(sheets.map(({ path }) => resolve(path)));
	const problems: Problem[] = [];

	function walk(path: string, nodes: ChildNode[], inside: boolean, base: number) {
		for (const node of nodes) {
			const offset = base + (node.source?.start?.offset ?? 0);
			if (node.type === 'atrule') {
				const name = node.name.toLowerCase();
				if (name === 'import') {
					const { target, named, anonymous } = importSite(node.params, path, servedRoot);
					const checked = target !== undefined && paths.has(target);
					if (anonymous || (!inside && !named && !checked)) {
						problems.push({ path, offset, message: 'import needs a named layer' });
					}
					continue;
				}
				if (node.nodes) {
					const layer = name === 'layer';
					if (layer && node.params.trim() === '') {
						problems.push({ path, offset, message: 'layer block needs a name' });
						continue;
					}
					walk(path, node.nodes, inside || layer, base);
				}
			} else if (node.type !== 'comment' && !inside) {
				problems.push({ path, offset, message: 'style outside a named layer' });
			}
		}
	}

	for (const sheet of sheets) {
		const { source, offset } = stylesheet(sheet);
		const root = postcss.parse(source, { from: sheet.path });
		walk(sheet.path, root.nodes, false, offset);
	}
	return problems;
}
