# Bun 开发规范

> Bun 是一个快速的 JavaScript 运行时，旨在成为 Node.js 的替代品

## 安装与配置

### 安装 Bun

```bash
# macOS 和 Linux
curl -fsSL https://bun.sh/install | bash

# Windows
powershell -c "irm bun.sh/install.ps1 | iex"

# npm
npm install -g bun
```

### 项目初始化

```bash
# 创建新项目
bun init

# 初始化 package.json
bun init -y

# 创建 TypeScript 项目
bun init --typescript
```

### bunfig.toml 配置

```toml
# bunfig.toml

# 端口配置
port = 3000

# 热重载
hot = true

# 自动安装依赖
autoInstall = true

# 环境文件
env = [".env", ".env.local"]

# 加载器
[loaders]
".svg" = "file"
".png" = "file"
```

## 包管理

### 安装依赖

```bash
# 安装依赖（比 npm 快 20-30 倍）
bun install

# 添加依赖
bun add express
bun add -D @types/node  # 开发依赖
bun add -o optional-dep  # 可选依赖

# 安装指定版本
bun add express@latest
bun add lodash@^4.17.21

# 从 lockfile 安装
bun install --frozen-lockfile
```

### 依赖管理

```bash
# 移除依赖
bun remove lodash

# 更新依赖
bun update
bun update express  # 更新指定包

# 查看依赖
bun pm ls
bun pm outdated

# 清理缓存
bun pm cache rm
```

### package.json

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "module": "index.ts",
  "scripts": {
    "dev": "bun run --hot src/index.ts",
    "build": "bun build src/index.ts --outdir ./dist",
    "test": "bun test",
    "lint": "bunx eslint src/"
  },
  "dependencies": {
    "hono": "^4.0.0"
  },
  "devDependencies": {
    "@types/bun": "^1.0.0",
    "typescript": "^5.0.0"
  }
}
```

## 运行脚本

### 运行 TypeScript

```bash
# 直接运行 TypeScript（无需编译）
bun run src/index.ts

# 带参数运行
bun run src/index.ts --port 3000

# 热重载模式
bun run --hot src/index.ts

# 监听模式
bun run --watch src/index.ts
```

### 运行 npm scripts

```bash
# 运行 package.json 中的脚本
bun run dev
bun run build
bun run test

# 简写
bun dev
bun build
bun test
```

### 运行任意命令

```bash
# 使用 bunx（类似 npx）
bunx create-react-app my-app
bunx prisma migrate dev
bunx tsc --noEmit
```

## 内置测试运行器

### 基础测试

```typescript
// index.test.ts
import { expect, test, describe, beforeEach, afterEach } from 'bun:test';
import { add } from './index';

describe('数学函数', () => {
  test('加法函数', () => {
    expect(add(1, 2)).toBe(3);
    expect(add(-1, 1)).toBe(0);
  });

  test('对象相等', () => {
    const obj = { name: 'test' };
    expect(obj).toEqual({ name: 'test' });
  });

  test('数组操作', () => {
    const arr = [1, 2, 3];
    expect(arr).toContain(2);
    expect(arr).toHaveLength(3);
  });
});
```

### 异步测试

```typescript
test('异步函数', async () => {
  const result = await fetchData();
  expect(result).toBeDefined();
});

test('Promise 拒绝', async () => {
  await expect(async () => {
    await throwingFunction();
  }).toThrow();
});
```

### Mock 和 Spy

```typescript
import { mock, spyOn } from 'bun:test';

test('mock 函数', () => {
  const mockFn = mock((x: number) => x * 2);
  expect(mockFn(5)).toBe(10);
  expect(mockFn).toHaveBeenCalledTimes(1);
  expect(mockFn).toHaveBeenCalledWith(5);
});

test('spyOn', () => {
  const obj = { method: () => 'original' };
  const spy = spyOn(obj, 'method').mockReturnValue('mocked');

  expect(obj.method()).toBe('mocked');
  spy.mockRestore();
});
```

### Mock 模块

```typescript
import { mockModule } from 'bun:test';

mockModule('./api', {
  fetchData: () => Promise.resolve({ id: 1 }),
});

test('使用 mock 模块', async () => {
  const { getUser } = await import('./service');
  const user = await getUser(1);
  expect(user.id).toBe(1);
});
```

### 生命周期钩子

```typescript
describe('数据库测试', () => {
  beforeAll(async () => {
    // 连接数据库
    await db.connect();
  });

  beforeEach(async () => {
    // 每个测试前清空数据
    await db.clear();
  });

  afterEach(async () => {
    // 清理
  });

  afterAll(async () => {
    // 关闭数据库
    await db.disconnect();
  });

  test('测试 1', () => {
    // ...
  });
});
```

## 构建工具

### 基础构建

```bash
# 构建项目
bun build src/index.ts --outdir ./dist

# 生产环境
bun build src/index.ts --outdir ./dist --minify

# 指定目标
bun build src/index.ts --target browser
bun build src/index.ts --target node
bun build src/index.ts --target bun
```

### 构建配置

```bash
# 代码分割
bun build src/index.ts --outdir ./dist --splitting

# 外部依赖
bun build src/index.ts --outdir ./dist --external express

# 定义环境变量
bun build src/index.ts --outdir ./dist --define process.env.NODE_ENV=\"production\"

# 生成 source map
bun build src/index.ts --outdir ./dist --sourcemap
```

### 编程式构建

```typescript
// build.ts
import { build } from 'bun';

await build({
  entrypoints: ['./src/index.ts'],
  outdir: './dist',
  minify: true,
  target: 'node',
  sourcemap: 'inline',
  external: ['express'],
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});
```

## Web 服务器

### 使用 Bun.serve

```typescript
// server.ts
const server = Bun.serve({
  port: 3000,
  fetch(req: Request) {
    const url = new URL(req.url);

    if (url.pathname === '/') {
      return new Response('Hello World');
    }

    if (url.pathname === '/api' && req.method === 'POST') {
      return Response.json({ success: true });
    }

    return new Response('Not Found', { status: 404 });
  },
  error(error) {
    console.error('Server error:', error);
    return new Response('Internal Server Error', { status: 500 });
  },
});

console.log(`Server running at http://localhost:${server.port}`);
```

### WebSocket

```typescript
Bun.serve({
  port: 3000,
  websocket: {
    open(ws) {
      console.log('Client connected');
      ws.subscribe('chat');
    },
    message(ws, message) {
      // 广播消息
      ws.publish('chat', message);
    },
    close(ws) {
      console.log('Client disconnected');
      ws.unsubscribe('chat');
    },
  },
  fetch(req, server) {
    if (server.upgrade(req)) {
      return;
    }
    return new Response('WebSocket upgrade failed');
  },
});
```

### 静态文件服务

```typescript
Bun.serve({
  port: 3000,
  fetch(req) {
    const url = new URL(req.url);

    // 静态文件
    if (url.pathname.startsWith('/static/')) {
      const filePath = `./public${url.pathname}`;
      const file = Bun.file(filePath);
      return new Response(file);
    }

    return new Response('Hello');
  },
});
```

## 文件系统 API

### Bun.file()

```typescript
// 读取文件
const file = Bun.file('package.json');
const text = await file.text();
const json = await file.json();
const bytes = await file.bytes();
const arrayBuffer = await file.arrayBuffer();

// 写入文件
await Bun.write('output.txt', 'Hello World');
await Bun.write('data.json', JSON.stringify(data));

// 检查文件
Bun.file('test.txt').exists;
```

### 目录操作

```typescript
// 创建目录
await Bun.mkdir('new-dir', { recursive: true });

// 列出目录
const entries = await Array.fromAsync(Bun.ls('./src'));

// 复制文件
await Bun.copyFile('src/index.ts', 'dist/index.ts');

// 删除文件
await Bun.unlink('temp.txt');
```

## 环境变量

### .env 文件

```bash
# .env
DATABASE_URL=postgres://localhost:5432/mydb
API_KEY=your-api-key
PORT=3000

# .env.local (不提交到 git)
DEBUG=true
```

### 使用环境变量

```typescript
// 自动加载 .env
Bun.env;

// 访问
const dbUrl = Bun.env.DATABASE_URL;
const apiKey = process.env.API_KEY;

// 设置
Bun.env.NODE_ENV = 'production';
```

## SQLite（内置）

```typescript
import { Database } from 'bun:sqlite';

// 创建数据库
const db = new Database('mydb.sqlite');

// 执行 SQL
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL
  )
`);

// 插入
const stmt = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)');
stmt.run('张三', 'zhangsan@example.com');

// 查询
const user = db.prepare('SELECT * FROM users WHERE id = ?').get(1);

// 查询所有
const users = db.prepare('SELECT * FROM users').all();

// 事务
const insertUser = db.transaction((name: string, email: string) => {
  stmt.run(name, email);
});

insertUser('李四', 'lisi@example.com');
```

## 最佳实践

### 1. 项目结构

```
my-app/
├── src/
│   ├── index.ts         # 入口文件
│   ├── routes/          # 路由
│   ├── middleware/      # 中间件
│   └── utils/           # 工具函数
├── tests/               # 测试文件
│   └── index.test.ts
├── public/              # 静态文件
├── package.json
├── tsconfig.json
└── bunfig.toml          # Bun 配置
```

### 2. TypeScript 配置

```json
{
  "compilerOptions": {
    "lib": ["ESNext"],
    "module": "esnext",
    "target": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "types": ["bun-types"]
  },
  "include": ["src/**/*"]
}
```

### 3. 性能优化

```typescript
// 使用 Buffer 而不是字符串
const buffer = await file.bytes();

// 使用流处理大文件
const stream = file.stream();

// 批量数据库操作
const insertUsers = db.transaction((users: User[]) => {
  for (const user of users) {
    stmt.run(user.name, user.email);
  }
});
```

### 4. 调试

```bash
# 开启调试日志
BUN_DEBUG=1 bun run src/index.ts

# 查看详细的性能分析
bun run --profile src/index.ts
```

## 迁移指南

### 从 Node.js 迁移

```typescript
// Node.js → Bun
import { readFile } from 'fs/promises';     // ❌
import { readFile } from 'node:fs/promises'; // ✅ Bun 支持

// 或者使用 Bun API
const text = await Bun.file('file.txt').text(); // ✅ 更快
```

### 兼容性

- ✅ CommonJS 模块
- ✅ ES 模块
- ✅ npm 包（大多数兼容）
- ✅ TypeScript
- ❌ 某些原生模块需要重新编译
