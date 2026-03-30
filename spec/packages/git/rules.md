## Git 开发规范

### 提交规范

- 使用 Conventional Commits 格式：`<type>(<scope>): <subject>`
- type 包括：feat, fix, docs, style, refactor, test, chore
- 提交信息使用英文，首字母小写
- 提交描述必须清晰说明改动目的

### 分支管理

- 主分支命名为 `main` 或 `master`
- 功能分支使用 `feature/xxx` 命名
- 修复分支使用 `fix/xxx` 命名
- 禁止在主分支上直接提交代码

### Code Review

- 所有 PR 必须经过至少一人 review
- CI 必须通过才能 merge
- 禁止 force push 到主分支
- 及时删除已合并的分支
