import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { checkLayers } from './css-layers.ts';

function readSheets(directory: string, extensions: Set<string>) {
	return readdirSync(directory, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && extensions.has(extname(entry.name)))
		.map((entry) => {
			const path = join(entry.parentPath, entry.name);
			return { path, source: readFileSync(path, 'utf8') };
		});
}

const build = process.argv[2] === 'build';
const sheets = build
	? readSheets('build', new Set(['.css']))
	: readSheets('src', new Set(['.css', '.svelte']));
if (!build && existsSync('static')) sheets.push(...readSheets('static', new Set(['.css'])));
if (build && sheets.length === 0) throw new Error('production build contains no stylesheets');
const problems = checkLayers(sheets, build ? 'build' : 'static');
for (const { path, offset, message } of problems) console.error(`${path}:${offset}: ${message}`);
if (problems.length > 0) process.exitCode = 1;
