# init-claude 设计文档

**版本**: v0.1.0
**日期**: 2026-03-29
**状态**: MVP

---

## 1. 背景与目标

### 1.1 问题陈述

Claude Code 的权限配置需要手动编写 `.claude/settings.local.json`，过程繁琐且容易出错：

- 需要记忆 `Bash(命令)` 格式
- 不清楚哪些操作应该放入 `allow` vs `ask`
- 项目特定的 Rules 配置需要重复编写

### 1.2 解决方案

**init-claude** 是一个 CLI 工具，根据用户选择的技术栈自动生成权限配置和开发规范。

### 1.3 目标与范围

| 维度 | 决策 |
|------|------|
| **支持 Agent** | 仅 Claude Code |
| **配置范围** | 本地项目级 (`.claude/`) |
| **权限来源** | 底库驱动 (`spec/`) |
| **用户自定义** | 不支持（MVP） |

### 1.4 用户价值

```
使用前：被频繁的权限确认打断，或手动编写 50+ 行 JSON，查阅文档确认格式
使用后：npx init-claude init → 选择技术栈 → 确认 → 完成
```

---

## 2. 系统架构

### 2.1 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        CLI Layer                            │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐                     │
│  │  init   │  │ doctor  │  │  clean  │                     │
│  └────┬────┘  └────┬────┘  └────┬────┘                     │
└───────┼───────────┼───────────┼────────────────────────────┘
        │           │           │
┌───────┴───────────┴───────────┴────────────────────────────┐
│                      Core Services                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐     │
│  │ Spec Loader │  │ Permission  │  │    Rules Gen    │     │
│  │             │  │  Merger     │  │    Generator    │     │
│  └─────────────┘  └─────────────┘  └─────────────────┘     │
└─────────────────────────────────────────────────────────────┘
        │           │           │
┌───────┴───────────┴───────────┴─────────────────────────────┐
│                      Data Layer                             │
│  ┌─────────────────┐  ┌─────────────────────────────────┐   │
│  │  spec/          │  │  .claude/                       │   │
│  │  ├── packages/  │  │  ├── settings.local.json        │   │
│  │  └── global/    │  │  └── rules/                     │   │
│  └─────────────────┘  └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 分层职责

| 层级 | 模块 | 职责 |
|------|------|------|
| **CLI** | `commands/` | 用户交互、参数解析、结果展示 |
| **Core** | `core/` | 业务逻辑：加载、合并、生成 |
| **Data** | `spec/` + `.claude/` | 底库存储 + 输出配置 |

### 2.3 依赖方向

```
commands → core → models → utils
              ↓
           spec/ (内嵌资源)
```

---

## 3. 核心设计决策

### 3.1 语言选择

| 选项 | 优势 | 劣势 | 决策 |
|------|------|------|------|
| **TypeScript** | npm 生态丰富、用户基数大、类型安全 | 需要运行时 | ✅ 选择 |
| Rust | 单文件部署、性能优异 | 生态小、学习曲线陡 | ❌ 放弃 |

**决策理由**: 目标用户是前端/Node 开发者，npm 包更易于接受和使用。

### 3.2 Spec 底库存储

| 选项 | 结构 | 优势 | 劣势 | 决策 |
|------|------|------|------|------|
| **内嵌 npm 包** | `files: ["dist", "spec"]` | 部署简单、一个包 | 修改需重新发布 | ✅ 选择 |
| 外置目录 | 用户需手动下载 spec | 修改方便 | 部署复杂、易丢失 | ❌ 放弃 |

**决策理由**: MVP 阶段优先考虑用户体验，简化安装步骤。

### 3.3 配置写入策略

| 选项 | 行为 | 优势 | 劣势 | 决策 |
|------|------|------|------|------|
| **覆盖 + 备份** | 覆盖旧配置，创建备份 | 逻辑简单、可恢复 | 用户需手动合并自定义 | ✅ 选择 |
| 智能合并 | 保留用户自定义内容 | 用户体验好 | 逻辑复杂、容易出错 | ❌ 放弃 |

**决策理由**: 合并逻辑复杂度高，MVP 阶段优先保证核心功能稳定。

### 3.4 Trust Tier 策略

| 选项 | 行为 | 决策 |
|------|------|------|
| **固定 Balanced** | 常规操作 allow，危险操作 ask | ✅ MVP 选择 |
| 用户可选 | 支持 --trust=strict/autonomous | ⚪ 未来扩展 |

**决策理由**: 简化 MVP 范围，Balanced 模式适合大多数日常开发场景。

---

## 4. 模块设计

### 4.1 核心模块概览

| 模块 | 职责 | 主要方法 |
|------|------|----------|
| **SpecLoader** | 加载 YAML 权限底库 | `loadAll()`, `loadPackage()`, `listStacks()` |
| **PermissionMerger** | 合并多个技术栈权限 | `merge()`, `classifyByTrust()` |
| **RulesGenerator** | 生成 Rules 文件 | `generate()`, `isGeneratedByUs()` |
| **BackupManager** | 备份管理 | `createBackup()`, `cleanup()`, `deleteAll()` |
| **ProjectDetector** | 项目结构检测 | `detect()` |

### 4.2 数据模型

#### 4.2.1 权限包 (PermissionPackage)

```yaml
# spec/packages/git/permissions.yaml
name: git
description: Git 版本控制基础权限
capabilities:
  - name: git-read
    actions: ["git status", "git log:*"]
  - name: git-remote
    actions: ["git commit:*", "git push:*"]
trust_tier: balanced  # strict | balanced | autonomous
```

#### 4.2.2 最终配置 (PermissionsConfig)

```json
{
  "allow": ["Bash(git status)", "Bash(git log:*)"],
  "ask": ["Bash(git commit:*)", "Bash(git push:*)"]
}
```

#### 4.2.3 Rules 文件 (RulesFile)

```typescript
interface RulesFile {
  filename: string;      // "node.md"
  content: string;       // 带文件头的完整内容
  source: string;        // "spec/packages/node/rules.md"
  generatedAt: string;   // ISO 时间戳
}
```

### 4.3 模块接口

#### SpecLoader

```typescript
interface SpecLoader {
  // 加载所有选中的技术栈
  loadAll(stacks: string[]): Promise<PermissionPackage[]>;

  // 加载单个技术栈
  loadPackage(name: string): Promise<PermissionPackage>;

  // 列出可用技术栈
  listAvailableStacks(): Promise<string[]>;
}
```

#### PermissionMerger

```typescript
interface PermissionMerger {
  // 合并多个权限包
  merge(packages: PermissionPackage[]): PermissionsConfig;
}
```

#### RulesGenerator

```typescript
interface RulesGenerator {
  // 生成 Rules 文件
  generate(name: string, content: string): RulesFile;

  // 检查是否由 init-claude 生成
  isGeneratedByUs(content: string): boolean;
}
```

---

### 4.4 核心模块详细设计

#### 4.4.1 SpecLoader

**职责**: 从内嵌的 spec 目录加载 YAML 权限底库

**依赖**: `fs`, `path`, `js-yaml`

**Spec 根路径解析**（npm 包内嵌方式）:

```typescript
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// spec 目录在 npm 包中的位置（dist/core/的上级目录）
const SPEC_ROOT = path.join(__dirname, '..', 'spec');
```

**方法详述**:

| 方法 | 输入 | 输出 | 异常 |
|------|------|------|------|
| `loadAll(stacks)` | `string[]` | `PermissionPackage[]` | `SpecNotFound` |
| `loadPackage(name)` | `string` | `PermissionPackage` | `SpecNotFound`, `InvalidYaml` |
| `listAvailableStacks()` | 无 | `string[]` | 无 |
| `loadPackageRules(name)` | `string` | `string` | `SpecNotFound` |
| `loadGlobalRules()` | 无 | `string` | `SpecNotFound` |

**内部流程**:

```
loadPackage(name):
  1. 拼接路径：SPEC_ROOT/packages/{name}/permissions.yaml
  2. 读取文件内容
  3. js-yaml 解析
  4. 类型校验 (name, capabilities, trust_tier)
  5. 返回 PermissionPackage
```

---

#### 4.4.2 PermissionMerger

**职责**: 合并多个技术栈的权限包，输出最终配置

**依赖**: 无（纯函数）

**方法详述**:

| 方法 | 输入 | 输出 | 说明 |
|------|------|------|------|
| `merge(packages)` | `PermissionPackage[]` | `PermissionsConfig` | 主入口 |
| `classifyByTrust(pkg)` | `PermissionPackage` | `{allow, ask}` | 按信任级别分类 |
| `isHighRisk(capName)` | `string` | `boolean` | 判断高风险能力 |

**高风险能力列表**:

```typescript
const HIGH_RISK_CAPABILITIES = [
  "git-remote",      // 远程操作
  "package-manage",  // 包管理
  "system-exec",     // 系统命令
  "write-global",    // 全局写入
];
```

**合并规则**:

| 规则 | 说明 |
|------|------|
| 去重 | 同一命令只出现一次 |
| 冲突处理 | 同时出现在 allow/ask 时，优先放入 ask |
| 排序 | 输出前按字母顺序排序 |

**内部流程**:

```
merge(packages):
  1. 初始化 Set: allowSet, askSet
  2. 遍历每个 PermissionPackage
     ├─ 根据 trust_tier 分类
     │   ├─ strict → 全部放入 ask
     │   ├─ balanced → 高风险放入 ask，其余 allow
     │   └─ autonomous → 全部放入 allow
     └─ 添加到对应 Set
  3. 处理冲突：从 allowSet 移除也在 askSet 中的项
  4. 转数组 + 排序
  5. 返回 { allow, ask }
```

---

#### 4.4.3 RulesGenerator

**职责**: 生成带文件头标记的 Rules 文件

**依赖**: 无

**Version 来源**（从 package.json 读取）:

```typescript
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 从 package.json 读取版本号
const packageJson = JSON.parse(
  readFileSync(join(__dirname, '..', '..', 'package.json'), 'utf-8')
);
const version = packageJson.version; // '0.1.0'
```

**方法详述**:

| 方法 | 输入 | 输出 | 说明 |
|------|------|------|------|
| `generate(name, content)` | `string, string` | `RulesFile` | 生成文件 |
| `isGeneratedByUs(content)` | `string` | `boolean` | 检查标记 |
| `extractVersion(content)` | `string` | `string | null` | 提取版本 |

**文件头格式**:

```markdown
<!-- ⚙️ Generated by init-claude v{version} on {timestamp} -->
<!-- Source: spec/packages/{name}/rules.md -->
<!-- DO NOT EDIT MANUALLY -->

{原始内容}
```

**判断逻辑**:

```typescript
isGeneratedByUs(content):
  return content.includes('Generated by init-claude');
```

---

#### 4.4.4 BackupManager

**职责**: 管理配置文件的备份

**依赖**: `fs`, `path`

**配置**:

```typescript
const DEFAULT_CONFIG = {
  maxRetention: 3,  // 保留最近 3 个备份
};
```

**方法详述**:

| 方法 | 输入 | 输出 | 副作用 |
|------|------|------|--------|
| `createBackup(filePath)` | `string` | `string` (备份路径) | 创建备份文件 |
| `cleanupOldBackups(dir)` | `string` | `void` | 删除过期备份 |
| `listBackups(dir)` | `string` | `string[]` | 无 |
| `deleteAllBackups(dir)` | `string` | `number` (删除数量) | 删除所有备份 |

**备份命名规则**:

```
{filename}.bak.{timestamp}
示例：settings.local.json.bak.1709123456
```

**内部流程**:

```
createBackup(filePath):
  1. 获取文件名和目录
  2. 生成时间戳
  3. 拼接备份路径：{dir}/{name}.bak.{ts}
  4. 复制文件
  5. 调用 cleanupOldBackups()
  6. 返回备份路径
```

---

#### 4.4.5 ProjectDetector

**职责**: 检测项目结构，自动推荐技术栈

**依赖**: `fs`, `path`

**检测规则**:

| 文件/目录 | 推断技术栈 | 说明 |
|-----------|------------|------|
| `package.json` | node | Node.js 项目 |
| `pnpm-lock.yaml` | pnpm | PNPM 包管理器 |
| `yarn.lock` | yarn | Yarn 包管理器 |
| `package-lock.json` | npm | NPM 包管理器 |
| `tsconfig.json` | ts | TypeScript 项目 |
| `.git/` (目录) | git | Git 仓库 |
| `Dockerfile` | docker | Docker 容器化 |

**方法详述**:

| 方法 | 输入 | 输出 | 说明 |
|------|------|------|------|
| `detect()` | 无 | `string[]` | 返回检测到的技术栈列表 |

**内部流程**:

```
detect():
  1. 初始化 recommended = []
  2. 检查 package.json → 存在则 push "node"
  3. 检查 pnpm-lock.yaml → 存在则 push "pnpm"
  4. 检查 .git/ 目录 → 存在则 push "git"
  5. 检查 tsconfig.json → 存在则 push "ts"
  6. 返回 recommended
```

---

## 5. 数据流设计

### 5.1 init 命令详细流程

```
┌──────────────────────────────────────────────────────────────────┐
│                         init 命令                                 │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
              ┌───────────────────────────────────┐
              │ 1. 项目结构检测                    │
              │    - 检查 package.json → node     │
              │    - 检查 pnpm-lock.yaml → pnpm   │
              │    - 检查 .git/ → git             │
              │    - 检查 tsconfig.json → ts      │
              └─────────────────┬─────────────────┘
                              │
                              ▼
              ┌───────────────────────────────────┐
              │ 2. Claude 配置状态检查              │
              │    - .claude/ 是否存在            │
              │    - settings.local.json 是否存在  │
              │    - rules/ 是否存在               │
              └─────────────────┬─────────────────┘
                              │
                              ▼
              ┌───────────────────────────────────┐
              │ 3. 交互式技术栈选择                │
              │    - 默认选中检测到的技术栈        │
              │    - 用户可增减选择                │
              │    - 输出：selectedStacks[]       │
              └─────────────────┬─────────────────┘
                              │
                              ▼
              ┌───────────────────────────────────┐
              │ 4. 加载并预览配置                  │
              │    - SpecLoader.loadAll()         │
              │    - PermissionMerger.merge()     │
              │    - 显示 allow/ask 数量预览        │
              └─────────────────┬─────────────────┘
                              │
                              ▼
              ┌───────────────────────────────────┐
              │ 5. 显示风险提示                    │
              │    - 列出 ask 列表中的高危操作      │
              │    - 等待用户确认 (y/N)           │
              └─────────────────┬─────────────────┘
                              │
                              ▼
              ┌───────────────────────────────────┐
              │ 6. 创建备份（如配置已存在）         │
              │    - settings.local.json.bak.{ts} │
              │    - rules/*.md.bak.{ts}          │
              └─────────────────┬─────────────────┘
                              │
                              ▼
              ┌───────────────────────────────────┐
              │ 7. 写入配置                        │
              │    - settings.local.json          │
              │    - rules/*.md (按技术栈)        │
              └───────────────────────────────────┘
```

**关键数据：**

| 步骤 | 输入 | 输出 | 存储位置 |
|------|------|------|----------|
| 项目检测 | 当前目录 | `detectedStacks: string[]` | 内存 |
| 用户选择 | 检测结果 | `selectedStacks: string[]` | 内存 |
| 配置预览 | selectedStacks | `PermissionsConfig` | 内存（仅展示） |
| 备份 | 旧配置文件 | 备份路径 | `.claude/` 目录 |
| 写入 | PermissionsConfig | 无 | `.claude/settings.local.json` + `rules/` |

---

### 5.2 时序图：init 命令完整流程

```
用户       CLI         Core           FileSystem
 │         │            │                 │
 │─init───>│            │                 │
 │         │            │                 │
 │         │─detect()──>│                 │
 │         │            │─exists(.)──────>│
 │         │<───────────│<────────────────│
 │         │<───────────│                 │
 │         │            │                 │
 │         │◄─推荐技术栈─│                 │
 │         │            │                 │
 │─选择───>│            │                 │
 │         │            │                 │
 │         │─loadAll()─>│                 │
 │         │            │─read(yaml)─────>│
 │         │<───────────│<────────────────│
 │         │            │                 │
 │         │─merge()───>│                 │
 │         │<───────────│                 │
 │         │            │                 │
 │         │◄─预览配置───│                 │
 │         │            │                 │
 │         │◄─风险提示───│                 │
 │         │            │                 │
 │─确认───>│            │                 │
 │         │            │                 │
 │         │─backup()──>│─copy(.bak)────>│
 │         │<───────────│<────────────────│
 │         │            │                 │
 │         │─write()───>│─write(.)──────>│
 │         │<───────────│<────────────────│
 │         │            │                 │
 │<─完成────│            │                 │
```

### 5.3 权限合并算法

```
输入: [git 包，node 包，...]

1. 遍历所有包的 capabilities
   │
2. 对每个 action:
   │
   ├─ trust_tier = strict     → 全部放入 ask
   │
   ├─ trust_tier = balanced   → 高风险放入 ask，其余 allow
   │
   └─ trust_tier = autonomous → 全部放入 allow
   │
3. 去重 (Set)
   │
4. 排序输出
   │
   ▼
输出: { allow: [...], ask: [...] }
```


**伪代码**:

```typescript
merge(packages: PermissionPackage[]): PermissionsConfig {
  const allowSet = new Set<string>()
  const askSet = new Set<string>()

  // 1. 遍历所有包
  for (const pkg of packages) {
    for (const cap of pkg.capabilities) {
      for (const action of cap.actions) {
        const cmd = `Bash(${action})`
        const isRisk = HIGH_RISK_CAPABILITIES.includes(cap.name)

        switch (pkg.trust_tier) {
          case 'strict':
            askSet.add(cmd)
            break
          case 'balanced':
            if (isRisk) {
              askSet.add(cmd)
            } else {
              allowSet.add(cmd)
            }
            break
          case 'autonomous':
            allowSet.add(cmd)
            break
        }
      }
    }
  }

  // 冲突处理
  for (const cmd of allowSet) {
    if (askSet.has(cmd)) {
      allowSet.delete(cmd)
    }
  }

  return {
    allow: Array.from(allowSet).sort(),
    ask: Array.from(askSet).sort()
  }
}
```

**关键设计点**:

| 设计点 | 说明 |
|--------|------|
| 使用 Set | 自动去重 |
| 冲突优先 ask | 更安全 |
| 排序输出 | 配置稳定 |

### 5.4 备份策略

| 场景 | 行为 |
|------|------|
| 首次生成 | 无需备份 |
| 配置已存在 | 创建备份后覆盖 |
| 备份超过 3 个 | 自动删除最旧的 |
| clean 命令 | 可删除所有备份或仅清理过期 |

**备份命名**: `{filename}.bak.{timestamp}`

---

## 6. 测试策略

### 6.1 测试架构

```
┌─────────────────────────────────────────────────────────┐
│                    测试分层                              │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │  E2E 测试 (tests/e2e/)                          │   │
│  │  - init 命令完整流程                            │   │
│  │  - doctor 命令输出                              │   │
│  │  - clean 命令效果                               │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  集成测试 (tests/integration/)                  │   │
│  │  - SpecLoader + PermissionMerger                │   │
│  │  - RulesGenerator + BackupManager               │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  单元测试 (src/*.test.ts)                       │   │
│  │  - 核心模块独立测试                             │   │
│  │  - 工具函数测试                                 │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### 6.2 测试框架选择

| 模块 | 选择 | 理由 |
|------|------|------|
| **测试框架** | Vitest | 与 TypeScript 友好，速度快，兼容 Jest 语法 |
| **E2E 测试** | Vitest + fs mock | 无需额外依赖，直接测试文件系统操作 |
| **覆盖率** | c8 | Vite 内置支持，配置简单 |

### 6.3 测试覆盖率要求

| 模块类型 | 覆盖率要求 | 说明 |
|----------|------------|------|
| 核心模块（core/） | > 80% | SpecLoader, PermissionMerger, RulesGenerator |
| 工具模块（utils/） | > 90% | 纯函数，易于测试 |
| CLI 命令（commands/） | > 60% | 侧重 E2E 测试 |
| **整体要求** | > 75% | MVP 最低要求 |

### 6.4 单元测试范围

#### 6.4.1 SpecLoader 测试

```typescript
describe('SpecLoader', () => {
  test('loadPackage - 加载有效 YAML', async () => { ... });
  test('loadPackage - 文件不存在抛出 SpecNotFound', async () => { ... });
  test('loadPackage - 无效 YAML 抛出 InvalidYaml', async () => { ... });
  test('loadAll - 批量加载多个包', async () => { ... });
  test('listAvailableStacks - 列出所有可用技术栈', async () => { ... });
});
```

#### 6.4.2 PermissionMerger 测试

```typescript
describe('PermissionMerger', () => {
  test('merge - 单个包正确分类', () => { ... });
  test('merge - 多个包去重', () => { ... });
  test('merge - 冲突时优先 ask', () => { ... });
  test('merge - 输出按字母排序', () => { ... });
  test('isHighRisk - 高风险能力识别', () => { ... });
});
```

#### 6.4.3 RulesGenerator 测试

```typescript
describe('RulesGenerator', () => {
  test('generate - 正确添加文件头', () => { ... });
  test('isGeneratedByUs - 识别生成的文件', () => { ... });
  test('extractVersion - 提取版本号', () => { ... });
});
```

#### 6.4.4 BackupManager 测试

```typescript
describe('BackupManager', () => {
  test('createBackup - 创建备份文件', async () => { ... });
  test('cleanupOldBackups - 保留最近 3 个', async () => { ... });
  test('listBackups - 列出所有备份', async () => { ... });
  test('deleteAllBackups - 删除所有备份', async () => { ... });
});
```

#### 6.4.5 ProjectDetector 测试

```typescript
describe('ProjectDetector', () => {
  test('detect - 空项目返回空数组', () => { ... });
  test('detect - 检测到 package.json 推荐 node', () => { ... });
  test('detect - 检测到 pnpm-lock.yaml 推荐 pnpm', () => { ... });
  test('detect - 多文件检测', () => { ... });
});
```

### 6.5 集成测试范围

| 测试场景 | 说明 |
|----------|------|
| SpecLoader + PermissionMerger | 加载 YAML 并合并输出正确配置 |
| RulesGenerator + BackupManager | 生成 Rules 并正确备份 |

### 6.6 E2E 测试范围

| 测试场景 | 说明 |
|----------|------|
| init - 空项目 | 从零生成配置 |
| init - 已有配置 | 备份后覆盖 |
| init - 用户取消 | 正确退出无副作用 |
| doctor - 正常配置 | 输出健康状态 |
| clean - 清理备份 | 正确删除备份文件 |

### 6.7 测试脚本配置

```json
// package.json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "vitest run tests/e2e"
  }
}
```

### 6.8 CI 测试配置

```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      - run: npm test
```

---

## 7. 错误处理策略

### 7.1 错误分类

| 类型 | 示例 | 用户提示 | 恢复方式 |
|------|------|----------|----------|
| **SpecNotFound** | YAML 文件缺失 | "Spec 文件不存在：{path}" | 检查 spec 目录 |
| **InvalidYaml** | 格式错误 | "YAML 格式错误：{file}" | 修正 YAML |
| **UserCancelled** | 用户取消操作 | "操作已取消" | 无需恢复 |
| **BackupFailed** | 备份创建失败 | "备份失败：{reason}" | 检查文件权限 |
| **IoError** | 读写失败 | "IO 错误：{message}" | 检查磁盘/权限 |

### 7.2 错误处理层级

```
┌─────────────────────────────────────────┐
│ 顶层 (commands/): 友好提示 + 退出码      │
├─────────────────────────────────────────┤
│ 中层 (core/): 错误传播 + 上下文包装      │
├─────────────────────────────────────────┤
│ 底层 (utils/): 精确错误类型 + 原始信息   │
└─────────────────────────────────────────┘
```

### 7.3 错误类型定义

```typescript
// 基础错误类
class InitClaudeError extends Error {
  constructor(message: string, public code: string);
}

// 具体错误类型
class SpecNotFound extends InitClaudeError {}
class InvalidYaml extends InitClaudeError {}
class UserCancelled extends InitClaudeError {}
class BackupFailed extends InitClaudeError {}
```

---

## 8. 部署与发布

### 8.1 npm 包结构

```
init-claude/
├── package.json
├── dist/              # 编译产物
│   ├── cli.js
│   ├── core/
│   ├── commands/
│   └── utils/
└── spec/              # 权限底库
    ├── packages/
    │   ├── node/
    │   ├── git/
    │   └── ...
    └── global/
```

### 8.2 package.json 配置

```json
{
  "name": "init-claude",
  "bin": {
    "init-claude": "./dist/cli.js"
  },
  "files": ["dist", "spec"],
  "scripts": {
    "build": "tsc",
    "dev": "tsx src/cli.ts",
    "prepublishOnly": "npm run build"
  }
}
```

### 8.3 发布流程

```
┌─────────────┐
│ npm run build│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ npm test    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ npm publish │
└─────────────┘
```

### 8.4 用户使用方式

```bash
# 无需安装，直接运行
npx init-claude init

# 或全局安装
npm install -g init-claude
init-claude init
```

---

## 9. 开发路线图

### Phase 1: MVP (v0.1.0)

- [x] 项目脚手架
- [ ] CLI 框架 (commander)
- [ ] SpecLoader 实现
- [ ] PermissionMerger 实现
- [ ] init 命令（完整流程：检测→选择→预览→确认→写入）
- [ ] 基础权限包 (node, git)

### Phase 2: 完善功能 (v0.2.0)

- [ ] doctor 命令
- [ ] clean 命令
- [ ] 完整技术栈支持 (pnpm, react, docker, swift, bun)
- [ ] 备份管理
- [ ] 差异预览 (diff)

### Phase 3: 增强体验 (v0.3.0)

- [ ] 更友好的错误提示
- [ ] Trust Tier 切换支持
- [ ] 项目自动检测优化

### Future: 扩展方向

- [ ] 多 Agent 支持 (Cursor, Windsurf)
- [ ] 全局配置层
- [ ] 自定义规则支持

---

## 附录 B: 技术栈列表

| 技术栈 | 优先级 | 状态 | 检测条件 |
|--------|--------|------|----------|
| Node.js | P0 | 已完成 | `package.json` 存在 |
| Git | P0 | 已完成 | `.git/` 目录存在 |
| TypeScript | P0 | 已完成 | `tsconfig.json` 存在 |
| PNPM | P1 | 已完成 | `pnpm-lock.yaml` 存在 |
| React | P1 | 已完成 | `package.json` 中包含 `react` 依赖 |
| Vue.js | P1 | 已完成 | `package.json` 中包含 `vue` 依赖 |
| Next.js | P1 | 已完成 | `package.json` 中包含 `next` 依赖 |
| Svelte | P2 | 已完成 | `package.json` 中包含 `svelte` 依赖 |
| NestJS | P2 | 已完成 | `package.json` 中包含 `@nestjs/core` 或 `@nestjs/common` 依赖 |
| Tailwind CSS | P2 | 已完成 | `tailwind.config.js/ts/cjs` 存在 |
| Docker | P2 | 已完成 | `Dockerfile` 存在 |
| Bun | P2 | 已完成 | `bun.lockb` 或 `bunfig.toml` 存在 |
| Vite | P2 | 已完成 | `package.json` 中包含 `vite` 依赖 |
| Vitest | P2 | 已完成 | `package.json` 中包含 `vitest` 依赖 |
| Prisma | P2 | 已完成 | `package.json` 中包含 `@prisma/client` 或 `prisma` 依赖 |
| ESLint + Prettier | P2 | 已完成 | `.eslintrc` 或 `.prettierrc` 配置文件存在 |
| Python | P2 | 已完成 | `requirements.txt` / `setup.py` / `pyproject.toml` / `Pipfile` 存在 |
| Go | P2 | 已完成 | `go.mod` 或 `go.sum` 存在 |
| Java | P2 | 已完成 | `pom.xml` 或 `build.gradle` 存在 |

---

## 附录 C: 风险命令参考

以下命令建议放入 `ask` 列表：

```
git commit:*    # 提交操作
git push:*      # 远程操作
git merge:*     # 合并操作
git rebase:*    # 变基操作
npm install:*   # 依赖安装（可能执行脚本）
npm run build:* # 构建脚本（可能执行任意代码）
rm -rf:*        # 危险删除
sudo:*          # 提权操作
```
