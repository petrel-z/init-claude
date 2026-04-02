# Node.js 开发规范

> 本规范适用于 Node.js 后端项目和全栈项目

## 代码风格

- 使用 TypeScript 优先，禁止直接使用 JavaScript
- 使用 ES Module 语法（`import/export`），禁止使用 CommonJS（`require/module.exports`）
- 函数式编程优先，避免使用 class
- 使用 `const` 声明常量，只有需要重新赋值时才使用 `let`
- 禁止使用 `var`

## 项目结构

```
project/
├── src/
│   ├── index.ts          # 入口文件
│   ├── app.ts            # 应用初始化
│   ├── config/           # 配置文件
│   ├── controllers/      # 控制器层
│   ├── services/         # 业务逻辑层
│   ├── models/           # 数据模型层
│   ├── middleware/       # 中间件
│   ├── utils/            # 工具函数
│   ├── types/            # 类型定义
│   └── routes/           # 路由定义
├── tests/                # 测试文件
├── prisma/               # 数据库 Schema（如使用 Prisma）
└── scripts/              # 构建/部署脚本
```

## 命名规范

- 文件和目录使用 kebab-case：`user-service.ts`、`auth-controller.ts`
- 类型和接口使用 PascalCase：`UserService`、`UserDTO`
- 函数和变量使用 camelCase：`getUserInfo`、`userId`
- 常量使用 UPPER_SNAKE_CASE：`MAX_RETRY_COUNT`、`API_VERSION`
- 私有属性使用 `#` 前缀：`#privateField`

## 错误处理

- 使用 try-catch 处理异步错误
- 禁止吞掉错误，必须 log 或 throw
- 使用自定义 Error 类区分错误类型
- 使用错误码便于前端/客户端识别
- API 响应统一错误格式

```typescript
// 推荐
class AppError extends Error {
  constructor(
    public code: string,
    public status: number,
    message: string
  ) {
    super(message);
  }
}

// 推荐：统一错误处理中间件
app.use((err, req, res, next) => {
  logger.error(err);
  res.status(err.status || 500).json({
    error: err.code,
    message: err.message,
  });
});
```

## 异步编程

- 使用 async/await 处理异步操作
- 禁止混用 Promise 链和 async/await
- 使用 `Promise.all` 并行执行独立任务
- 使用 `Promise.allSettled` 处理不互相依赖的异步操作

## 依赖管理

- 生产依赖和开发依赖必须明确区分
- 禁止使用 `*` 作为版本号
- 优先使用语义化版本：`^1.0.0`
- 定期使用 `npm audit` 检查安全漏洞
- 使用 `npm-check-updates` 检查依赖更新

## 性能优化

- 使用连接池管理数据库连接
- 对大文件使用流式处理
- 使用缓存层（Redis）减少数据库查询
- 使用 compression 中间件压缩响应
- 避免在循环中执行数据库查询

## 安全规范

- 禁止将敏感信息硬编码在代码中
- 使用环境变量管理配置
- 对用户输入进行验证和转义
- 使用 Helmet 设置安全 HTTP 头
- 实现请求速率限制防止 DDoS

## 日志规范

- 使用结构化日志（JSON 格式）
- 区分日志级别：error, warn, info, debug
- 敏感信息（密码、token）必须脱敏
- 生产环境禁止输出 debug 日志
