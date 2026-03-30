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
