import path from 'path';
import copy from 'rollup-plugin-copy';
import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import vue from '@vitejs/plugin-vue';

import { version } from './package.json';
import sourceResolve from '../../vite.sourceResolve';

export const getAliases = () => {
  const aliases = [
    {
      find: /^@superdoc\/(?!common|contracts|geometry-utils|pm-adapter|layout-engine|layout-bridge|painter-dom|style-engine|measuring-dom|word-layout|url-validation|preset-geometry|super-editor|locale-utils|font-utils)(.*)/,
      replacement: path.resolve(__dirname, './src/$1'),
    },
    { find: '@stores', replacement: fileURLToPath(new URL('./src/stores', import.meta.url)) },
    {
      find: '@superdoc/super-editor/docx-zipper',
      replacement: path.resolve(__dirname, '../super-editor/src/core/DocxZipper.js'),
    },
    {
      find: '@superdoc/super-editor/toolbar',
      replacement: path.resolve(__dirname, '../super-editor/src/components/toolbar/Toolbar.vue'),
    },
    {
      find: '@superdoc/super-editor/file-zipper',
      replacement: path.resolve(__dirname, '../super-editor/src/core/super-converter/zipper.js'),
    },
    {
      find: '@superdoc/super-editor/converter/internal',
      replacement: path.resolve(__dirname, '../super-editor/src/core/super-converter'),
    },
    {
      find: '@superdoc/super-editor/converter',
      replacement: path.resolve(__dirname, '../super-editor/src/core/super-converter/SuperConverter.js'),
    },
    {
      find: '@superdoc/super-editor/editor',
      replacement: path.resolve(__dirname, '../super-editor/src/core/Editor.ts'),
    },
    {
      find: '@superdoc/super-editor/super-input',
      replacement: path.resolve(__dirname, '../super-editor/src/components/SuperInput.vue'),
    },
    {
      find: '@superdoc/super-editor/ai-writer',
      replacement: path.resolve(__dirname, '../super-editor/src/core/components/AIWriter.vue'),
    },
    { find: '@superdoc/super-editor/style.css', replacement: path.resolve(__dirname, '../super-editor/src/style.css') },
    {
      find: '@superdoc/super-editor/presentation-editor',
      replacement: path.resolve(__dirname, '../super-editor/src/index.js'),
    },
    { find: '@superdoc/super-editor', replacement: path.resolve(__dirname, '../super-editor/src/index.js') },
    { find: '@', replacement: '@superdoc/super-editor' },
    ...sourceResolve.alias,
  ];

  return aliases;
};

export default defineConfig(() => {
  return {
    base: './',
    define: {
      __APP_VERSION__: JSON.stringify(version),
      __IS_DEBUG__: true,
    },
    plugins: [
      vue(),
      nodePolyfills(),
      copy({
        targets: [
          {
            src: 'node_modules/pdfjs-dist/web/images/*',
            dest: 'dist-web/images',
          },
        ],
        hook: 'writeBundle',
      }),
    ],
    build: {
      outDir: 'dist-web',
      emptyOutDir: true,
      target: 'es2022',
    },
    resolve: {
      alias: getAliases(),
      extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
      conditions: ['source'],
    },
    css: {
      postcss: './postcss.config.mjs',
    },
    server: {
      port: 9094,
      host: '0.0.0.0',
      fs: {
        allow: [
          path.resolve(__dirname, '../super-editor'),
          path.resolve(__dirname, '../layout-engine'),
          '../',
          '../../',
        ],
      },
    },
  };
});
