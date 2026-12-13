import { describe, expect, it } from 'vitest';
import { checkLayers } from './css-layers.ts';

describe('named layer participation', () => {
	it('accepts nested rules, a named external import, and a checked local stylesheet', () => {
		expect(
			checkLayers([
				{
					path: 'site.css',
					source:
						'@import "vendor.css" layer(vendor); @import "base.css"; @layer app { @media print { p { color: black } } }'
				},
				{ path: 'base.css', source: '@layer reset { body { margin: 0 } }' }
			])
		).toEqual([]);
	});

	it('rejects an external import without a named layer', () => {
		expect(checkLayers([{ path: 'site.css', source: '@import "vendor.css";' }])).toEqual([
			{ path: 'site.css', offset: 0, message: 'import needs a named layer' }
		]);
	});

	it.each(['static', 'build'])('checks a root-relative import against %s', (root) => {
		expect(
			checkLayers(
				[
					{ path: `${root}/site.css`, source: '@import "/base.css";' },
					{ path: `${root}/base.css`, source: '@layer app { body { margin: 0 } }' }
				],
				root
			)
		).toEqual([]);
	});

	it('rejects anonymous layers even when the imported stylesheet passes on its own', () => {
		expect(
			checkLayers([
				{ path: 'site.css', source: '@import "./base.css" layer;' },
				{ path: 'base.css', source: '@layer app { p { color: black } }' }
			])
		).toEqual([{ path: 'site.css', offset: 0, message: 'import needs a named layer' }]);

		expect(
			checkLayers([{ path: 'site.css', source: '@layer { @layer app { p { color: black } } }' }])
		).toEqual([{ path: 'site.css', offset: 0, message: 'layer block needs a name' }]);
	});

	it('checks standalone keyframes with fractional offsets', () => {
		expect(
			checkLayers([
				{ path: 'static/fade.css', source: '@layer app { @keyframes fade { .5% { opacity: 0 } } }' }
			])
		).toEqual([]);
	});

	it('does not excuse a bare file that is also linked directly', () => {
		expect(
			checkLayers([
				{
					path: 'src/routes/app.css',
					source: '@import "../../static/base.css" layer(reset);'
				},
				{ path: 'static/base.css', source: 'body { margin: 0 }' },
				{
					path: 'src/routes/+layout.svelte',
					source: '<svelte:head><link rel="stylesheet" href="/base.css" /></svelte:head>'
				}
			])
		).toEqual([{ path: 'static/base.css', offset: 0, message: 'style outside a named layer' }]);
	});

	it('rejects bare rules after an order statement and inside a condition', () => {
		expect(
			checkLayers([
				{ path: 'site.css', source: '@layer reset, app; @media print { p { color: black } }' }
			]).map((problem) => problem.message)
		).toEqual(['style outside a named layer']);
	});

	it('rejects bare rules in a scoped style', () => {
		expect(
			checkLayers([
				{ path: 'Demo.svelte', source: '<p>Test</p><style>@layer app; p { color: black }</style>' }
			]).map((problem) => problem.message)
		).toEqual(['style outside a named layer']);
	});
});
