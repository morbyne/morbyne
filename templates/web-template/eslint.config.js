import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';
import vitest from '@vitest/eslint-plugin';
import playwright from 'eslint-plugin-playwright';
import { nodeTests, componentTests, pageTests } from './scripts/test-files.ts';

const extraFileExtensions = ['.svelte'];
const typed = [
	...nodeTests,
	...componentTests,
	...pageTests,
	'src/**/*.{ts,js,svelte}',
	'scripts/**/*.{ts,js}',
	'*.ts'
];
const deniedImports = [
	'moment',
	'request',
	'node-fetch',
	'dotenv',
	'svelte/store',
	'$app/stores'
].map((name) => ({ name, message: 'use the current stack boundary' }));

export default defineConfig(
	includeIgnoreFile(path.resolve(import.meta.dirname, '.gitignore')),
	{ ignores: ['**/.git/**', '**/playwright-report/**', '**/test-results/**', '**/.vitest/**'] },
	js.configs.recommended,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: deniedImports,
					patterns: [
						{
							group: ['$env/*', '$app/environment', '$lib', '$lib/*'],
							message: 'use the kit 3 imports'
						}
					]
				}
			],
			'no-unneeded-ternary': 'error',
			'no-useless-return': 'error',
			'no-useless-rename': 'error',
			'no-useless-concat': 'error',
			'no-else-return': 'error',
			'no-nested-ternary': 'error'
		}
	},
	{
		files: typed,
		extends: [ts.configs.strictTypeChecked],
		languageOptions: { parserOptions: { projectService: true, extraFileExtensions } },
		rules: {
			'no-undef': 'off',
			'@typescript-eslint/no-unsafe-type-assertion': 'error',
			'@typescript-eslint/switch-exhaustiveness-check': [
				'error',
				{ considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: false }
			],
			'@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
			'@typescript-eslint/restrict-template-expressions': [
				'error',
				{
					allowAny: false,
					allowBoolean: false,
					allowNever: false,
					allowNullish: false,
					allowNumber: true,
					allowRegExp: false
				}
			],
			'@typescript-eslint/strict-boolean-expressions': [
				'error',
				{ allowNullableNumber: false, allowNullableString: false, allowNullableBoolean: true }
			],
			'@typescript-eslint/prefer-nullish-coalescing': [
				'error',
				{ ignorePrimitives: { boolean: true }, ignoreConditionalTests: true }
			],
			'no-restricted-syntax': [
				'error',
				{
					selector: 'TSAsExpression > TSAsExpression.expression',
					message: 'double assertion hides a real type error'
				},
				{
					selector: 'ConditionalExpression > ConditionalExpression.test',
					message: 'split the nested decision'
				}
			]
		}
	},
	svelte.configs.recommended,
	{
		files: ['**/*.svelte', '**/*.svelte.js', '**/*.svelte.ts'],
		languageOptions: {
			parserOptions: { parser: ts.parser, projectService: true, extraFileExtensions }
		},
		rules: {
			'svelte/no-top-level-browser-globals': 'error',
			'svelte/no-ignored-unsubscribe': 'error',
			'svelte/button-has-type': 'error',
			'svelte/no-bind-value-on-checkable-inputs': 'error',
			'svelte/prefer-derived-over-derived-by': 'error',
			'svelte/prefer-const': 'error',
			'svelte/no-at-const-tags': 'error',
			'svelte/no-extra-reactive-curlies': 'error'
		}
	},
	{
		files: [...nodeTests, ...componentTests],
		plugins: { vitest },
		rules: {
			...vitest.configs.recommended.rules,
			'vitest/no-focused-tests': 'error',
			'vitest/no-conditional-in-test': 'error',
			'vitest/max-nested-describe': ['error', { max: 2 }],
			'vitest/no-restricted-matchers': [
				'error',
				{ toBeTruthy: 'assert the actual value', toBeDefined: 'assert the actual value' }
			]
		}
	},
	{
		files: pageTests,
		plugins: { playwright },
		rules: {
			...playwright.configs['flat/recommended'].rules,
			'playwright/no-focused-test': 'error',
			'playwright/no-wait-for-timeout': 'error',
			'playwright/no-networkidle': 'error'
		}
	},
	prettier,
	svelte.configs.prettier
);
