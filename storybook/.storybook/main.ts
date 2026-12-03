import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-native-web-vite'

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

const config: StorybookConfig = {
  stories: ['../docs/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  framework: { name: '@storybook/react-native-web-vite', options: {} },
  viteFinal: async config => {
    config.resolve ??= {}
    config.resolve.alias = [
      { find: /^expo-router$/, replacement: at('./expo-router.tsx') },
      { find: /^@\//, replacement: at('../../app/src/') },
      { find: /^@assets\//, replacement: at('../../app/assets/') },
      ...(Array.isArray(config.resolve.alias) ? config.resolve.alias : []),
    ]
    return config
  },
}
export default config
