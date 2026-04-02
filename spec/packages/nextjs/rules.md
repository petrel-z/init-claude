# Next.js 开发规范

> 本规范适用于 Next.js 14+ 全栈项目

## 基础规则

### 版本选择

- 使用 Next.js 14+ (App Router)
- 使用 React Server Components (RSC)
- 使用 TypeScript
- 使用 Turbopack 开发服务器

### 项目结构

```
app/
├── layout.tsx          # 根布局
├── page.tsx            # 首页
├── globals.css         # 全局样式
├── (auth)/             # 路由组
│   ├── login/
│   │   └── page.tsx
│   └── register/
│       └── page.tsx
├── dashboard/
│   ├── layout.tsx      # 仪表板布局
│   └── page.tsx
├── api/                # API 路由
│   ├── users/
│   │   └── route.ts
│   └── posts/
│       └── [id]/
│           └── route.ts
└── lib/
    ├── db.ts           # 数据库连接
    └── auth.ts         # 认证工具
components/
├── ui/                 # UI 组件
└── shared/             # 共享组件
lib/
├── utils/              # 工具函数
└── types/              # 类型定义
```

## 路由规范

### 页面路由

```tsx
// app/users/page.tsx
export default async function UsersPage({
  searchParams,
}: {
  searchParams: { page?: string; search?: string }
}) {
  const page = Number(searchParams.page) || 1
  const search = searchParams.search || ''

  const users = await db.user.findMany({
    where: { name: { contains: search } },
    skip: (page - 1) * 10,
    take: 10,
  })

  return (
    <div>
      <h1>用户列表</h1>
      <ul>
        {users.map(user => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  )
}
```

### 动态路由

```tsx
// app/users/[id]/page.tsx
interface PageProps {
  params: { id: string }
}

export default async function UserPage({ params }: PageProps) {
  const user = await db.user.findUnique({
    where: { id: params.id },
  })

  if (!user) {
    notFound()
  }

  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  )
}

// 生成静态参数
export async function generateStaticParams() {
  const users = await db.user.findMany()
  return users.map(user => ({ id: user.id }))
}
```

### 路由拦截器

```tsx
// app/(auth)/layout.tsx
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (session) {
    redirect('/dashboard')
  }

  return <div>{children}</div>
}
```

## 数据获取

### Server Component 数据获取

```tsx
// app/products/page.tsx
export default async function ProductsPage() {
  // 自动缓存，自动 dedupe
  const products = await fetch('https://api.example.com/products', {
    cache: 'force-cache', // 默认
    // cache: 'no-store', // 不缓存
    // next: { revalidate: 3600 }, // ISR: 1 小时
  }).then(res => res.json())

  return <ProductList products={products} />
}
```

### 并行数据获取

```tsx
export default async function Page({ params }: PageProps) {
  // 推荐：并行获取
  const [user, posts, comments] = await Promise.all([
    db.user.findUnique({ where: { id: params.id } }),
    db.post.findMany({ where: { userId: params.id } }),
    db.comment.findMany({ where: { userId: params.id } }),
  ])

  return <Dashboard user={user} posts={posts} comments={comments} />
}
```

### 使用 React Query (客户端)

```tsx
'use client'

import { useQuery } from '@tanstack/react-query'

function UserProfile({ userId }: { userId: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetch(`/api/users/${userId}`).then(res => res.json()),
  })

  if (isLoading) return <Skeleton />
  if (error) return <ErrorMessage error={error} />

  return <div>{data.name}</div>
}
```

## Server Actions

```tsx
// app/users/actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createUser(formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string

  // 验证
  if (!name || !email) {
    return { error: '姓名和邮箱不能为空' }
  }

  // 创建用户
  const user = await db.user.create({
    data: { name, email },
  })

  // 重新验证
  revalidatePath('/users')

  // 重定向
  redirect(`/users/${user.id}`)
}

export async function deleteUser(id: string) {
  await db.user.delete({ where: { id } })
  revalidatePath('/users')
}
```

### 在表单中使用

```tsx
import { createUser } from './actions'

function CreateUserForm() {
  return (
    <form action={createUser}>
      <input name="name" placeholder="姓名" />
      <input name="email" type="email" placeholder="邮箱" />
      <button type="submit">创建</button>
    </form>
  )
}
```

## API 路由

```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const page = Number(searchParams.get('page')) || 1
  const limit = Number(searchParams.get('limit')) || 10

  const users = await db.user.findMany({
    skip: (page - 1) * limit,
    take: limit,
  })

  return NextResponse.json({ users })
}

export async function POST(request: NextRequest) {
  const body = await request.json()

  const user = await db.user.create({
    data: body,
  })

  return NextResponse.json(user, { status: 201 })
}
```

## 元数据 SEO

```tsx
// app/products/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '产品列表 | 我的商店',
  description: '浏览我们的产品',
  openGraph: {
    title: '产品列表',
    description: '浏览我们的产品',
    images: ['/og-products.png'],
  },
}

export default function ProductsPage() {
  return <div>...</div>
}
```

### 动态元数据

```tsx
// app/products/[id]/page.tsx
interface PageProps {
  params: { id: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await db.product.findUnique({
    where: { id: params.id },
  })

  return {
    title: `${product?.name} | 我的商店`,
    description: product?.description,
  }
}
```

## 中间件

```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // 认证检查
  const token = request.cookies.get('auth-token')

  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
}
```

## 性能优化

- 图片使用 `next/image`
- 字体使用 `next/font`
- 使用 `React.lazy` 懒加载组件
- 使用 `suspense` 流式渲染
- 启用压缩和缓存

```tsx
import Image from 'next/image'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

function Page() {
  return (
    <div className={inter.className}>
      <Image
        src="/hero.jpg"
        alt="Hero"
        width={1200}
        height={600}
        priority
      />
    </div>
  )
}
```
