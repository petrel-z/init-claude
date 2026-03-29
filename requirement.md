# init-claude - Claude Code 权限配置工具

## 1. 核心目标

- **只支持 Claude Code** - 专注单一 Agent，不做多 Agent 适配
- **只做本地项目配置** - 写入 `.claude/settings.local.json`
- **支持用户选择技术栈** - Node / PNPM / React / Git / Docker 等
- **权限来源由底库驱动** - 不做用户自定义规则
- **CLI 完整闭环** - 生成 → 预览 → 用户确认 → 写入

---

## 2. 底库设计（init-claude-spec）

### 2.1 目录结构

```text
spec/
├── packages/
│   ├── node/
│   │   ├── permissions.yaml      # 权限定义
│   │   └── rules.md              # Rules 定义
│   ├── pnpm/
│   │   ├── permissions.yaml
│   │   └── rules.md
│   ├── react/
│   │   ├── permissions.yaml
│   │   └── rules.md
│   ├── git/
│   │   ├── permissions.yaml
│   │   └── rules.md
│   ├── docker/
│   │   ├── permissions.yaml
│   │   └── rules.md
│   ├── swift/
│   │   ├── permissions.yaml
│   │   └── rules.md
│   └── bun/
│       ├── permissions.yaml
│       └── rules.md
└── global/
    └── common-rules.md           # 通用 rules 模板
```

### 2.2 权限包 YAML 格式示例

```yaml
# spec/packages/git/permissions.yaml
name: git
description: Git 版本控制基础权限
capabilities:
  - name: git-read
    description: 只读操作
    actions:
      - "git status"
      - "git log:*"
      - "git diff:*"
  - name: git-write
    description: 本地写入操作
    actions:
      - "git add:*"
      - "git stash:*"
      - "git branch:*"
      - "git switch:*"
      - "git checkout:*"
  - name: git-remote
    description: 远程操作（需二次确认）
    actions:
      - "git commit:*"
      - "git push:*"
      - "git merge:*"
      - "git rebase:*"
trust_tier: balanced # strict | balanced | autonomous
```

```yaml
# spec/packages/node/permissions.yaml
name: node
description: Node.js 开发基础权限
capabilities:
  - name: package-manage
    actions:
      - "npm install:*"
      - "npm run build:*"
      - "npm test:*"
      - "npm run lint:*"
      - "npm run dev:*"
      - "npm run typecheck:*"
  - name: node-exec
    actions:
      - "node:*"
      - "npx tsc:*"
  - name: file-ops
    actions:
      - "mkdir -p:*"
      - "cp:*"
      - "mv:*"
      - "cat:*"
      - "echo:*"
      - "ls:*"
      - "find:*"
      - "grep:*"
      - "wc:*"
      - "which:*"
trust_tier: balanced
```

### 2.3 核心原则

- **行为对象（capability）驱动**：命令 → 能力 → 风险 → 限制路径
- **可组合**：用户选择多个技术栈，权限合成时去重
- **Trust Tier**：每个权限包声明信任级别，合成时按规则合并
- **权限与 Rules 分离**：权限控制"能做什么"，Rules 控制"应该怎么做"

---

### 2.4 Rules 底库

### 2.4.1 Rules Markdown 格式示例

```markdown
# node/rules.md

## Node.js 开发规范

### 代码风格

- 使用 TypeScript 优先，禁止直接使用 JavaScript
- 使用 ES Module 语法（`import/export`），禁止使用 CommonJS（`require/module.exports`）
- 函数式编程优先，避免使用 class
```

```

### 命名规范

- 文件和目录使用 kebab-case：`user-service.ts`
- 类型和接口使用 PascalCase：`UserService`
- 函数和变量使用 camelCase：`getUserInfo`
- 常量使用 UPPER_SNAKE_CASE：`MAX_RETRY_COUNT`

### 错误处理

- 使用 try-catch 处理异步错误
- 禁止吞掉错误，必须 log 或 throw
- 使用自定义 Error 类区分错误类型

### 依赖管理

- 生产依赖和开发依赖必须明确区分
- 禁止使用 `*` 作为版本号
- 优先使用语义化版本：`^1.0.0`
```

```markdown
# react/rules.md

## React 开发规范

### 组件规范

- 所有组件使用函数式组件 + Hooks
- 禁止使用 class 组件
- 组件文件命名：`PascalCase.tsx`（如 `UserProfile.tsx`）

### Hooks 规范

- 自定义 Hooks 必须以 `use` 开头
- Hooks 必须在组件顶层调用，禁止在循环/条件中调用
- 复杂逻辑优先提取为自定义 Hooks

### 状态管理

- 优先使用 React Context + useReducer
- 复杂状态使用 Zustand
- 禁止滥用 useState

### 样式规范

- 使用 Tailwind CSS
- 禁止使用内联样式（`style={{}}`）
- 响应式断点：`sm:`, `md:`, `lg:`, `xl:`

### 性能优化

- 列表必须使用 key
- 大列表使用虚拟滚动
- 计算密集型操作使用 useMemo
```

### 2.4.2 通用 Rules 模板

```markdown
# global/common-rules.md

## 通用开发规范

### Git 提交规范

- 使用 Conventional Commits 格式：`<type>(<scope>): <subject>`
- type 包括：feat, fix, docs, style, refactor, test, chore
- 提交信息使用英文，首字母小写

### 代码审查

- 所有 PR 必须经过至少一人 review
- CI 必须通过才能 merge
- 禁止 force push 到主分支

### 文档要求

- 公共函数必须有 JSDoc 注释
- 复杂逻辑必须有注释说明
- README 必须包含安装和使用说明
```

---

## 3. 目标输出格式

### 3.1 `.claude/settings.local.json` 结构

```json
{
  "permissions": {
    "allow": [
      "Bash(git status)",
      "Bash(git log:*)",
      "Bash(git diff:*)",
      "Bash(git add:*)",
      "Bash(git stash:*)",
      "Bash(git branch:*)",
      "Bash(git switch:*)",
      "Bash(git checkout:*)",
      "Bash(npm test:*)",
      "Bash(npm run lint:*)",
      "Bash(npm run dev:*)",
      "Bash(npm run typecheck:*)",
      "Bash(npx tsc:*)",
      "Bash(node:*)",
      "Bash(mkdir -p:*)",
      "Bash(cp:*)",
      "Bash(mv:*)",
      "Bash(cat:*)",
      "Bash(echo:*)",
      "Bash(ls:*)",
      "Bash(find:*)",
      "Bash(grep:*)",
      "Bash(wc:*)",
      "Bash(which:*)",
      "WebSearch",
      "WebFetch(domain:github.com)",
      "Read(**)",
      "Edit(src/**)",
      "Write(src/**)"
    ],
    "ask": [
      "Bash(git commit:*)",
      "Bash(git push:*)",
      "Bash(git merge:*)",
      "Bash(git rebase:*)",
      "Bash(npm install:*)",
      "Bash(npm run build:*)",
      "Edit(package.json)",
      "Edit(tsconfig.*)",
      "Write(**)"
    ]
  }
}
```

### 3.2 `.claude/rules/` 结构（Rules 配置）

**输出目录：** `.claude/rules/`

```text
.claude/rules/
├── node.md           # Node.js 开发规范
├── pnpm.md           # PNPM 使用规范
├── react.md          # React 开发规范
├── git.md            # Git 提交规范
└── common.md         # 通用开发规范（始终生成，来自 global/common-rules.md）
```

**示例文件：** `.claude/rules/node.md`

```markdown
<!-- ⚙️ Generated by init-claude v{version} on {date} -->
<!-- DO NOT EDIT MANUALLY, run 'npx init-claude init' to regenerate -->

# Node.js 开发规范

## 代码风格

- 使用 TypeScript 优先，禁止直接使用 JavaScript
- 使用 ES Module 语法（`import/export`），禁止使用 CommonJS（`require/module.exports`）
- 函数式编程优先，避免使用 class

## 项目结构
```

src/
├── index.ts # 入口文件
├── utils/ # 工具函数
├── types/ # 类型定义
└── [feature]/ # 功能模块

```

## 命名规范

- 文件和目录使用 kebab-case：`user-service.ts`
- 类型和接口使用 PascalCase：`UserService`
- 函数和变量使用 camelCase：`getUserInfo`
- 常量使用 UPPER_SNAKE_CASE：`MAX_RETRY_COUNT`

## 错误处理

- 使用 try-catch 处理异步错误
- 禁止吞掉错误，必须 log 或 throw
- 使用自定义 Error 类区分错误类型

## 依赖管理

- 生产依赖和开发依赖必须明确区分
- 禁止使用 `*` 作为版本号
- 优先使用语义化版本：`^1.0.0`
```

**示例文件：** `.claude/rules/react.md`

```markdown
<!-- ⚙️ Generated by init-claude v{version} on {date} -->

# React 开发规范

## 组件规范

- 所有组件使用函数式组件 + Hooks
- 禁止使用 class 组件
- 组件文件命名：`PascalCase.tsx`（如 `UserProfile.tsx`）

## Hooks 规范

- 自定义 Hooks 必须以 `use` 开头
- Hooks 必须在组件顶层调用，禁止在循环/条件中调用
- 复杂逻辑优先提取为自定义 Hooks

## 状态管理

- 优先使用 React Context + useReducer
- 复杂状态使用 Zustand
- 禁止滥用 useState

## 样式规范

- 使用 Tailwind CSS
- 禁止使用内联样式（`style={{}}`）
- 响应式断点：`sm:`, `md:`, `lg:`, `xl:`
```

**可选：** 用户也可以手动创建 `.claude/rules/custom.md` 添加自定义 rules

### 3.3 权限级别说明

| 级别    | 说明         | 用户交互           |
| ------- | ------------ | ------------------ |
| `allow` | 允许直接执行 | 无需确认           |
| `ask`   | 需要用户确认 | 每次执行前弹窗确认 |
| `deny`  | 禁止执行     | 显示拒绝提示       |
|         |              |                    |

---

## 4. CLI 命令设计

### 4.1 init 命令

```bash
npx init-claude init
```

**功能流程：**

1. 检测项目结构（可选，空项目也可）
2. 检测 `.claude/` 目录是否存在
3. 交互式选择技术栈
4. 加载权限包和 Rules 模板
5. 显示权限配置和 Rules 预览
6. **用户确认是否写入** (y/N)
7. 创建备份（如配置已存在）
8. 写入配置文件

**交互示例：**

```text
$ npx init-claude init

🔍 Detecting project structure...
   Found: package.json, tsconfig.json

📁 Claude config status:
   ✓ .claude/ directory exists
   ✓ settings.local.json found (will create backup)
   ◐ rules/ not found (will create)

📦 Select tech stack (use space to select multiple):
   ◉ Node
   ◉ PNPM
   ◯ React
   ◉ Git
   ◯ Docker
   ◯ Swift

✅ Selected: node, pnpm, git

📋 Permissions preview:
┌─────────────────────────────────────────┐
│ allow: 28 permissions                   │
│ ask:   9 permissions                    │
└─────────────────────────────────────────┘

📋 Rules preview:
┌─────────────────────────────────────────┐
│ Source files:                           │
│   - global/common-rules.md              │
│   - packages/node/rules.md              │
│   - packages/pnpm/rules.md              │
│   - packages/git/rules.md               │
├─────────────────────────────────────────┤
│ Output: .claude/rules/                  │
│   - node.md                             │
│   - pnpm.md                             │
│   - git.md                              │
│   - common.md (始终生成)                │
└─────────────────────────────────────────┘

⚠️  Risk notice (permissions in 'ask' require confirmation during use):
   - "npm install:*" - package management
   - "git commit:*" - remote operations

📊 Changes preview (if config exists):
  + Add: 12 permissions (allow)
  + Add: 5 permissions (ask)
  ~ Modify: 3 permissions
  - Remove: 0 permissions

❓ Write configuration? (y/N): y

📁 Backup created: .claude/settings.local.json.bak.1709123456
✅ Configuration written successfully!
```

---

### 4.2 clean 命令（可选）

```bash
npx init-claude clean [--backups]
```

**功能：**

1. 清理过期备份文件
2. 可选参数 `--backups`：清理所有备份文件

**输出示例：**

```text
$ npx init-claude clean --backups

📁 Cleaning backups...
   Deleted: .claude/settings.local.json.bak.1709100000
   Deleted: .claude/rules/node.md.bak.1709100000
   Deleted: .claude/rules/pnpm.md.bak.1709100000

✅ Cleanup complete. Kept 3 recent backups.
```

---

### 4.3 doctor 命令（可选）

```bash
npx init-claude doctor
```

**功能：**

1. 检查当前配置中的高风险命令
2. 提示潜在风险
3. 提供安全建议
4. 检查 Rules 配置完整性

**输出示例：**

```text
$ npx init-claude doctor

🔍 Checking configuration...

✅ No critical issues found

⚠️  Warnings:
   - "git push:*" in ask list - consider if this is appropriate for your team
   - "npm run build:*" in ask list - build scripts may execute arbitrary code

💡 Suggestions:
   - Review 'ask' list to ensure it matches your team's workflow
   - Consider moving sensitive operations to 'ask' if currently in 'allow'

📋 Rules check:
   ✓ rules/node.md exists
   ✓ rules/pnpm.md exists
   ✓ rules/git.md exists
   ✓ Generated by init-claude v0.1.0
   ✓ Last updated: 2025-01-15
```

---

## 5. 权限合成逻辑

### 5.1 合成算法

```
1. 加载用户选择的所有权限包 YAML
2. 提取所有 capabilities.actions
3. 按 trust_tier 分类：
   - strict → 默认放入 ask
   - balanced → 常规操作放 allow，危险操作放 ask
   - autonomous → 大部分放 allow
4. 去重并输出最终 JSON
```

### 5.2 冲突处理规则

| 场景                   | 处理方式         |
| ---------------------- | ---------------- |
| 同一命令在多个包中出现 | 去重，只保留一份 |
| 不同 trust_tier 冲突   | 取更严格的级别   |

---

## 6. Rules 合成逻辑

### 6.1 合成算法

```
输入：用户选择的技术栈列表（如 ['node', 'react', 'git']）

1. 加载全局 common-rules.md（可选）
   - 提取通用规范内容

2. 对每个技术栈独立处理：
   - 加载 packages/{name}/rules.md
   - 解析 Markdown 结构
   - 输出到 .claude/rules/{name}.md

3. 生成文件头标记
   - 包含版本、日期、技术栈名称
```

### 6.2 输出规则

**文件命名：**

```
技术栈名 → 文件名
node     → node.md
pnpm     → pnpm.md
react    → react.md
git      → git.md
```

**文件头格式：**

```markdown
<!-- ⚙️ Generated by init-claude v{version} on {date} -->
<!-- Source: spec/packages/{name}/rules.md -->
<!-- DO NOT EDIT MANUALLY -->
```

### 6.3 合并策略

| 场景                             | 处理方式                                   |
| -------------------------------- | ------------------------------------------ |
| 同一技术栈 rules 已存在          | 检测文件头标记，有标记则覆盖，无标记则询问 |
| common-rules 与技术栈 rules 冲突 | 技术栈 rules 优先                          |
| 多个技术栈 rules 内容重复        | 各自独立，不去重                           |

---

## 7. .claude 目录处理逻辑

### 7.1 场景矩阵

| 场景             | settings.local.json | rules/      | 处理方式                                      |
| ---------------- | ------------------- | ----------- | --------------------------------------------- |
| 全新项目         | ❌                  | ❌          | 创建 settings + rules 目录 + 各技术栈 md 文件 |
| 已有配置         | ✅                  | ❌          | 备份 settings，创建 rules 目录和 md 文件      |
| 部分配置         | ❌                  | ✅          | 创建 settings，询问是否覆盖已有 rules         |
| 完整配置         | ✅                  | ✅          | 备份 settings，询问是否覆盖已有 rules         |
| 用户自定义 rules | ✅                  | ✅ (无标记) | 保留 settings，跳过或询问是否覆盖 rules       |

### 7.2 文件标记格式

每个 rules 文件头必须包含生成标记：

```markdown
<!-- ⚙️ Generated by init-claude v0.1.0 on 2025-01-15T10:30:00Z -->
<!-- Source: spec/packages/node/rules.md -->
<!-- DO NOT EDIT MANUALLY -->
```

### 7.3 备份策略

```text
备份文件命名：{filename}.bak.{timestamp}
备份保留策略：保留最近 3 次备份
清理命令：npx init-claude clean --backups
```

**备份文件示例：**

```text
.claude/
├── settings.local.json
├── settings.local.json.bak.1709100000
├── rules/
│   ├── node.md
│   ├── node.md.bak.1709100000
│   ├── pnpm.md
│   └── pnpm.md.bak.1709100000
```

### 7.4 用户确认流程

```text
场景：node.md 已存在但非 init-claude 生成

⚠️  Existing rules/node.md detected (not generated by init-claude)

❓ How to handle?
   1. Skip - Keep existing node.md (default)
   2. Backup & Replace - create backup and generate new
   3. Merge - append new rules to existing file

Select (1/2/3):
```

---

## 9. Trust Tier 定义

### 9.1 三级信任模型

| 模式                    | 说明                       | 适用场景           |
| ----------------------- | -------------------------- | ------------------ |
| **Strict**              | 大部分操作需要确认         | 生产环境、敏感项目 |
| **Balanced** (MVP 默认) | 常规操作允许，危险操作确认 | 日常开发           |
| **Autonomous**          | 尽可能允许执行             | 本地沙盒、测试环境 |

### 9.2 MVP 简化处理

- MVP 阶段**固定使用 Balanced 模式**
- 后续版本可通过 CLI 参数切换：`--trust=strict`

---

## 10. 用户操作流程（MVP）

```
1. 创建或打开项目文件夹（可以是空的）
   ↓
2. 执行：npx init-claude init
   ↓
3. 检测项目结构，推荐技术栈
   ↓
4. 用户选择技术栈（可调整默认推荐）
   ↓
5. CLI 显示权限配置和 Rules 预览
   ↓
6. 显示风险提示（ask 列表中的高危操作）
   ↓
7. 用户确认是否写入 (y/N)
   ↓
8. 创建备份（如配置已存在）→ 写入配置
   ↓
9. 完成，Claude Code 可直接使用配置的权限和 rules
```

**一次命令完成所有操作**，无需单独的 apply 命令。

---

## 11. 错误处理

| 场景                                       | 处理方式                              |
| ------------------------------------------ | ------------------------------------- |
| `.claude/` 目录不存在                      | 自动创建目录                          |
| `settings.local.json` 已存在               | 创建备份后覆盖                        |
| `rules/*.md` 已存在（非 init-claude 生成） | 询问用户是否覆盖                      |
| YAML 权限包格式错误                        | 显示错误位置，终止执行                |
| 权限包依赖缺失                             | 提示缺失的包，建议重新安装            |
| Rules 文件合并冲突                         | 技术栈 rules 优先，保留用户自定义内容 |

---

## 12. MVP 开发范围总结

### ✅ 包含

- [x] Claude Code 支持
- [x] 本地项目配置写入
- [x] 用户可选择技术栈
- [x] 权限底库驱动（Node / PNPM / React / Git / Docker / Swift / Bun）
- [x] 全局 rules 模板（common-rules）
- [x] Trust Tier（Balanced 模式）
- [x] init / doctor / clean 命令
- [x] Rules 底库（common + 技术栈专属）
- [x] rules/\*.md 自动生成（按技术栈）
- [x] .claude 目录存在/不存在场景处理
- [x] 用户自定义 rules 文件保护

### ❌ 不包含

- [ ] 全局配置支持（`~/.claude/config`）
- [ ] 用户自定义规则
- [ ] 多 Agent 支持（Cursor / Windsurf 等）
- [ ] Strict / Autonomous 模式切换
- [ ] 企业级配置锁定
- [ ] 配置版本管理

---

## 13. 未来扩展方向

1. **多 Agent 适配** - Cursor、Windsurf、Cline 等
2. **全局配置层** - 用户级默认配置
3. **自定义规则** - 允许用户添加项目特定规则
4. **配置模板市场** - 社区分享的权限配置模板
5. **企业模式** - 锁定关键配置，防止团队成员修改
6. **审计日志** - 记录权限变更历史

---

## 附录 A：完整权限命令参考

### Bash 权限格式

```
Bash(命令:参数模式)
```

- `Bash(git status)` - 精确匹配
- `Bash(git log:*)` - 通配符匹配任意参数
- `Bash(rm -rf:*)` - 禁止带参数的危险命令

### 文件操作权限格式

```
Read(路径模式)
Edit(路径模式)
Write(路径模式)
```

- `Read(**)` - 读取任意文件
- `Edit(src/**)` - 编辑 src 目录下文件
- `Write(**)` - 写入任意位置（高危）

### 网络权限格式

```
WebSearch
WebFetch(domain:域名)
```

- `WebSearch` - 允许网络搜索
- `WebFetch(domain:github.com)` - 允许访问指定域名

---

## 附录 B：技术栈与 Rules 映射

| 技术栈  | Rules 源文件             | 输出文件        | 主要内容                                           |
| ------- | ------------------------ | --------------- | -------------------------------------------------- |
| Node.js | packages/node/rules.md   | rules/node.md   | 代码风格、项目结构、命名规范、错误处理、依赖管理   |
| PNPM    | packages/pnpm/rules.md   | rules/pnpm.md   | pnpm 专属命令规范、workspace 配置                  |
| React   | packages/react/rules.md  | rules/react.md  | 组件规范、Hooks 规范、状态管理、样式规范、性能优化 |
| Git     | packages/git/rules.md    | rules/git.md    | 提交规范、分支管理、Code Review 流程               |
| Docker  | packages/docker/rules.md | rules/docker.md | Dockerfile 规范、镜像命名、容器配置                |
| Swift   | packages/swift/rules.md  | rules/swift.md  | Swift 代码规范、Xcode 配置                         |
| Bun     | packages/bun/rules.md    | rules/bun.md    | Bun 运行时专属规范                                 |

**通用规范（可选）：**

| 源文件                 | 输出文件        | 主要内容                         |
| ---------------------- | --------------- | -------------------------------- |
| global/common-rules.md | rules/common.md | Git 提交规范、代码审查、文档要求 |

---

## 附录 C：技术栈与权限包映射

| 技术栈  | 权限文件                         | 说明                  |
| ------- | -------------------------------- | --------------------- |
| Node.js | packages/node/permissions.yaml   | npm/yarn/bun 基础操作 |
| PNPM    | packages/pnpm/permissions.yaml   | pnpm 专属命令         |
| React   | packages/react/permissions.yaml  | Vite/Webpack 构建命令 |
| Git     | packages/git/permissions.yaml    | 版本控制操作          |
| Docker  | packages/docker/permissions.yaml | 容器化操作            |
| Swift   | packages/swift/permissions.yaml  | Xcode/SwiftPM 操作    |
| Bun     | packages/bun/permissions.yaml    | Bun 运行时操作        |
