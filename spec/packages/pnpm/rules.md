# PNPM 使用规范

> 本规范适用于使用 PNPM 作为包管理器的项目

## 为什么选择 PNPM

- **节省磁盘空间**：使用硬链接和符号链接，避免重复安装
- **安装速度快**：并行安装，依赖提升优化
- **严格性**：避免隐式依赖，确保依赖关系正确
- **Workspace 支持**：优秀的 monorepo 支持

## 依赖安装

### 基本命令

```bash
# 安装生产依赖
pnpm add express
pnpm add axios

# 安装开发依赖
pnpm add -D typescript
pnpm add -D @types/node

# 安装全局依赖（不推荐）
pnpm add -g <package>

# 卸载依赖
pnpm remove express
pnpm remove -D typescript

# 安装所有依赖
pnpm install
pnpm i  # 简写

# 清理缓存
pnpm store prune
```

### 版本管理

```bash
# 安装指定版本
pnpm add express@4.18.0

# 安装最新版本
pnpm add express@latest

# 更新依赖
pnpm update express
pnpm up express  # 简写

# 更新所有依赖
pnpm update --latest
```

## 脚本运行

### 基本命令

```bash
# 运行自定义脚本
pnpm run build
pnpm run test
pnpm run lint

# 运行开发服务器
pnpm dev        # 等同于 pnpm run dev

# 运行其他包的脚本（workspace 模式）
pnpm -w run build
```

### 常用脚本配置

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext ts,tsx",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "clean": "rm -rf dist"
  }
}
```

## Workspace

### 配置结构

```
project/
├── pnpm-workspace.yaml
├── package.json
└── packages/
    ├── shared/
    │   └── package.json
    ├── web/
    │   └── package.json
    └── api/
        └── package.json
```

### pnpm-workspace.yaml

```yaml
packages:
  # 所有子目录
  - 'packages/*'
  # 特定目录
  - 'apps/*'
  # 排除测试目录
  - '!**/test/**'
```

### Workspace 命令

```bash
# 运行所有包的脚本
pnpm -r run build

# 运行指定包的脚本
pnpm --filter web run build
pnpm --filter @my/api run build

# 运行依赖顺序
pnpm -r --stream run build

# 添加 workspace 依赖
pnpm add --filter web shared
pnpm add -w shared  # 添加到根 package.json
```

### 依赖共享

```json
// packages/web/package.json
{
  "name": "@my/web",
  "dependencies": {
    "@my/shared": "workspace:*"  // 使用 workspace 协议
  }
}
```

## 依赖管理最佳实践

### 版本策略

```json
{
  "dependencies": {
    // 推荐：语义化版本
    "express": "^4.18.0",

    // 避免：使用 * 或 latest
    "bad-package": "*",

    // 推荐：固定版本（关键依赖）
    "critical-lib": "1.2.3",

    // 推荐：workspace 协议（monorepo）
    "@my/shared": "workspace:*"
  }
}
```

### pnpm-lock.yaml

- **必须提交**到版本控制
- 确保团队依赖一致
- CI/CD 构建可重现

### 检查依赖

```bash
# 检查过时的依赖
pnpm outdated

# 检查安全漏洞
pnpm audit

# 自动修复安全漏洞
pnpm audit fix

# 查看依赖树
pnpm why <package>
pnpm list --depth=10
```

## 常见问题

### hoisted 依赖问题

```bash
# 查看依赖提升情况
pnpm ls -r

# 强制链接 workspace 依赖
pnpm install --force
```

### 磁盘空间

```bash
# 查看缓存大小
pnpm store path

# 清理未使用的缓存
pnpm store prune
```

### 迁移自 npm/yarn

```bash
# 删除旧的 lock 文件
rm package-lock.json yarn.lock

# 重新安装
rm -rf node_modules
pnpm install
```

## CI/CD 配置

### GitHub Actions

```yaml
- uses: pnpm/action-setup@v2
  with:
    version: 8

- run: pnpm install --frozen-lockfile
- run: pnpm run build
- run: pnpm run test
```

### Docker

```dockerfile
FROM node:20-alpine

RUN npm install -g pnpm

WORKDIR /app
COPY pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY . .
RUN pnpm build

CMD ["node", "dist/index.js"]
```

## 与其他包管理器对比

| 特性 | npm | yarn | pnpm |
|------|-----|------|------|
| 安装速度 | 慢 | 中 | 快 |
| 磁盘空间 | 多 | 中 | 少 |
| 严格性 | 中 | 中 | 高 |
| Workspace | 基础 | 好 | 优秀 |
| 兼容性 | 高 | 高 | 高 |
