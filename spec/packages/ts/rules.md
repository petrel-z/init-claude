## TypeScript 开发规范

### 类型系统

- 优先使用 interface 定义对象类型
- 使用 type 定义联合类型和工具类型
- 避免使用 any，使用 unknown 代替
- 泛型必须有明确的类型约束

### 编译配置

- 开启 strict 模式
- target 设置为 ES2022 或更高
- module 设置为 NodeNext 或 ESNext
- 开启 esModuleInterop

### 代码规范

- 函数参数和返回值必须有类型标注
- 导出的 API 必须有完整的类型定义
- 使用 as const 断言字面量类型
