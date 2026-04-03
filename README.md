# init-claude

> CLI 工具用于根据用户选择的技术栈自动生成 Claude Code 的权限配置和 Rules 文件

## 功能特性

- **项目结构自动检测** - 自动识别项目中的技术栈（Node.js, TypeScript, Git, PNPM, React 等）
- **交互式技术栈选择** - 通过 inquirer 提供友好的用户交互
- **权限配置预览与确认** - 在写入配置前显示将要进行的更改
- **自动生成配置** - 一键生成 `.claude/settings.local.json` 和 `.claude/rules/*.md`
- **备份机制** - 覆盖现有配置前自动创建备份

## 安装

### 方式一：npx 直接运行（推荐）

```bash
npx init-claude init
```

### 方式二：全局安装

```bash
npm install -g init-claude
```

### 方式三：本地开发模式

```bash
# 克隆项目
git clone <repo>
cd init-claude

# 安装依赖
npm install

# 运行
npx tsx src/cli.ts init
```

## 快速开始

### 初始化项目

在项目根目录运行：

```bash
npx init-claude init
```

或开发模式运行：

```bash
npx tsx src/cli.ts init
```

命令执行流程：

1. 自动检测项目技术栈
2. 交互式确认要选择的技术栈
3. 预览权限配置变更
4. 写入配置文件和 Rules 文件

### 检查配置状态

```bash
npx init-claude doctor
```

输出示例：

```
Claude Code Configuration Status
--------------------------------
[√] .claude directory exists
[√] permissions.json exists
[√] Rules files: node.md, git.md, ts.md
```

### 清理配置

```bash
npx init-claude clean
```

删除所有由 init-claude 生成的配置文件。

## 支持的技术栈

| 技术栈 | 说明 | 优先级 |
|--------|------|--------|
| Node.js | Node.js 开发基础权限 | P0 |
| Git | Git 版本控制权限 | P0 |
| TypeScript | TypeScript 开发权限 | P0 |
| PNPM | PNPM 包管理权限 | P1 |
| React | React 开发规范 | P1 |
| Vue.js | Vue.js 前端开发规范 | P1 |
| Next.js | Next.js 全栈开发规范 | P1 |
| Svelte | Svelte 前端开发规范 | P2 |
| NestJS | NestJS 后端开发规范 | P2 |
| Tailwind CSS | Tailwind CSS 样式规范 | P2 |
| Docker | Docker 容器化部署规范 | P2 |
| Bun | Bun JavaScript 运行时 | P2 |
| Vite | Vite 前端构建工具 | P2 |
| Vitest | Vitest 测试框架 | P2 |
| Prisma | Prisma ORM 数据库工具 | P2 |
| ESLint + Prettier | 代码规范与格式化 | P2 |
| Python | Python 开发规范 | P2 |
| Go | Go 语言开发规范 | P2 |
| Java | Java 开发规范 | P2 |

## 配置说明

### 权限配置 (permissions.json)

生成的权限配置遵循 Claude Code 的格式：

```json
{
  "allow": [
    "Bash(read:*.ts)",
    "Bash(write:*.ts)"
  ],
  "ask": [
    "Bash(git push:*)"
  ]
}
```

### Rules 文件

每个技术栈生成对应的 Rules 文件：

- `.claude/rules/node.md` - Node.js 开发规范
- `.claude/rules/git.md` - Git 工作流规范
- `.claude/rules/ts.md` - TypeScript 编码规范
- `.claude/rules/pnpm.md` - PNPM 使用规范
- `.claude/rules/react.md` - React 开发规范

## 开发

### 本地开发

```bash
# 克隆项目
git clone <repo>
cd init-claude

# 安装依赖
npm install

# 编译
npm run build

# 开发模式运行
npm run dev

# 运行测试
npm test
```

### 测试

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

测试覆盖：
- 单元测试：核心模块功能测试
- 集成测试：模块联动测试
- E2E 测试：完整命令流程测试

## 项目结构

```
init-claude/
├── src/
│   ├── cli.ts              # CLI 入口
│   ├── core/               # 核心模块
│   │   ├── SpecLoader.ts   # 加载权限规范
│   │   ├── PermissionMerger.ts  # 合并权限配置
│   │   ├── RulesGenerator.ts    # 生成 Rules 文件
│   │   ├── BackupManager.ts     # 备份管理
│   │   └── ProjectDetector.ts   # 项目检测
│   ├── commands/           # CLI 命令
│   │   ├── init.ts
│   │   ├── doctor.ts
│   │   └── clean.ts
│   └── models/
│       └── types.ts        # 类型定义
├── spec/                   # 权限规范底库
│   ├── global/
│   │   └── common-rules.md
│   └── packages/
│       ├── node/
│       ├── git/
│       ├── ts/
│       ├── pnpm/
│       └── react/
├── tests/
│   ├── unit/               # 单元测试
│   ├── integration/        # 集成测试
│   └── e2e/                # E2E 测试
└── package.json
```

## Trust Tier 模型

init-claude 使用固定的 **Balanced** Trust Tier 模型：

- **Strict**: 所有操作都需要二次确认
- **Balanced** (默认): 普通操作允许，高风险操作需要确认
- **Autonomous**: 所有操作允许

## 许可证

MIT
