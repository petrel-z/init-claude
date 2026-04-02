# Git 开发规范

> 本规范适用于所有使用 Git 的项目

## 提交规范

### Conventional Commits

使用 Conventional Commits 格式：`<type>(<scope>): <subject>`

**Type 类型说明**：

| 类型 | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(user): add user profile page` |
| `fix` | 修复 bug | `fix(auth): resolve token refresh issue` |
| `docs` | 文档更新 | `docs(README): update installation guide` |
| `style` | 代码格式（不影响功能） | `style(button): fix indentation` |
| `refactor` | 代码重构 | `refactor(api): simplify error handling` |
| `test` | 添加/修改测试 | `test(user): add unit tests for login` |
| `chore` | 构建/工具/配置变更 | `chore(deps): update dependencies` |

### 提交信息规范

```bash
# 推荐：格式正确
feat(auth): add OAuth2 login support

- implement Google OAuth2 flow
- add refresh token mechanism
- update user model

# 避免：过于简单
git commit -m "fix bug"

# 避免：没有 scope
git commit -m "feat: add login"
```

### 提交准则

- 提交信息使用英文，首字母小写（可选中文，但要保持一致）
- 提交描述必须清晰说明改动目的和原因
- 一次提交只做一件事
- 提交前确保测试通过

## 分支管理

### 分支命名

```
main            # 主分支（生产环境）
develop         # 开发分支（测试环境）
feature/xxx     # 功能分支
fix/xxx         # bug 修复分支
hotfix/xxx      # 紧急修复分支
release/x.y.z   # 发布分支
```

### 分支策略

```bash
# 创建功能分支
git checkout -b feature/user-profile develop

# 创建修复分支
git checkout -b fix/login-bug develop

# 同步主分支
git checkout main
git pull origin main
git checkout feature/user-profile
git rebase main
```

### 分支准则

- 主分支命名为 `main` 或 `master`
- 功能分支从 `develop` 分支创建
- 禁止在主分支上直接提交代码
- 及时删除已合并的分支

## Code Review

### PR 规范

- 所有 PR 必须经过至少一人 review
- CI 必须通过才能 merge
- PR 描述必须包含：
  - 改动说明
  - 测试方法
  - 截图（如有 UI 改动）

### Merge 规范

```bash
# 推荐：使用 Squash Merge 合并提交
# 保持主分支历史清晰

# 禁止：force push 到主分支
git push origin main --force  # ❌

# 推荐：force push 到自己的功能分支
git push origin feature/user-profile --force  # ✅
```

## 常用命令

### 日常操作

```bash
# 查看状态
git status

# 查看提交历史
git log --oneline --graph

# 查看变更
git diff

# 暂存修改
git stash

# 应用暂存
git stash pop
```

### 撤销操作

```bash
# 撤销工作区修改
git checkout -- file.txt

# 撤销暂存
git reset HEAD file.txt

# 撤销提交（保留修改）
git reset --soft HEAD~1

# 撤销提交（删除修改）
git reset --hard HEAD~1
```

### 合并操作

```bash
# 合并分支
git merge feature/user-profile

# 变基合并
git rebase main

# 取消变基
git rebase --abort
```

## Git Hooks

### 推荐配置

使用 Husky 配置 Git Hooks：

```json
{
  "husky": {
    "hooks": {
      "pre-commit": "npm run lint && npm run typecheck",
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS",
      "pre-push": "npm run test"
    }
  }
}
```

## 最佳实践

1. **提交频率**：小步快跑，频繁提交
2. **提交信息**：清晰描述改动原因，不只是改动内容
3. **代码审查**：及时 review 团队成员的 PR
4. **分支清理**：定期删除已合并的分支
5. **冲突处理**：及时同步主分支，减少冲突
