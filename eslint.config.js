// @ts-check

const eslint = require('@eslint/js');
const { defineConfig, globalIgnores } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const eslintConfigPrettier = require('eslint-config-prettier');

module.exports = defineConfig([
    globalIgnores(['projects/**/*', '**/api.generated.ts']),
    {
        files: ['**/*.ts'],
        extends: [eslint.configs.recommended, tseslint.configs.recommended, angular.configs.tsRecommended],
        processor: angular.createProcessor(),
        rules: {
            '@angular-eslint/component-selector': [
                'error',
                {
                    type: 'element',
                    prefix: 'fc',
                    style: 'kebab-case',
                },
            ],
            '@angular-eslint/directive-selector': [
                'error',
                {
                    type: 'attribute',
                    prefix: 'fc',
                    style: 'camelCase',
                },
            ],
            '@typescript-eslint/explicit-member-accessibility': [
                'off',
                {
                    accessibility: 'explicit',
                },
            ],
            '@typescript-eslint/member-delimiter-style': [
                'off',
                {
                    multiline: {
                        delimiter: 'none',
                        requireLast: true,
                    },
                    singleline: {
                        delimiter: 'semi',
                        requireLast: false,
                    },
                },
            ],
            '@typescript-eslint/naming-convention': [
                'error',
                {
                    selector: 'enum',
                    format: ['PascalCase'],
                },
            ],
            '@typescript-eslint/semi': ['off', null],
            '@typescript-eslint/type-annotation-spacing': 'off',
            'arrow-parens': ['off', 'always'],
            'brace-style': ['off', 'off'],
            'eol-last': 'off',
            'linebreak-style': 'off',
            'max-len': [
                'error',
                {
                    ignoreRegExpLiterals: false,
                    ignoreStrings: true,
                    ignorePattern: '^import|^export',
                    code: 120,
                },
            ],
            'new-parens': 'off',
            'newline-per-chained-call': 'off',
            'no-extra-semi': 'off',
            'no-irregular-whitespace': 'off',
            'no-trailing-spaces': 'off',
            'no-underscore-dangle': 'off',
            'space-before-function-paren': 'off',
            'space-in-parens': ['off', 'never'],
            'no-shadow': 'off',
            '@typescript-eslint/no-shadow': ['error'],
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '_',
                },
            ],
        },
    },
    {
        files: ['**/*.html'],
        extends: [angular.configs.templateRecommended],
        rules: {},
    },
]);
