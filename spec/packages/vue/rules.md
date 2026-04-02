# Vue.js 开发规范

> 本规范适用于 Vue 3 前端项目

## 基础规则

### 版本选择

- 使用 Vue 3 + Composition API
- 使用 `<script setup>` 语法糖
- 使用 TypeScript
- 使用 Vite 作为构建工具

### 项目结构

```
src/
├── main.ts             # 应用入口
├── App.vue             # 根组件
├── components/         # 通用组件
│   ├── base/           # 基础组件
│   └── business/       # 业务组件
├── views/              # 页面组件
├── composables/        # 组合式函数
├── stores/             # 状态管理 (Pinia)
├── router/             # 路由配置
├── api/                # API 请求
├── types/              # 类型定义
├── utils/              # 工具函数
└── assets/             # 静态资源
```

## 组件规范

### 文件命名

- 组件文件使用 `PascalCase`：`UserProfile.vue`
- 多单词组件名：`TodoItem.vue`
- 基础组件加 `base-` 前缀：`BaseButton.vue`

### Script Setup

```vue
<script setup lang="ts">
// 推荐：使用 script setup
import { ref, computed, watch } from 'vue'
import type { User } from '@/types'

// Props
interface Props {
  userId: string
  showAvatar?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showAvatar: true
})

// Emits
interface Emits {
  (e: 'update:user', user: User): void
  (e: 'delete', id: string): void
}

const emit = defineEmits<Emits>()

// 响应式数据
const loading = ref(false)
const user = ref<User | null>(null)

// 计算属性
const userName = computed(() => user.value?.name ?? '未命名')

// 方法
async function fetchUser() {
  loading.value = true
  try {
    user.value = await api.getUser(props.userId)
  } finally {
    loading.value = false
  }
}

// 监听
watch(
  () => props.userId,
  (newId) => {
    fetchUser()
  },
  { immediate: true }
)
</script>
```

## 模板规范

### 基本规则

- 使用 kebab-case 命名组件：`<user-profile>`
- 使用 `:` 简写 `v-bind`，使用 `@` 简写 `v-on`
- 必须使用 `key` 属性遍历列表
- 禁止使用 `v-if` 和 `v-for` 在同一元素

```vue
<template>
  <!-- 推荐：使用简写 -->
  <user-profile
    :user="user"
    :show-avatar="true"
    @update:user="handleUpdate"
    @delete="handleDelete"
  />

  <!-- 推荐：列表必须使用 key -->
  <ul>
    <li v-for="item in items" :key="item.id">
      {{ item.name }}
    </li>
  </ul>

  <!-- 避免：v-if 和 v-for 一起使用 -->
  <li v-for="item in items" v-if="item.active" :key="item.id">
    <!-- 推荐：使用计算属性过滤 -->
  </li>
</template>
```

### 条件渲染

```vue
<template>
  <!-- 推荐：使用 template 包裹 -->
  <template v-if="isLoading">
    <skeleton />
  </template>
  <template v-else-if="error">
    <error-message :error="error" />
  </template>
  <template v-else>
    <content :data="data" />
  </template>

  <!-- 推荐：三元表达式用于简单条件 -->
  <span :class="isActive ? 'active' : 'inactive'">
  {{ isValid ? '有效' : '无效' }}
  </span>
</template>
```

## 状态管理

### 使用 Pinia

```typescript
// stores/user.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'

export const useUserStore = defineStore('user', () => {
  // State
  const user = ref<User | null>(null)
  const loading = ref(false)

  // Getters
  const isLoggedIn = computed(() => !!user.value)
  const userName = computed(() => user.value?.name ?? '访客')

  // Actions
  async function login(email: string, password: string) {
    loading.value = true
    try {
      const response = await api.login(email, password)
      user.value = response.user
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
  }

  return {
    user,
    loading,
    isLoggedIn,
    userName,
    login,
    logout,
  }
})
```

### 使用 Composables

```typescript
// composables/useFetch.ts
export function useFetch<T>(url: string) {
  const data = ref<T | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function execute(options?: RequestInit) {
    loading.value = true
    error.value = null
    try {
      const response = await fetch(url, options)
      data.value = await response.json()
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  return {
    data,
    loading,
    error,
    execute,
  }
}

// 使用
const { data: users, loading, execute } = useFetch<User[]>('/api/users')
onMounted(execute)
```

## 样式规范

### 使用 Scoped CSS

```vue
<style scoped lang="scss">
.container {
  padding: 1rem;

  .title {
    font-size: 1.5rem;
    color: var(--text-primary);
  }
}

// 深度选择器
:deep(.child-component) {
  margin: 0;
}
</style>
```

### 使用 Tailwind CSS

```vue
<template>
  <div class="p-4 bg-white rounded-lg shadow">
    <h2 class="text-xl font-semibold text-gray-800">
      {{ title }}
    </h2>
  </div>
</template>
```

## API 请求规范

```typescript
// api/user.ts
import type { User, ApiResponse } from '@/types'

const api = {
  async getUser(id: string): Promise<ApiResponse<User>> {
    return fetch(`/api/users/${id}`).then(res => res.json())
  },

  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    return fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json())
  },
}
```

## 性能优化

- 大列表使用虚拟滚动
- 图片使用懒加载
- 路由组件使用懒加载
- 使用 `ShallowRef` 优化大型对象
- 使用 `v-memo` 缓存模板

```typescript
// 路由懒加载
const routes = [
  {
    path: '/about',
    component: () => import('@/views/About.vue'),
  },
]

// ShallowRef 优化
const largeData = shallowRef<LargeObject>(initialData)
```
