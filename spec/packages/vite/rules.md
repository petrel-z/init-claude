# Vite 开发规范

> Vite 是一个极速的前端构建工具，提供极速的开发体验

## 项目初始化

### 创建项目

```bash
# 使用官方模板
npm create vite@latest my-app -- --template react
npm create vite@latest my-app -- --template vue
npm create vite@latest my-app -- --template vanilla-ts

# 交互式选择
npm create vite@latest
```

### 手动配置

```bash
# 初始化项目
mkdir my-app && cd my-app
npm init -y

# 安装 Vite
npm install -D vite

# 添加脚本
# package.json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

## 配置文件

### vite.config.ts

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  // 基础路径
  base: '/',

  // 服务器配置
  server: {
    port: 3000,
    host: true,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },

  // 构建配置
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
  },

  // 路径别名
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
    },
  },

  // CSS 配置
  css: {
    modules: {
      localsConvention: 'camelCase',
      generateScopedName: '[name]__[local]___[hash:base64:5]',
    },
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/variables.scss" as *;`,
      },
    },
  },

  // 优化依赖
  optimizeDeps: {
    include: ['react', 'react-dom'],
    exclude: ['@custom/package'],
  },
});
```

### 分环境配置

```typescript
// vite.config.ts
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());

  return {
    server: {
      port: mode === 'development' ? 3000 : 8080,
      proxy: {
        '/api': {
          target: env.VITE_API_URL,
          changeOrigin: true,
        },
      },
    },
  };
});
```

## 开发服务器

### 基础配置

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    // 端口
    port: 3000,

    // 监听所有地址
    host: '0.0.0.0',

    // 自动打开浏览器
    open: true,

    // 强制端口（如果 3000 被占用则退出）
    strictPort: true,

    // HTTPS
    https: true,

    // HMR 配置
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 5173,
    },

    // CORS
    cors: true,

    // 预转换文件
    warmup: {
      clientFiles: ['./src/App.tsx', './src/main.tsx'],
    },
  },
});
```

### API 代理

```typescript
export default defineConfig({
  server: {
    proxy: {
      // 简单代理
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },

      // 带重写
      '/api/v1': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/v1/, '/api'),
      },

      // WebSocket 代理
      '/ws': {
        target: 'ws://localhost:8080',
        ws: true,
      },

      // 多代理
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/cdn': {
        target: 'http://cdn.example.com',
        changeOrigin: true,
      },
    },
  },
});
```

## 插件系统

### 官方插件

```bash
# React
npm install -D @vitejs/plugin-react

# Vue
npm install -D @vitejs/plugin-vue

# Preact
npm install -D @vitejs/plugin-preact

# Solid
npm install -D vite-plugin-solid

# Svelte
npm install -D @sveltejs/vite-plugin-svelte
```

### 常用插件

```bash
# 类型检查
npm install -D vite-plugin-checker

# 压缩
npm install -D vite-plugin-compression

# 图片优化
npm install -D vite-plugin-image-optimizer

# HTML 模板
npm install -D vite-plugin-html

# 环境变量
npm install -D vite-plugin-environment
```

### 插件配置

```typescript
import checker from 'vite-plugin-checker';
import viteCompression from 'vite-plugin-compression';

export default defineConfig({
  plugins: [
    react(),

    // TypeScript 类型检查
    checker({
      typescript: true,
      eslint: {
        lintCommand: 'eslint "./src/**/*.{ts,tsx}"',
      },
    }),

    // Gzip 压缩
    viteCompression({
      algorithm: 'gzip',
      ext: '.gz',
    }),

    // Brotli 压缩
    viteCompression({
      algorithm: 'brotliCompress',
      ext: '.br',
    }),
  ],
});
```

## 构建优化

### 代码分割

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // 框架代码
          vendor: ['react', 'react-dom'],

          // 路由
          router: ['react-router-dom'],

          // 大型库
          lodash: ['lodash-es'],
          moment: ['moment'],

          // 按需加载
          charts: () => {
            return 'node_modules/echarts/index.js';
          },
        },
      },
    },
  },
});
```

### 资源处理

```typescript
export default defineConfig({
  build: {
    // 输出目录
    outDir: 'dist',

    // 资源目录
    assetsDir: 'assets',

    // 资源大小限制
    assetsInlineLimit: 4096,

    // Source map
    sourcemap: 'hidden',

    // 压缩
    minify: 'terser',

    // Terser 配置
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },

    // 目标浏览器
    target: 'es2015',

    // CSS 代码分割
    cssCodeSplit: true,

    // 生成 manifest
    manifest: true,

    // 清空输出目录
    emptyOutDir: true,
  },
});
```

### 预览构建

```typescript
export default defineConfig({
  build: {
    // 构建配置
  },
  preview: {
    port: 4173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
      },
    },
  },
});
```

## 环境变量

### .env 文件

```bash
# .env
VITE_API_URL=https://api.example.com
VITE_APP_TITLE=我的应用

# .env.development
VITE_API_URL=http://localhost:8080
VITE_DEBUG=true

# .env.production
VITE_API_URL=https://api.example.com
VITE_DEBUG=false
```

### 使用环境变量

```typescript
// 访问环境变量
const apiUrl = import.meta.env.VITE_API_URL;
const appTitle = import.meta.env.VITE_APP_TITLE;

// TypeScript 类型定义
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_TITLE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

## 静态资源处理

### 资源导入

```typescript
// 直接导入 URL
import logo from './assets/logo.png';
// <img src={logo} />

// 导入为 URL
import videoUrl from './video.mp4?url';

// 导入为文本
import workerCode from './worker?worker';

// 原始内容
import raw from './file.txt?raw';

// 图片响应式
import imgSources from './image.png?w=100;200;300';
```

### 公共目录

```
my-app/
├── public/          # 公共目录（直接复制到输出）
│   ├── favicon.ico
│   └── robots.txt
└── src/
```

```typescript
// 访问公共目录资源
<img src="/favicon.ico" />
```

## CSS 处理

### CSS Modules

```typescript
// vite.config.ts
export default defineConfig({
  css: {
    modules: {
      localsConvention: 'camelCase',
      generateScopedName: '[name]__[local]___[hash:base64:5]',
    },
  },
});

// 使用
import styles from './Button.module.css';
<button className={styles.primary}>按钮</button>;
```

### 预处理器

```bash
npm install -D sass less stylus
```

```typescript
// vite.config.ts
export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @use "@/styles/variables.scss" as *;
          @use "@/styles/mixins.scss" as *;
        `,
      },
      less: {
        additionalData: `@import "@/styles/variables.less";`,
      },
    },
  },
});
```

### PostCSS

```bash
npm install -D postcss postcss-import autoprefixer tailwindcss
```

```javascript
// postcss.config.js
export default {
  plugins: {
    'postcss-import': {},
    'tailwindcss/nesting': {},
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

## 高级功能

### SSR 配置

```typescript
// vite.config.ts
export default defineConfig({
  ssr: {
    // 外部化 SSR 依赖
    external: ['some-ssr-incompatible-package'],

    // 优化依赖
    optimizeDeps: {
      disabled: true,
    },
  },
});

// SSR 构建
await vite.build({
  ssr: './src/entry-server.ts',
});
```

### Web Workers

```typescript
// 创建 Worker
const worker = new Worker(
  new URL('./worker.ts', import.meta.url),
  { type: 'module' }
);

// 共享 Worker
const sharedWorker = new SharedWorker(
  new URL('./worker.ts', import.meta.url),
  { type: 'module' }
);
```

### WebAssembly

```typescript
// 导入 WASM
import wasmModule from './module.wasm?init';

const instance = await wasmModule();
const result = instance.exports.add(1, 2);
```

## 最佳实践

### 1. 开发体验优化

```typescript
export default defineConfig({
  // 快速热重载
  server: {
    hmr: {
      overlay: true,
    },
  },

  // 优化依赖预构建
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
    exclude: ['@custom/package'],
  },

  // 预热常用文件
  server: {
    warmup: {
      clientFiles: ['./src/main.tsx', './src/App.tsx'],
      ssrFiles: ['./src/server.ts'],
    },
  },
});
```

### 2. 生产优化

```typescript
export default defineConfig({
  build: {
    // 启用 CSS 代码分割
    cssCodeSplit: true,

    // 生成 manifest 用于 preload
    manifest: true,

    // 启用 rollup 分析
    rollupOptions: {
      plugins: [
        // 可视化分析
        visualizer({
          filename: 'dist/stats.html',
        }),
      ],
    },
  },
});
```

### 3. 多页面应用

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about/index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
});
```

### 4. 库模式

```typescript
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'MyLib',
      fileName: 'my-lib',
      formats: ['es', 'cjs', 'umd'],
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
});
```

### 5. 性能监控

```typescript
// vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    visualizer({
      filename: 'dist/stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

## 常见问题

### 1. 处理动态导入

```typescript
// 动态导入组件
const Module = await import(`./modules/${name}.tsx`);

// 预加载提示
<link rel="modulepreload" href="/assets/large-module.js">
```

### 2. 处理循环依赖

```typescript
// 使用 dynamic import 打破循环
const module = await import('./other-module');
```

### 3. 处理大型 monorepo

```typescript
// 使用 workspace: 协议
// pnpm-workspace.yaml
packages:
  - 'packages/*'

// vite.config.ts
export default defineConfig({
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
});
```
