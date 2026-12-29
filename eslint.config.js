import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist/', '.netlify/'] },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  { files: ['src/**'], languageOptions: { globals: globals.browser } },
  { files: ['netlify/**', '*.config.js'], languageOptions: { globals: globals.node } },
]
