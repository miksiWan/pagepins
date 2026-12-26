import js from '@eslint/js'
import ts from 'typescript-eslint'
export default [
  {ignores:['dist/**','release/**','node_modules/**','reports/**','test-results/**']},
  js.configs.recommended,
  ...ts.configs.recommended,
  {rules:{'@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_',caughtErrorsIgnorePattern:'^_'}]}},
  {files:['scripts/*.mjs'],languageOptions:{globals:{process:'readonly',console:'readonly',Buffer:'readonly',URL:'readonly'}}}
]
