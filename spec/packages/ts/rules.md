# TypeScript 开发规范

> 本规范适用于所有 TypeScript 项目

## 类型系统

### 基础规则

- 优先使用 `interface` 定义对象类型和类实现
- 使用 `type` 定义联合类型、工具类型和映射类型
- 避免使用 `any`，使用 `unknown` 代替
- 泛型必须有明确的类型约束
- 使用 `as const` 断言字面量类型

### 类型定义示例

```typescript
// 推荐：使用 interface 定义对象
interface User {
  id: string;
  name: string;
  email: string;
}

// 推荐：使用 type 定义联合类型
type Status = 'pending' | 'loading' | 'success' | 'error';

// 推荐：使用工具类型
type PartialUser = Partial<User>;
type UserId = Pick<User, 'id'>;

// 推荐：使用 as const
const ROLES = ['admin', 'user', 'guest'] as const;
type Role = typeof ROLES[number];
```

## 编译配置

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### 配置说明

- `strict: true` - 开启所有严格类型检查
- `noUnusedLocals/noUnusedParameters` - 禁止未使用的变量和参数
- `noImplicitReturns` - 确保所有代码路径都有返回值
- `forceConsistentCasingInFileNames` - 强制文件名大小写一致

## 代码规范

### 函数规范

- 函数参数和返回值必须有类型标注
- 导出的 API 必须有完整的类型定义
- 使用类型守卫函数进行类型窄化

```typescript
// 推荐：明确的类型标注
function getUser(id: string): Promise<User | null> {
  // ...
}

// 推荐：类型守卫
function isUser(data: unknown): data is User {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    typeof (data as User).id === 'string'
  );
}
```

### 泛型规范

```typescript
// 推荐：泛型约束
interface BaseEntity {
  id: string;
  createdAt: Date;
}

function findById<T extends BaseEntity>(id: string): T | null {
  // ...
}

// 推荐：工具类型
type ApiResponse<T> = {
  data: T;
  status: number;
  message: string;
};
```

## 最佳实践

### 1. 类型安全优先

```typescript
// 避免：使用 any
function process(data: any) {
  return data.value;
}

// 推荐：使用 unknown + 类型守卫
function process(data: unknown) {
  if (isObject(data) && 'value' in data) {
    return data.value;
  }
  throw new Error('Invalid data');
}
```

### 2. 使用推断

```typescript
// 推荐：让 TypeScript 推断类型
const count = 0;  // 推断为 number
const name = 'John';  // 推断为 string

// 必要：添加类型标注
const users: User[] = [];  // 空数组需要类型标注
```

### 3. 条件类型

```typescript
// 推荐：使用条件类型
type Nullable<T> = T | null;
type NonNullable<T> = T extends null | undefined ? never : T;

// 推荐：使用内置工具类型
type ReadOnlyUser = Readonly<User>;
type UserKeys = keyof User;
```

## 常见陷阱

### 1. 空值检查

```typescript
// 避免：可能为 undefined
function getUserName(user: User): string {
  return user.name;  // user 可能为 undefined
}

// 推荐：明确处理空值
function getUserName(user: User | null): string | null {
  return user?.name ?? null;
}
```

### 2. 数组类型

```typescript
// 推荐：使用 Array<T> 或 T[]
const numbers: number[] = [];
const users: Array<User> = [];

// 避免：使用 Array 没有泛型参数
const items: Array = [];  // 错误
```

### 3. 枚举 vs 联合类型

```typescript
// 推荐：使用联合类型代替 enum
type Status = 'pending' | 'loading' | 'success' | 'error';

// 枚举的问题：运行时有额外输出，类型不安全
enum StatusEnum {
  Pending = 'pending',
  Loading = 'loading',
}
```

## 测试规范

- 测试文件必须使用 `.test.ts` 后缀
- 测试代码也必须使用 TypeScript
- 使用 Vitest 或 Jest 的类型支持
