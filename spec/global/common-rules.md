# 通用开发规范

> 本规范适用于所有项目，与技术栈无关的通用规则

## 文件操作安全

### 允许的操作

- 读取项目目录内的文件
- 修改代码文件
- 创建必要的配置文件
- 删除临时文件和构建产物

### 禁止的操作

- 删除项目根目录
- 修改系统文件
- 访问 `.env` 等敏感文件（除非明确需要）
- 执行危险命令（如 `rm -rf /`）

## Git 提交规范

### Conventional Commits

使用 Conventional Commits 格式：`<type>(<scope>): <subject>`

| Type | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(auth): add OAuth2 login` |
| `fix` | 修复 bug | `fix(api): resolve 401 error` |
| `docs` | 文档更新 | `docs(README): update installation` |
| `style` | 代码格式 | `style(button): fix indentation` |
| `refactor` | 代码重构 | `refactor(api): simplify handlers` |
| `test` | 添加测试 | `test(user): add login tests` |
| `chore` | 构建/配置 | `chore(deps): update packages` |

### 提交准则

- 一次提交只做一件事
- 提交信息清晰说明改动目的
- 提交前确保测试通过
- 禁止 force push 到主分支

## 代码审查

### PR 要求

- 所有 PR 必须经过至少一人 review
- CI 必须通过才能 merge
- PR 描述必须包含：
  - 改动说明
  - 测试方法
  - 截图（如有 UI 改动）

### Code Review 清单

- [ ] 代码功能正确
- [ ] 没有安全风险
- [ ] 有适当的测试覆盖
- [ ] 代码风格一致
- [ ] 没有明显的性能问题

## 项目结构规范

### 目录命名

- 使用小写字母
- 使用连字符分隔：`my-directory`
- 避免使用空格和下划线

### 文件命名

| 类型 | 命名规范 | 示例 |
|------|----------|------|
| 组件 | PascalCase | `UserProfile.tsx` |
| 工具函数 | camelCase | `utils.ts`, `helpers.ts` |
| 类型定义 | PascalCase | `types.ts`, `User.ts` |
| 样式文件 | kebab-case | `global.css`, `button.module.css` |
| 测试文件 | `*.test.*` | `utils.test.ts` |

## 代码质量

### 函数规范

- 函数必须有明确的单一职责
- 函数长度不超过 50 行
- 参数不超过 3 个（超过则使用对象）
- 避免嵌套超过 3 层

```typescript
// 推荐：单一职责
function validateUser(user: User): ValidationResult {
  // ...
}

function createUser(userData: CreateUserDto): Promise<User> {
  // ...
}

// 避免：多重职责
function handleUser(userData: User) {
  // 验证
  // 创建
  // 发送邮件
  // 记录日志
}
```

### 错误处理

- 必须捕获并处理异步错误
- 禁止吞掉错误（empty catch）
- 使用自定义错误类型
- 错误信息必须清晰有用

```typescript
// 推荐
try {
  await api.createUser(data)
} catch (error) {
  logger.error('Failed to create user', { data, error })
  throw new UserCreateError('创建用户失败，请稍后重试')
}

// 避免
try {
  await api.createUser(data)
} catch (error) {
  // empty
}
```

## 安全规范

### 敏感信息

- 禁止将 API 密钥、密码等硬编码在代码中
- 使用环境变量管理配置
- `.env` 文件必须添加到 `.gitignore`
- 提交前检查是否有敏感信息泄露

### 输入验证

- 所有用户输入必须验证
- 使用白名单验证
- 防止 SQL 注入、XSS 等攻击

## 测试规范

### 测试要求

- 核心业务逻辑测试覆盖率 > 80%
- 新代码必须有测试
- 测试必须独立可运行
- 测试命名清晰说明测试目的

```typescript
// 推荐：清晰的测试命名
describe('UserService', () => {
  describe('createUser', () => {
    it('should create user with valid data', async () => {
      // ...
    })

    it('should throw error when email already exists', async () => {
      // ...
    })
  })
})
```

### 测试分类

- **单元测试**: 测试单个函数/模块
- **集成测试**: 测试模块间协作
- **E2E 测试**: 测试完整用户流程

## 文档规范

### 代码注释

- 公共 API 必须有 JSDoc 注释
- 复杂算法必须有注释说明
- 避免无意义的注释

```typescript
/**
 * 验证用户邮箱格式
 * @param email - 待验证的邮箱地址
 * @returns 验证结果，包含是否有效和错误信息
 */
function validateEmail(email: string): ValidationResult {
  // ...
}
```

### README 要求

- 项目简介
- 安装说明
- 使用方法
- 配置选项
- 贡献指南

## AI 助手使用规范

### 适合使用 AI 的场景

- 代码生成和补全
- 代码审查和优化建议
- 文档生成
- 单元测试编写
- 技术问题解答

### 注意事项

- AI 生成的代码必须审查
- 不要盲目相信 AI 的建议
- 关键代码必须人工审核
- 注意代码安全和隐私
