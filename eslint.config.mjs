import { defineConfig, globalIgnores } from 'eslint/config'
import expo from 'eslint-config-expo/flat.js'
import prettier from 'eslint-config-prettier'

export default defineConfig([
  globalIgnores(['**/node_modules/', '**/dist/', '**/storybook-static/', '**/.expo/', 'web/']),
  expo,
  prettier,
  {
    settings: {
      'import/resolver': {
        typescript: {
          project: ['app/tsconfig.json', 'api/tsconfig.json', 'shared/tsconfig.json', 'storybook/tsconfig.json'],
        },
      },
    },
  },
])
