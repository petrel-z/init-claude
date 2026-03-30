## Node.js 开发规范

### 代码风格

- 使用 TypeScript 优先，禁止直接使用 JavaScript
- 使用 ES Module 语法（`import/export`），禁止使用 CommonJS（`require/module.exports`）
- 函数式编程优先，避免使用 class

### 项目结构

```
src/
├── index.ts      # 入口文件
├── utils/        # 工具函数
├── types/        # 类型定义
└── [feature]/    # 功能模块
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
