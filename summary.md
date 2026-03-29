# 问题总结

---

## 第一部分：DDD 设计

### 1.1 一句话定义

**DDD 是以业务领域为核心，通过统一语言建模，将业务逻辑封装在领域模型中，而非分散在服务或工具类里。**

---

### 1.2 最小化对比示例

#### ❌ 非 DDD 写法（事务脚本）

```typescript
// 业务逻辑散落在命令层
async function applyCommand(stacks: string[]): Promise<void> {
  const allow: string[] = [];
  const ask: string[] = [];

  for (const stack of stacks) {
    const actions = await loadYaml(stack);
    for (const action of actions) {
      // 硬编码业务规则
      if (action.includes("commit")) {
        ask.push(action);
      } else {
        allow.push(action);
      }
    }
  }
  await writeConfig(allow, ask);
}
```

#### ✅ DDD 写法

```typescript
// 领域模型
interface PermissionPackage {
  trust_tier: TrustTier;
  capabilities: Capability[];
}

type TrustTier = 'strict' | 'balanced' | 'autonomous';

// 领域服务
class PermissionMerger {
  merge(packages: PermissionPackage[]): PermissionsConfig {
    // 纯业务逻辑
  }
}

// 命令层（只负责编排）
async function applyCommand(stacks: string[]): Promise<void> {
  const packages = await loader.loadAll(stacks);
  const config = merger.merge(packages);
  await repository.save(config);
}
```

---

### 1.3 本项目中的 DDD 体现

| DDD 概念       | 本项目对应                                         |
| -------------- | -------------------------------------------------- |
| **聚合根**     | `PermissionPackage`, `RulesFile`, `SettingsLocal`  |
| **值对象**     | `TrustTier`, `Capability`, `PermissionsConfig`     |
| **领域服务**   | `PermissionMerger`, `RulesGenerator`, `SpecLoader` |
| **统一语言**   | Permission, Capability, Trust Tier, Rules          |
| **限界上下文** | Permission 上下文、Rules 上下文、Config 上下文     |

---

### 1.4 DDD 带来的好处

| 维度         | 收益                                    |
| ------------ | --------------------------------------- |
| **可理解性** | 业务人员能看懂 `TrustTier::Balanced`    |
| **可测试性** | 直接测试 `merger.merge()`，无需模拟文件 |
| **可维护性** | 业务规则集中在领域服务，不分散          |
| **可扩展性** | 新增 Trust Tier 只需加枚举值            |

---

## 第二部分：模块划分

### 2.1 一句话原则

**按分层架构划分：上层调用下层，下层不依赖上层；业务逻辑下沉到领域层，命令层只负责编排。**

---

### 2.2 分层结构

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │  ← commands/ (CLI 交互)
├─────────────────────────────────────────┤
│         Application Layer               │  ← core/ (业务服务)
├─────────────────────────────────────────┤
│         Domain Layer                    │  ← models/ (数据结构)
├─────────────────────────────────────────┤
│         Infrastructure Layer            │  ← utils/ (工具)
└─────────────────────────────────────────┘
```

---

### 2.3 最小化示例

#### ✅ 正确的分层

```typescript
// models/permission.ts
export interface PermissionPackage {
  trust_tier: TrustTier;
  capabilities: Capability[];
}

// core/permission-merger.ts
import { PermissionPackage } from '../models/permission';

export class PermissionMerger {
  merge(packages: PermissionPackage[]): PermissionsConfig {
    // 纯业务逻辑，不依赖 CLI 框架
  }
}

// commands/apply.ts
import { PermissionMerger } from '../core/permission-merger';

export async function apply() {
  const merger = new PermissionMerger();
  const config = await merger.merge(packages);
}
```

#### ❌ 错误的分层

```typescript
// commands/apply.ts
export async function apply() {
  // 业务逻辑直接写在命令里
  const allow: string[] = [];
  for (const action of actions) {
    if (action.includes("commit")) {
      ask.push(action);  // 硬编码业务规则
    }
  }
}
// 没有 core/ 和 models/ 目录
```

---

### 2.4 划分原则对比

| 原则         | 正确做法                        | 错误做法                           |
| ------------ | ------------------------------- | ---------------------------------- |
| **单一职责** | `PermissionMerger` 只负责合并   | `apply_command` 又加载又分类又写入 |
| **依赖方向** | `commands → core → models`      | 循环依赖、跨层调用                 |
| **可测试性** | `merger.merge()` 可直接单元测试 | 需要 mock 整个 CLI 流程            |

---

### 2.5 本项目的模块结构

```
src/
├── cli.ts                  # 入口
├── commands/               # Presentation Layer
│   ├── index.ts
│   ├── init.ts
│   ├── apply.ts
│   ├── doctor.ts
│   └── clean.ts
├── core/                   # Application Layer
│   ├── index.ts
│   ├── spec-loader.ts
│   ├── permission-merger.ts
│   └── rules-generator.ts
├── models/                 # Domain Layer
│   ├── index.ts
│   ├── permission.ts
│   ├── rules.ts
│   └── config.ts
└── utils/                  # Infrastructure Layer
    ├── index.ts
    ├── fs.ts
    ├── backup.ts
    └── format.ts
```

---

## 第三部分：Spec 加载器

### 3.1 什么是 Spec？

**Spec = 权限底库**，预定义每个技术栈的权限和规范。

```
spec/
├── packages/git/permissions.yaml
└── packages/node/permissions.yaml
```

---

### 3.2 加载器的任务

```
读取 YAML 文件 → 解析为 Rust 结构体 → 交给业务层使用
```

---

### 3.3 数据结构

```typescript
interface PermissionPackage {
  name: string;
  capabilities: Capability[];
  trust_tier: string;
}

interface Capability {
  name: string;
  actions: string[];
}
```

---

### 3.4 核心代码（3 步走）

```typescript
class SpecLoader {
  async loadPackage(name: string): Promise<PermissionPackage> {
    // 1. 拼接路径
    const path = `spec/packages/${name}/permissions.yaml`;

    // 2. 读取文件
    const content = await fs.readFile(path, 'utf-8');

    // 3. 解析 YAML
    const packageData = yaml.load(content) as PermissionPackage;

    return packageData;
  }
}
```

---

### 3.5 流程图

```
用户选择 ["git", "node"]
         │
         ▼
   SpecLoader 循环加载
         │
         ▼
   读取 YAML 文件
         │
         ▼
   解析为结构体
         │
         ▼
   PermissionMerger 合并权限
```

---

### 3.6 为什么需要这一层？

| 好处         | 说明                           |
| ------------ | ------------------------------ |
| **职责分离** | 加载器只负责读取，不关心怎么用 |
| **可测试**   | 单独测试读取逻辑               |
| **易扩展**   | 改 YAML 格式只改一处           |

---

## 第四部分：权限合并器

### 4.1 它是干什么的？

**把多个技术栈的权限合并成一个最终配置**

```
输入：[git 包，node 包]
         │
         ▼
   遍历所有 capabilities
         │
         ▼
   按风险分类 → allow 或 ask
         │
         ▼
输出：{ allow: [...], ask: [...] }
```

---

### 4.2 核心逻辑

```typescript
class PermissionMerger {
  private highRisk: string[] = ["git-remote", "package-manage"];

  merge(packages: PermissionPackage[]): PermissionsConfig {
    const allow = new Set<string>();
    const ask = new Set<string>();

    for (const pkg of packages) {
      for (const cap of pkg.capabilities) {
        for (const action of cap.actions) {
          const cmd = `Bash(${action})`;

          // 高风险 → ask，其他 → allow
          if (this.highRisk.includes(cap.name)) {
            ask.add(cmd);
          } else {
            allow.add(cmd);
          }
        }
      }
    }

    return {
      allow: Array.from(allow).sort(),
      ask: Array.from(ask).sort(),
    };
  }
}
```

---

### 4.3 为什么用 Set？

| 原因         | 说明                     |
| ------------ | ------------------------ |
| **自动去重** | 同一命令不会重复出现     |
| **有序输出** | 转数组后排序，结果稳定   |

---

### 4.4 使用示例

```typescript
const loader = new SpecLoader();
const merger = new PermissionMerger();

// 1. 加载用户选择的技术栈
const packages = [
  await loader.loadPackage("git"),
  await loader.loadPackage("node"),
];

// 2. 合并权限
const config = merger.merge(packages);

// 3. 输出
console.log(`Allow: ${config.allow.length} 条`);
console.log(`Ask: ${config.ask.length} 条`);
```

---

## 第五部分：Trust Tier 处理

### 5.1 什么是 Trust Tier？

**Trust Tier = 信任级别**，决定 AI 执行操作时需要多少确认。

```
Strict      严格模式  →  AI 每走一步都要问你
Balanced    平衡模式  →  常规操作直接做，危险操作问你
Autonomous  自主模式  →  AI 随便做，基本不问
```

---

### 5.2 三种模式对比

| 模式           | allow  | ask    | 适用场景        |
| -------------- | ------ | ------ | --------------- |
| **Strict**     | (空)   | 全部   | 生产环境、新手  |
| **Balanced**   | 低风险 | 高风险 | 日常开发 (默认) |
| **Autonomous** | 全部   | (空)   | 本地沙盒        |

---

### 5.3 代码实现

```typescript
switch (pkg.trust_tier) {
  case 'strict':
    // 严格模式：全部放入 ask
    ask.add(cmd);
    break;

  case 'balanced':
    // 平衡模式：高风险放入 ask
    if (this.isHighRisk(cap.name)) {
      ask.add(cmd);
    } else {
      allow.add(cmd);
    }
    break;

  case 'autonomous':
    // 自主模式：全部放入 allow
    allow.add(cmd);
    break;
}
```

---

### 5.4 举例

假设 `git` 包有这些能力：

```yaml
trust_tier: balanced
capabilities:
  - name: git-read # 低风险
    actions: ["git status", "git log:*"]
  - name: git-remote # 高风险
    actions: ["git commit:*", "git push:*"]
```

**不同模式下的分类结果：**

| Trust Tier     | allow               | ask                                       |
| -------------- | ------------------- | ----------------------------------------- |
| **Strict**     | (空)                | git status, git log, git commit, git push |
| **Balanced**   | git status, git log | git commit, git push                      |
| **Autonomous** | 全部                | (空)                                      |

---

## 第六部分：Rules 生成器

### 6.1 它是干什么的？

**Rules 生成器 = 把 Markdown 模板加上文件头，输出到 `.claude/rules/` 目录**

```
输入：spec/packages/node/rules.md
         │
         ▼
   添加文件头标记
         │
         ▼
输出：.claude/rules/node.md
```

---

### 6.2 输入输出示例

**输入（源文件）：**

```markdown
# Node.js 开发规范

## 代码风格

- 使用 TypeScript 优先
```

**输出（生成文件）：**

```markdown
<!-- ⚙️ Generated by init-claude v0.1.0 on 2026-03-29T10:00:00Z -->
<!-- Source: spec/packages/node/rules.md -->
<!-- DO NOT EDIT MANUALLY -->

# Node.js 开发规范

## 代码风格

- 使用 TypeScript 优先
```

---

### 6.3 为什么需要文件头？

| 作用         | 说明                                  |
| ------------ | ------------------------------------- |
| **标识来源** | 知道这个文件是 init-claude 生成的     |
| **防止误改** | 用户看到 "DO NOT EDIT" 就不会手动修改 |
| **版本追踪** | 记录生成时间和版本号                  |
| **覆盖判断** | 再次生成时判断是否可以覆盖            |

---

### 6.4 核心代码

```typescript
class RulesGenerator {
  private version: string;

  constructor(version: string) {
    this.version = version;
  }

  generate(name: string, sourceContent: string): RulesFile {
    const timestamp = new Date().toISOString();

    // 生成文件头
    const header = `<!-- ⚙️ Generated by init-claude v${this.version} on ${timestamp} -->
<!-- Source: spec/packages/${name}/rules.md -->
<!-- DO NOT EDIT MANUALLY -->

`;

    return {
      filename: `${name}.md`,
      content: header + sourceContent,
      source: `spec/packages/${name}/rules.md`,
      generatedAt: timestamp,
    };
  }

  // 检查文件是否由 init-claude 生成
  isGeneratedByUs(content: string): boolean {
    return content.includes('Generated by init-claude');
  }
}
```

---

### 6.5 使用示例

```typescript
const loader = new SpecLoader();
const generator = new RulesGenerator("0.1.0");

// 1. 加载源文件
const source = await loader.loadPackageRules("node");

// 2. 生成 Rules 文件
const rulesFile = generator.generate("node", source);

// 3. 写入到 .claude/rules/node.md
await fs.writeFile(".claude/rules/node.md", rulesFile.content);
```

---

### 6.6 覆盖逻辑

```typescript
async function handleExistingFile(path: string): Promise<void> {
  const content = await fs.readFile(path, 'utf-8');

  if (generator.isGeneratedByUs(content)) {
    // 是我们生成的 → 直接覆盖
    console.log("Overwriting existing file...");
  } else {
    // 用户自定义的 → 询问是否覆盖
    console.log("Skip or Overwrite?");
  }
}
```

---

## 第七部分：备份管理器

### 7.1 它是干什么的？

**备份管理器 = 在覆盖配置文件前创建备份，防止数据丢失**

```
用户执行 apply 命令
         │
         ▼
发现 settings.local.json 已存在
         │
         ▼
备份管理器创建备份
         │
         ▼
settings.local.json.bak.1709123456
         │
         ▼
覆盖原文件
```

---

### 7.2 备份文件命名规则

```
{文件名}.bak.{时间戳}

示例:
- settings.local.json.bak.1709123456
- node.md.bak.1709123457
```

**时间戳**: Unix 时间戳（秒），保证每次备份文件名唯一

---

### 7.3 核心功能

| 功能         | 说明                      |
| ------------ | ------------------------- |
| **创建备份** | 复制文件到同名 .bak.{timestamp} |
| **清理旧备份** | 只保留最近 N 个备份       |
| **列出备份** | 查看所有备份文件          |
| **删除备份** | 清理所有备份              |

---

### 7.4 核心代码

```typescript
class BackupManager {
  private maxRetention: number;

  constructor(retention: number = 3) {
    this.maxRetention = retention;
  }

  // 创建备份
  async createBackup(filePath: string): Promise<string> {
    // 1. 生成时间戳
    const timestamp = Date.now();

    // 2. 拼接备份文件名
    const fileName = path.basename(filePath);
    const backupName = `${fileName}.bak.${timestamp}`;
    const backupPath = path.join(path.dirname(filePath), backupName);

    // 3. 复制文件
    await fs.copyFile(filePath, backupPath);

    // 4. 清理旧备份
    await this.cleanupOldBackups(path.dirname(filePath));

    return backupPath;
  }

  // 清理旧备份，保留最近 N 个
  private async cleanupOldBackups(dir: string): Promise<void> {
    // 1. 找出所有备份文件
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const backups = entries
      .filter(e => e.isFile() && e.name.includes('.bak.'))
      .map(e => path.join(dir, e.name));

    // 2. 按时间戳排序（新的在前）
    backups.sort((a, b) => {
      const timeA = parseInt(a.split('.').pop() || '0');
      const timeB = parseInt(b.split('.').pop() || '0');
      return timeB - timeA;
    });

    // 3. 删除超出保留数量的备份
    for (const backup of backups.slice(this.maxRetention)) {
      await fs.unlink(backup);
    }
  }

  // 删除所有备份
  async deleteAllBackups(dir: string): Promise<number> {
    const backups = await this.listBackups(dir);
    for (const backup of backups) {
      await fs.unlink(backup);
    }
    return backups.length;
  }
}
```

---

### 7.5 使用示例

```typescript
async function applyCommand(): Promise<void> {
  const backupMgr = new BackupManager(3);  // 保留最近 3 个备份
  const settingsPath = ".claude/settings.local.json";

  if (await fs.exists(settingsPath)) {
    // 1. 创建备份
    const backupPath = await backupMgr.createBackup(settingsPath);
    console.log(`Backup created: ${backupPath}`);
  }

  // 2. 覆盖原文件
  await fs.writeFile(settingsPath, newContent);
}
```

---

### 7.6 clean 命令

```typescript
// npx init-claude clean --backups
async function cleanCommand(deleteAll: boolean): Promise<void> {
  const backupMgr = new BackupManager(3);
  const claudeDir = ".claude";

  if (deleteAll) {
    const count = await backupMgr.deleteAllBackups(claudeDir);
    console.log(`Deleted ${count} backup files`);
  } else {
    // 只清理过期备份（保留最近 3 个）
    await backupMgr.cleanupOldBackups(claudeDir);
    console.log("Cleaned up old backups");
  }
}
```

---

### 7.7 备份策略

| 场景           | 处理方式          |
| -------------- | ----------------- |
| 首次生成配置   | 无需备份          |
| 配置已存在     | 创建备份后覆盖    |
| 备份超过 3 个    | 自动删除最旧的    |
| 用户执行 clean | 可删除所有备份    |

---

### 7.8 为什么覆盖而不是合并？

**问题**：合并逻辑太复杂

```rust
// 用户手动添加了自定义权限
{
  "allow": ["Bash(git status)", "Bash(user-custom)"]
}

// 新生成的配置
{
  "allow": ["Bash(git status)", "Bash(npm run dev)"]
}

// 合并结果应该是什么？
// - 保留用户的 user-custom 吗？
// - 如果用户删除了某个命令，还要加回来吗？
```

**决策**：MVP 阶段选择 **覆盖 + 备份** 策略

| 策略         | 优点             | 缺点                   |
| ------------ | ---------------- | ---------------------- |
| **覆盖 + 备份** | 逻辑简单、可恢复 | 用户需手动合并自定义内容 |
| **智能合并** | 用户体验好       | 逻辑复杂、容易出错     |

---

### 7.9 apply 命令完整流程

```
1. 加载用户选择的技术栈
   ↓
2. SpecLoader 加载权限包 YAML
   ↓
3. PermissionMerger 合并权限 → 生成新的 PermissionsConfig（内存中）
   ↓
4. 检查 .claude/settings.local.json 是否存在
   │
   ├─ 不存在 ──→ 跳过备份
   │
   └─ 存在 ──→ 【步骤 A：创建备份】
                  ↓
5. 【步骤 B：写入新配置】
   fs::write("settings.local.json", new_config)
   ↓
6. 完成
```

**顺序**：合并（内存）→ 备份 → 写入

---

## 第八部分：init 命令 - 项目结构检测

### 8.1 为什么要检测项目结构？

**目的**：智能推荐技术栈，提升用户体验。

```
如果不检测：
用户手动选择：Node, PNPM, Git, React, Docker...
（用户可能不知道选什么，或者漏选）

如果检测：
发现 package.json → 自动勾选 Node
发现 pnpm-lock.yaml → 自动勾选 PNPM
发现 .git 目录 → 自动勾选 Git
（用户只需确认或微调）
```

---

### 8.2 检测什么？

| 文件/目录 | 推断的技术栈 |
|-----------|-------------|
| `package.json` | Node.js |
| `pnpm-lock.yaml` | PNPM |
| `yarn.lock` | Yarn |
| `package-lock.json` | NPM |
| `tsconfig.json` | TypeScript |
| `.git/` 目录 | Git |
| `Dockerfile` | Docker |

---

### 8.3 核心代码

```typescript
class ProjectDetector {
  private rootDir: string;

  constructor(rootDir: string) {
    this.rootDir = rootDir;
  }

  async detect(): Promise<string[]> {
    const recommended: string[] = [];

    // 1. 检测 Node.js
    if (await fs.exists(path.join(this.rootDir, "package.json"))) {
      recommended.push("node");
    }

    // 2. 检测 PNPM
    if (await fs.exists(path.join(this.rootDir, "pnpm-lock.yaml"))) {
      recommended.push("pnpm");
    }

    // 3. 检测 Git
    const gitDir = path.join(this.rootDir, ".git");
    if (await fs.exists(gitDir)) {
      const stat = await fs.stat(gitDir);
      if (stat.isDirectory()) {
        recommended.push("git");
      }
    }

    return recommended;
  }
}
```

---

### 8.4 init 命令流程

```typescript
async function initCommand(): Promise<void> {
  // 1. 项目结构检测
  const detector = new ProjectDetector(process.cwd());
  const detected = await detector.detect();

  console.log("🔍 Detecting project structure...");
  console.log(`   Found: ${detected.join(", ")}`);

  // 2. 交互式选择（带默认选中）
  const techOptions = ["node", "pnpm", "git", "react", "docker"];

  // 默认选中检测到的技术栈
  const defaultIndices = techOptions
    .map((name, i) => detected.includes(name) ? i : -1)
    .filter(i => i !== -1);

  // inquirer checkbox 支持用户取消选中
  const { selected } = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'selected',
      message: 'Select tech stack:',
      choices: techOptions,
      default: defaultIndices,
    },
  ]);

  // 3. 保存选择，等待 apply
  await saveSelection(selected);
  console.log("Run 'init-claude apply' to write configuration.");
}
```

---

### 8.5 交互示例

```text
$ npx init-claude init

🔍 Detecting project structure...
   Found: node, git

📦 Select tech stack (Space to toggle, Enter to confirm):
   ☑ node      ← 检测到 package.json，默认选中
                 但用户可以按空格取消

   ☑ git       ← 检测到 .git 目录，默认选中
                 但用户可以按空格取消

   ◯ docker

✅ Selected: node, git

Run 'init-claude apply' to write configuration.
```

---

### 8.6 用户操作

| 操作 | 效果 |
|------|------|
| 按 `空格` | 切换当前项的选中状态（可取消自动选中） |
| 按 `↑` / `↓` | 移动光标 |
| 按 `Enter` | 确认选择 |

**结论**：自动选中只是**推荐**，用户有完全控制权。

---

### 8.7 空项目怎么办？

```text
$ npx init-claude init

📭 Empty project detected!

📦 Select tech stack:
   ◯ node
   ◯ pnpm
   ◯ git
   ...
（用户手动选择）
```

空项目返回空列表，让用户手动选择所有技术栈。

---

## 第九部分：Diff 计算（diff 库）

### 9.1 什么是 diff 库？

**diff** 是一个 npm 包，用于**计算两个文本/数据之间的差异**（类似 `git diff`）。

常用库：
- `diff`: 最流行的文本差异库
- `fast-diff`: 更快的差异计算

---

### 9.2 在 init-claude 中的用途

在 `apply` 命令中，显示**新旧配置的差异预览**：

```text
$ npx init-claude apply

📊 Permissions changes:
  + Add: 12 permissions (allow)
  + Add: 5 permissions (ask)
  ~ Modify: 3 permissions
  - Remove: 0 permissions

❓ Write configuration? (y/N):
```

---

### 9.3 核心代码

```typescript
import { diffLines } from 'diff';

function showDiff(oldContent: string, newContent: string): void {
    const diff = diffLines(oldContent, newContent);

    diff.forEach((part) => {
        if (part.removed) {
            console.log(`- ${part.value}`);  // 删除的行
        } else if (part.added) {
            console.log(`+ ${part.value}`);  // 新增的行
        } else {
            console.log(`  ${part.value}`);  // 相同的行
        }
    });
}
```

---

### 9.4 输出效果

```diff
   permissions:
     allow:
       - "Bash(git status)"
+      - "Bash(npm run dev)"
+      - "Bash(npm test)"
     ask:
       - "Bash(git commit:*)"
-      - "Bash(npm install)"
+      - "Bash(npm install:*)"
```

---

### 9.5 简化版实现（集合差异）

```typescript
function showSimpleDiff(old: PermissionsConfig, new: PermissionsConfig): void {
    // 计算新增
    const added = new.allow.filter(x => !old.allow.includes(x));
    // 计算删除
    const removed = old.allow.filter(x => !new.allow.includes(x));

    console.log(`+ Add: ${added.length} permissions`);
    console.log(`- Remove: ${removed.length} permissions`);
}
```

---

### 9.6 应用场景

| 场景 | 说明 |
|------|------|
| **apply 命令** | 显示 settings.local.json 的新旧差异 |
| **rules 文件更新** | 显示 rules/node.md 的新旧差异 |
| **备份恢复** | 显示备份文件与当前文件的差异 |

---

## 第十部分：Spec 内嵌（npm 包方式）

### 10.1 什么是内嵌？

**内嵌 = 发布时把 spec 目录一起打包进 npm 包**

**比喻**：
- **外置**：厨师看菜单本（需要带着本子）
- **内嵌**：厨师背下菜单（什么都不用带）

---

### 10.2 两种方式对比

| 方式 | 结构 | 优缺点 |
|------|------|--------|
| **外置** | `init-claude + spec/目录` | 修改方便，但部署复杂 |
| **内嵌** | `init-claude (npm 包含 spec)` | 部署简单，修改需重新发布 |

---

### 10.3 为什么选择内嵌？

| 问题 | 外置 | 内嵌 |
|------|------|------|
| 用户下载后要解压吗？ | 要 | 不用 |
| spec 目录丢了怎么办？ | 程序报错 | 不会丢（跟着包走） |
| 用户能修改 spec 吗？ | 能 | 不能（在 node_modules 里） |
| 发布几个文件？ | 程序 + spec 目录 | 1 个 npm 包 |

---

### 10.4 package.json 配置

```json
{
  "name": "init-claude",
  "version": "0.1.0",
  "files": [
    "dist",
    "spec"
  ],
  "scripts": {
    "build": "tsc",
    "prepublishOnly": "npm run build"
  }
}
```

**关键字段说明：**

| 字段 | 作用 |
|------|------|
| `files` | 发布时包含 dist 和 spec 目录 |
| `prepublishOnly` | 发布前自动编译 TypeScript |

---

### 10.5 SpecLoader 访问内嵌文件

```typescript
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// spec 目录在 npm 包中的位置
const SPEC_ROOT = path.join(__dirname, '..', 'spec');

class SpecLoader {
    async loadPackage(name: string): Promise<PermissionPackage> {
        // 从内嵌资源获取
        const filePath = path.join(SPEC_ROOT, 'packages', name, 'permissions.yaml');
        const content = await fs.readFile(filePath, 'utf-8');
        return yaml.load(content) as PermissionPackage;
    }

    // 列出所有可用的技术栈
    async listAvailableStacks(): Promise<string[]> {
        const packagesDir = path.join(SPEC_ROOT, 'packages');
        const entries = await fs.readdir(packagesDir, { withFileTypes: true });
        return entries
            .filter(entry => entry.isDirectory())
            .map(entry => entry.name);
    }
}
```

---

### 10.6 构建效果

```bash
# 构建
npm run build

# 运行（无需 spec 目录，已经在包内）
npx init-claude init

# 输出
🔍 Detecting project structure...
Available stacks: ["node", "git", "pnpm", "react"]
```

---

### 10.7 目录结构

```
init-claude/
├── package.json
├── tsconfig.json
├── src/
│   ├── cli.ts
│   └── core/spec-loader.ts
├── spec/               # 发布时一起打包
│   └── packages/
├── dist/               # 编译产物（发布前生成）
│   ├── cli.js
│   └── core/
└── node_modules/
    └── init-claude/    # 安装后的结构
        ├── dist/
        └── spec/       # spec 目录在包内
```

---

### 10.8 优缺点总结

| 优点 | 缺点 |
|------|------|
| ✅ 部署简单，一个文件 | ❌ 修改 spec 需重新编译 |
| ✅ 版本一致性好 | ❌ 二进制文件稍大 |
| ✅ 防止用户篡改 | ❌ 无法热更新 |
| ✅ 无需处理路径问题 | |

---

## 第十一部分：错误处理

### 11.1 错误类型定义原则

| 原则 | 说明 | 示例 |
|------|------|------|
| **分类清晰** | 按模块划分错误类型 | `SpecNotFound`, `InvalidYaml` |
| **信息完整** | 错误信息包含上下文 | `new InvalidYaml(file, error)` |
| **可组合** | 能包装底层错误 | `catch (e: any)` 包装 IO 错误 |
| **命名规范** | 使用语义化命名 | `XxxNotFound`, `XxxFailed` |

---

### 11.2 错误定义示例

```typescript
// error.ts

export class InitClaudeError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'InitClaudeError';
  }
}

export class SpecNotFound extends InitClaudeError {
  constructor(specPath: string) {
    super(`Spec 文件不存在：${specPath}`, 'SPEC_NOT_FOUND');
  }
}

export class InvalidYaml extends InitClaudeError {
  constructor(file: string, error: string) {
    super(`YAML 格式错误：${file} - ${error}`, 'INVALID_YAML');
  }
}

export class UserCancelled extends InitClaudeError {
  constructor() {
    super('用户取消操作', 'USER_CANCELLED');
  }
}

export class BackupFailed extends InitClaudeError {
  constructor(reason: string) {
    super(`备份失败：${reason}`, 'BACKUP_FAILED');
  }
}

// 类型别名，简化返回类型
export type Result<T> = T | { error: InitClaudeError };
```

---

### 11.3 错误处理策略

```
┌─────────────────────────────────────────────────────────────┐
│  顶层（commands/）：友好提示                                 │
│  try {                                                      │
│      await applyCommand();                                  │
│  } catch (error) {                                          │
│      if (error instanceof SpecNotFound) {                   │
│          console.error(`请检查 spec 目录`);                  │
│      } else if (error instanceof UserCancelled) {           │
│          console.log("操作已取消");                          │
│      } else {                                               │
│          console.error(`错误：${error}`);                   │
│      }                                                      │
│  }                                                          │
├─────────────────────────────────────────────────────────────┤
│  中层（core/）：错误传播（throw）                              │
│  async function applyCommand() {                            │
│      const packages = await loader.loadAll(stacks);         │
│      const config = merger.merge(packages);                 │
│      await repository.save(config);                         │
│  }                                                          │
├─────────────────────────────────────────────────────────────┤
│  底层（core/）：精确错误类型                                 │
│  async function loadPackage(name: string) {                 │
│      const content = await fs.readFile(path, 'utf-8');      │
│      const package = yaml.load(content);                    │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
```

---

### 11.4 完整示例

```typescript
// 底层：精确错误
class SpecLoader {
    async loadPackage(name: string): Promise<PermissionPackage> {
        const path = `spec/packages/${name}/permissions.yaml`;
        try {
            const content = await fs.readFile(path, 'utf-8');
            const packageData = yaml.load(content) as PermissionPackage;
            return packageData;
        } catch (error: any) {
            if (error.code === 'ENOENT') {
                throw new SpecNotFound(path);
            }
            if (error.name === 'YAMLException') {
                throw new InvalidYaml(path, error.message);
            }
            throw error;
        }
    }
}

// 中层：传播错误
async function applyCommand(selectedStacks: string[]): Promise<void> {
    const loader = new SpecLoader();
    const merger = new PermissionMerger();

    const packages = await loader.loadAll(selectedStacks);  // 可能抛出 SpecNotFound
    const config = merger.merge(packages);
    await repository.save(config);  // 可能抛出 IoError
}

// 顶层：友好提示
async function main() {
    try {
        await applyCommand();
        console.log('完成！');
    } catch (error: any) {
        if (error instanceof SpecNotFound) {
            console.error(`错误：${error.message}`);
            console.error('建议：检查 spec 目录是否完整');
        } else if (error instanceof UserCancelled) {
            console.log('操作已取消');
        } else {
            console.error(`错误：${error.message}`);
        }
        process.exit(1);
    }
}
```

---

### 11.5 错误类型分类

| 分类 | 错误类型 |
|------|----------|
| **不存在类** | `SpecNotFound`, `ConfigNotFound` |
| **失败类** | `LoadFailed`, `WriteFailed` |
| **无效类** | `InvalidYaml`, `InvalidConfig` |
| **取消类** | `UserCancelled` |
| **包装类** | `Io`, `Yaml`, `Json` |

---

## 第十二部分：文档评审与修复记录

### 12.1 设计变更：合并 init 和 apply 命令

**问题**：原始设计文档中 init 和 apply 是两个独立命令，需要用户执行两次。

**用户反馈**："为什么不直接让用户选完技术栈后，就让用户选择是否应用呢"

**修复方案**：
- 将 apply 功能合并到 init 命令
- 单次命令完成：检测 → 选择 → 预览 → 确认 → 写入
- 删除 `.state.json` 状态文件（不再需要跨命令传递数据）

**修改影响**：
| 文档 | 修改内容 |
|------|----------|
| requirement.md | init 命令从 5 步扩展为 9 步完整流程，删除 apply 命令章节 |
| DESIGN.md | 架构图去掉 apply，时序图改为单一 init 流程，删除 .state.json |

**设计原因**：
| 对比项 | 原设计 (init + apply) | 新设计 (init only) |
|--------|----------------------|-------------------|
| 用户操作次数 | 2 次命令 | 1 次命令 |
| 状态管理 | 需要 .state.json | 无状态文件 |
| 数据传递 | 文件读写传递 | 内存中处理 |
| 用户体验 | 割裂 | 流畅 |

---

### 12.2 技术细节：SPEC_ROOT 路径解析

**问题**：SpecLoader 使用相对路径 `spec/packages/...` 在运行时会失败。

**原因分析**：
- npm 包安装后，代码位于 `node_modules/init-claude/dist/core/`
- spec 目录位于 `node_modules/init-claude/spec/`
- 用户运行 `npx init-claude init` 时，当前工作目录是用户项目目录，不是 npm 包目录
- 相对路径会相对于用户项目目录查找，找不到 spec

**修复方案**：使用绝对路径，基于当前文件位置动态计算 spec 根目录

```typescript
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// spec 目录在 npm 包中的位置（dist/core/的上级目录）
const SPEC_ROOT = path.join(__dirname, '..', 'spec');

// 使用绝对路径
const filePath = path.join(SPEC_ROOT, 'packages', name, 'permissions.yaml');
```

**修改影响**：
| 文档 | 修改内容 |
|------|----------|
| DESIGN.md 4.4.1 | 新增"Spec 根路径解析"章节，补充 fileURLToPath 代码示例 |
| summary.md | 更新核心代码示例，使用 SPEC_ROOT 而非相对路径 |

**设计原因**：
| 路径方式 | 示例 | 运行时行为 | 决策 |
|---------|------|-----------|------|
| 相对路径 | `spec/packages/...` | 相对于用户工作目录查找 | ❌ 失败 |
| 绝对路径 | `SPEC_ROOT/packages/...` | 相对于 npm 包位置查找 | ✅ 正确 |

---

### 12.3 技术细节：version 来源说明

**问题**：RulesGenerator 使用 version 参数，但未说明来源。

**修复方案**：从 package.json 动态读取版本号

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

**修改影响**：
| 文档 | 修改内容 |
|------|----------|
| DESIGN.md 4.4.3 | 新增"Version 来源"章节，补充读取 package.json 代码示例 |

**设计原因**：
| 方式 | 优点 | 缺点 | 决策 |
|------|------|------|------|
| 硬编码字符串 | 简单 | 版本变更需修改代码 | ❌ |
| 构造函数传参 | 灵活 | 来源不清晰 | ⚪ |
| 从 package.json 读取 | 自动同步版本 | 需处理文件读取 | ✅ 推荐 |

---

### 12.4 需求澄清：common.md 生成策略

**问题**：requirement.md 中 common.md 标注为"（可选）"，但未说明何时生成。

**用户场景**：
- 用户选择技术栈 [node, git]
- rules 输出包括：node.md, git.md, common.md
- 问题：common.md 是始终生成还是用户可选？

**修复方案**：明确 common.md 始终生成（来自 global/common-rules.md）

**修改影响**：
| 文档位置 | 修改前 | 修改后 |
|---------|--------|--------|
| 3.2 输出目录 | `common.md (可选)` | `common.md (始终生成，来自 global/common-rules.md)` |
| 4.1 交互示例 | `common.md (optional)` | `common.md (始终生成)` |

**设计原因**：
| 策略 | 优点 | 缺点 | 决策 |
|------|------|------|------|
| 用户可选 | 灵活 | 增加交互复杂度 | ❌ |
| 始终生成 | 逻辑简单、通用规范统一 | 多一个文件 | ✅ 推荐 |

---

### 12.5 功能补充：差异预览展示

**问题**：init 命令交互示例中缺少配置已存在时的差异预览展示。

**修复方案**：在用户确认前增加 Changes Preview 环节

```text
📊 Changes preview (if config exists):
  + Add: 12 permissions (allow)
  + Add: 5 permissions (ask)
  ~ Modify: 3 permissions
  - Remove: 0 permissions
```

**修改影响**：
| 文档 | 修改内容 |
|------|----------|
| requirement.md 4.1 | 新增"Changes preview"交互示例 |

**设计原因**：
| 场景 | 用户想知道 | 解决方案 |
|------|-----------|---------|
| 首次生成 | 无差异 | 跳过 diff |
| 覆盖已有配置 | 新增了哪些权限？删除了哪些？ | 显示 diff 预览 |

**实现方式**：
```typescript
// 简化版集合差异
const added = newConfig.allow.filter(x => !oldConfig.allow.includes(x));
const removed = oldConfig.allow.filter(x => !newConfig.allow.includes(x));
```

---

### 12.6 技术栈补充：TypeScript

**问题**：DESIGN.md 附录 A 技术栈列表缺少 TypeScript。

**原因分析**：
- 项目检测规则包含 `tsconfig.json → ts`
- 技术栈优先级表中没有 TypeScript

**修复方案**：在附录 A 中增加 TypeScript，优先级 P0，状态 MVP

**修改影响**：
| 文档 | 修改内容 |
|------|----------|
| DESIGN.md 附录 A | 新增 `TypeScript | P0 | MVP` |

**设计原因**：
| 技术栈 | 检测文件 | 优先级 | 说明 |
|--------|---------|--------|------|
| Node.js | package.json | P0 | MVP |
| Git | .git/目录 | P0 | MVP |
| TypeScript | tsconfig.json | P0 | MVP |

---

### 12.7 评审与修复总结

**评审发现的问题**：

| 优先级 | 问题 | 文档位置 | 状态 |
|--------|------|----------|------|
| P1 | SpecLoader 内嵌路径访问未说明 | DESIGN.md 4.4.1 | ✅ 已修复 |
| P2 | version 来源未说明 | DESIGN.md 4.4.3 | ✅ 已修复 |
| P3 | ts 技术栈缺失 | DESIGN.md 附录 A | ✅ 已修复 |
| P3 | common.md 生成策略未明确 | requirement.md 3.2 | ✅ 已修复 |
| P3 | 差异预览功能定位 | requirement.md 4.1 | ✅ 已修复 |

**核心设计原则**：

| 原则 | 说明 | 示例 |
|------|------|------|
| 用户操作最小化 | 能一次命令完成就不要两次 | init 合并 apply |
| 路径解析绝对化 | npm 包内嵌资源使用绝对路径 | SPEC_ROOT = path.join(__dirname, '..', 'spec') |
| 配置信息自动化 | 版本号从 package.json 读取 | 避免硬编码 |
| 默认行为明确化 | "可选"改为"始终生成" | common.md 始终生成 |
| 用户反馈即时化 | 覆盖前显示差异预览 | Changes Preview
