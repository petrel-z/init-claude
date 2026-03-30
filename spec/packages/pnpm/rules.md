## PNPM 使用规范

### 依赖安装

- 使用 `pnpm add` 安装生产依赖
- 使用 `pnpm add -D` 安装开发依赖
- 使用 `pnpm remove` 卸载依赖
- 优先使用 pnpm 而不是 npm/yarn

### 脚本运行

- 使用 `pnpm run <script>` 运行自定义脚本
- 使用 `pnpm dev` 启动开发服务器
- 使用 `pnpm build` 构建生产版本
- 使用 `pnpm test` 运行测试

### Workspace

-  monorepo 项目使用 pnpm workspace
- 每个子包必须有独立的 package.json
- 使用 `pnpm -r` 运行递归命令
