# Prisma ORM 开发规范

> Prisma 是一个现代化的数据库 ORM，支持 TypeScript，提供类型安全的数据库访问

## 安装与配置

### 安装

```bash
# 安装 Prisma CLI
npm install -D prisma

# 安装 Prisma Client
npm install @prisma/client

# 初始化项目
npx prisma init
```

### 目录结构

```
my-app/
├── prisma/
│   ├── schema.prisma      # 数据模型定义
│   ├── migrations/        # 数据库迁移文件
│   │   └── 20240101000000_init/
│   │       └── migration.sql
│   └── seed.ts            # 种子数据脚本
├── src/
│   ├── lib/
│   │   └── prisma.ts      # Prisma Client 实例
│   └── services/
└── .env                   # 环境变量（数据库连接）
```

### 环境变量

```bash
# .env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"

# MySQL
# DATABASE_URL="mysql://user:password@localhost:3306/mydb"

# SQLite
# DATABASE_URL="file:./dev.db"

# MongoDB
# DATABASE_URL="mongodb://user:password@localhost:27017/mydb"
```

## Schema 定义

### 基础模型

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  posts     Post[]
  profile   Profile?
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String?
  published Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  author    User     @relation(fields: [authorId], references: [id])
  authorId  Int
  tags      Tag[]
}

model Tag {
  id    Int    @id @default(autoincrement())
  name  String @unique
  posts Post[]
}

model Profile {
  id     Int    @id @default(autoincrement())
  bio    String?
  user   User   @relation(fields: [userId], references: [id])
  userId Int    @unique
}
```

### 关系类型

```prisma
// 一对一
model User {
  id      Int      @id @default(autoincrement())
  profile Profile?
}

model Profile {
  id     Int  @id @default(autoincrement())
  user   User @relation(fields: [userId], references: [id])
  userId Int  @unique
}

// 一对多
model User {
  id    Int    @id @default(autoincrement())
  posts Post[]
}

model Post {
  id       Int  @id @default(autoincrement())
  author   User @relation(fields: [authorId], references: [id])
  authorId Int
}

// 多对多（隐式）
model Post {
  id   Int   @id @default(autoincrement())
  tags Tag[]
}

model Tag {
  id    Int   @id @default(autoincrement())
  posts Post[]
}

// 多对多（显式）
model Post {
  id         Int         @id @default(autoincrement())
  categories Category[]  @relation("PostToCategory")
}

model Category {
  id    Int   @id @default(autoincrement())
  posts Post[] @relation("PostToCategory")
}

// 自关联
model Comment {
  id        Int       @id @default(autoincrement())
  content   String
  parent    Comment?  @relation("CommentReplies", fields: [parentId], references: [id])
  parentId  Int?
  replies   Comment[] @relation("CommentReplies")
}
```

### 索引与约束

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String
  name      String
  age       Int
  createdAt DateTime @default(now())

  // 唯一索引
  @@unique([email])

  // 复合唯一索引
  @@unique([name, age])

  // 普通索引
  @@index([email])

  // 复合索引
  @@index([createdAt, status])

  // 全文索引 (MySQL)
  @@fulltext([title, content])

  // 映射到现有表
  @@map("users")

  // 字段映射
  email String @map("email_address")

  // 默认值
  status String @default("active")

  // 自增序列
  sortOrder Int @default(autoincrement())
}
```

## 数据库迁移

### 创建迁移

```bash
# 创建新迁移
npx prisma migrate dev --name add_user_profile

# 创建迁移但不应用（生产环境）
npx prisma migrate dev --create-only

# 应用待处理的迁移
npx prisma migrate deploy

# 查看迁移状态
npx prisma migrate status

# 重置数据库
npx prisma migrate reset

# 解决迁移冲突
npx prisma migrate resolve
```

### 迁移最佳实践

1. **开发环境**：使用 `migrate dev` 自动创建和应用迁移
2. **生产环境**：使用 `migrate deploy` 仅应用迁移
3. **迁移命名**：使用描述性名称，如 `add_user_email_index`
4. **审查 SQL**：迁移前检查生成的 SQL

```bash
# 查看迁移将执行的 SQL
npx prisma migrate dev --create-only
cat prisma/migrations/*/migration.sql
```

## Prisma Client 使用

### 初始化 Client

```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development'
    ? ['query', 'error', 'warn']
    : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

### CRUD 操作

```typescript
// 创建
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    name: '张三',
    posts: {
      create: [
        { title: '第一篇', content: '内容' },
        { title: '第二篇', content: '内容' },
      ],
    },
  },
  include: { posts: true },
});

// 查询
const user = await prisma.user.findUnique({
  where: { id: 1 },
  include: { posts: true },
});

// 查询多个
const users = await prisma.user.findMany({
  where: {
    age: { gte: 18 },
  },
  orderBy: { createdAt: 'desc' },
  take: 10,
  skip: 0,
});

// 更新
const user = await prisma.user.update({
  where: { id: 1 },
  data: {
    name: '新名字',
    posts: {
      update: {
        where: { id: 1 },
        data: { published: true },
      },
    },
  },
});

// 删除
const user = await prisma.user.delete({
  where: { id: 1 },
});

// 批量操作
await prisma.user.updateMany({
  where: { age: { lt: 18 } },
  data: { status: 'minor' },
});

await prisma.user.deleteMany({
  where: { status: 'inactive' },
});
```

### 查询条件

```typescript
// 等于
await prisma.user.findMany({
  where: { age: 25 },
});

// 不等于
await prisma.user.findMany({
  where: { age: { not: 25 } },
});

// 比较
await prisma.user.findMany({
  where: {
    age: {
      gt: 18,   // 大于
      gte: 18,  // 大于等于
      lt: 65,   // 小于
      lte: 65,  // 小于等于
    },
  },
});

// 包含
await prisma.user.findMany({
  where: {
    email: { contains: '@example.com' },
    name: { startsWith: '张' },
    bio: { endsWith: '工程师' },
  },
});

// 枚举
await prisma.user.findMany({
  where: {
    status: { in: ['active', 'pending'] },
  },
});

// 组合条件
await prisma.user.findMany({
  where: {
    AND: [
      { age: { gte: 18 } },
      { status: 'active' },
    ],
    OR: [
      { role: 'admin' },
      { role: 'moderator' },
    ],
  },
});
```

### 关系查询

```typescript
// 包含关系
const users = await prisma.user.findMany({
  include: {
    posts: true,
    profile: true,
  },
});

// 过滤关系
const users = await prisma.user.findMany({
  include: {
    posts: {
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    },
  },
});

// 嵌套查询
const users = await prisma.user.findMany({
  where: {
    posts: {
      some: {
        published: true,
      },
    },
  },
});

// 关系计数
const users = await prisma.user.findMany({
  include: {
    _count: {
      select: { posts: true },
    },
  },
});
```

### 事务

```typescript
// 顺序事务
const [user, post] = await prisma.$transaction([
  prisma.user.create({ data: { email: 'user@example.com' } }),
  prisma.post.create({ data: { title: 'New Post', authorId: 1 } }),
]);

// 交互式事务
await prisma.$transaction(async (tx) => {
  const user = await tx.user.findUnique({ where: { id: 1 } });

  if (!user) {
    throw new Error('用户不存在');
  }

  await tx.account.update({
    where: { userId: 1 },
    data: { balance: { decrement: 100 } },
  });

  await tx.transaction.create({
    data: { amount: 100, type: 'withdrawal' },
  });
});
```

### 原生查询

```typescript
// 原生 SQL
const users = await prisma.$queryRaw<User[]>`
  SELECT * FROM users
  WHERE age >= ${18}
  AND status = ${'active'}
`;

// 原生 SQL（不返回结果）
await prisma.$executeRaw`
  UPDATE users
  SET status = 'inactive'
  WHERE last_login < ${new Date('2023-01-01')}
`;

// 使用模板字符串（防止 SQL 注入）
const email = 'user@example.com';
const user = await prisma.$queryRaw`SELECT * FROM users WHERE email = ${email}`;
```

## 类型生成

```bash
# 生成 Prisma 类型
npx prisma generate
```

```typescript
// 使用生成的类型
import { Prisma, User, Post } from '@prisma/client';

// 类型化的查询
function createUser(data: Prisma.UserCreateInput): Promise<User> {
  return prisma.user.create({ data });
}

// 部分类型
function updateUser(id: number, data: Prisma.UserUpdateInput): Promise<User> {
  return prisma.user.update({ where: { id }, data });
}

// 选择类型
type UserWithPosts = Prisma.UserGetPayload<{
  include: { posts: true };
}>;
```

## 种子数据

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 清理现有数据
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  // 创建种子数据
  const user1 = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice',
      posts: {
        create: [
          { title: 'Hello World', content: 'My first post', published: true },
          { title: 'Draft', content: 'Still working...', published: false },
        ],
      },
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      name: 'Bob',
      posts: {
        create: [{ title: 'Bob Post', content: 'Content', published: true }],
      },
    },
  });

  console.log({ user1, user2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

```json
// package.json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

## 最佳实践

### 1. 连接管理

```typescript
// 单例模式
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// 优雅关闭
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});
```

### 2. 错误处理

```typescript
import { Prisma } from '@prisma/client';

try {
  await prisma.user.create({ data });
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new Error('邮箱已存在');
    }
    if (error.code === 'P2025') {
      throw new Error('记录不存在');
    }
  }
  throw error;
}
```

### 3. 性能优化

```typescript
// 避免 N+1 查询
// ❌ 不好
const users = await prisma.user.findMany();
for (const user of users) {
  user.posts = await prisma.post.findMany({ where: { authorId: user.id } });
}

// ✅ 好
const users = await prisma.user.findMany({
  include: { posts: true },
});

// 只选择需要的字段
const users = await prisma.user.findMany({
  select: { id: true, email: true, name: true },
});

// 使用分页
const users = await prisma.user.findMany({
  skip: (page - 1) * pageSize,
  take: pageSize,
});
```

### 4. 日志配置

```typescript
const prisma = new PrismaClient({
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'stdout' },
    { level: 'warn', emit: 'stdout' },
  ],
});

prisma.$on('query', (e) => {
  console.log(`Query: ${e.query} Params: [${e.params}] Duration: ${e.duration}ms`);
});
```

### 5. 测试配置

```typescript
// 使用测试数据库
// .env.test
DATABASE_URL="postgresql://user:password@localhost:5432/mydb_test"

// 测试前重置数据库
import { execSync } from 'child_process';

beforeAll(() => {
  execSync('npx prisma migrate reset --force');
});

afterAll(async () => {
  await prisma.$disconnect();
});
```
