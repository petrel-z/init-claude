# Svelte 开发规范

> Svelte 是一个编译时前端框架，强调简洁和高性能

## 组件规范

### 单文件组件结构

```svelte
<script>
  // 逻辑部分
  let count = 0;
</script>

<main>
  <!-- 标记部分 -->
  <button on:click={() => count++}>
    点击了 {count} 次
  </button>
</main>

<style>
  /* 样式部分 - 默认作用域 */
  main {
    text-align: center;
  }
</style>
```

### 脚本规范

```svelte
<!-- 推荐：使用 context 模块 -->
<script context="module">
  // 页面级数据预加载
  export async function load({ page }) {
    const res = await fetch(`/api/data/${page.params.id}`);
    return { data: await res.json() };
  }
</script>

<script>
  // 组件实例逻辑
  export let title = '默认标题';

  // 响应式声明
  $: doubled = count * 2;
  $: console.log(`count 变化了：${count}`);
</script>
```

### Props 定义

```svelte
<script>
  // 使用 export 定义 props
  export let name = '访客';
  export let items = [];

  // Props 验证
  import { createEventDispatcher } from 'svelte';
  const dispatch = createEventDispatcher();

  function notify() {
    dispatch('message', { text: 'Hello!' });
  }
</script>
```

## 响应式编程

### 响应式声明

```svelte
<script>
  let count = 0;

  // $: 自动追踪依赖
  $: doubled = count * 2;
  $: tripled = count * 3;

  // 响应式语句块
  $: {
    console.log(`count = ${count}`);
    if (count > 10) {
      alert('超过 10 了！');
    }
  }

  // 响应式函数调用
  $: updateUI(count);
</script>
```

### 响应式更新

```svelte
<script>
  let user = { name: '张三', age: 25 };

  function birthday() {
    // 推荐：重新赋值整个对象
    user = { ...user, age: user.age + 1 };

    // 或对于数组
    let items = [1, 2, 3];
    items = [...items, 4]; // 添加
    items = items.filter(n => n !== 2); // 删除
  }
</script>
```

## 状态管理

### 使用 Store

```javascript
// stores/user.js
import { writable, readable, derived } from 'svelte/store';

// 可写 store
export const user = writable(null);

// 只读 store
export const version = readable('1.0.0');

// 派生 store
export const isLoggedIn = derived(user, $user => !!$user);

// 使用
<script>
  import { user, isLoggedIn } from './stores/user';

  // 订阅
  $: if ($isLoggedIn) {
    console.log('用户已登录:', $user);
  }
</script>
```

### 自定义 Store

```javascript
// stores/localStorage.js
import { writable } from 'svelte/store';

function createLocalStorageStore(key, initialValue) {
  const stored = localStorage.getItem(key);
  const start = stored ? JSON.parse(stored) : initialValue;

  const { subscribe, set, update } = writable(start);

  return {
    subscribe,
    set: value => {
      localStorage.setItem(key, JSON.stringify(value));
      set(value);
    },
    update: fn => {
      return update(value => {
        const newValue = fn(value);
        localStorage.setItem(key, JSON.stringify(newValue));
        return newValue;
      });
    }
  };
}

export const theme = createLocalStorageStore('theme', 'light');
```

## 生命周期

```svelte
<script>
  import { onMount, onDestroy, beforeUpdate, afterUpdate, tick } from 'svelte';

  let data;

  onMount(async () => {
    // 组件挂载后执行
    const res = await fetch('/api/data');
    data = await res.json();

    // 返回清理函数
    return () => console.log('组件卸载');
  });

  beforeUpdate(() => {
    // 更新前执行
  });

  afterUpdate(() => {
    // 更新后执行
  });

  async function handleClick() {
    // 等待 DOM 更新
    await tick();
  }
</script>
```

## 动画与过渡

```svelte
<script>
  import { fade, fly, slide, scale } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { quintOut } from 'svelte/easing';

  let visible = false;
  let items = [1, 2, 3];
</script>

{#if visible}
  <div transition:fade={{ duration: 300 }}>淡入淡出</div>
  <div in:fly={{ y: 100, duration: 500 }}>飞入</div>
  <div in:slide={{ duration: 300 }}>滑入</div>
  <div in:scale={{ duration: 300 }}>缩放</div>
{/if}

{#each items as item (item)}
  <div animate:flip={{ duration: 300, easing: quintOut }}>
    {item}
  </div>
{/each}
```

## 动作 (Actions)

```svelte
<script>
  // 自定义动作
  function autofocus(node) {
    node.focus();
    return {
      update() {},
      destroy() {
        // 清理
      }
    };
  }

  // 带参数的动作
  function tooltip(node, text) {
    node.setAttribute('title', text);
    return {
      update(newText) {
        node.setAttribute('title', newText);
      }
    };
  }
</script>

<input use:autofocus />
<button use:tooltip="点击提交">提交</button>
```

## 插槽 (Slots)

```svelte
<!-- Card.svelte -->
<div class="card">
  <slot name="header">默认头部</slot>
  <slot>默认内容</slot>
  <slot name="footer">默认底部</slot>
</div>

<!-- 使用 -->
<Card>
  <span slot="header">标题</span>
  <p>内容</p>
  <span slot="footer">底部信息</span>
</Card>
```

## TypeScript 支持

```svelte
<script lang="ts">
  // 类型定义
  interface User {
    id: number;
    name: string;
    email: string;
  }

  // Props 类型
  export let user: User;
  export let count: number = 0;

  // 事件类型
  import type { Snippet } from 'svelte';
  export let renderHeader: Snippet<[User]>;

  // 泛型组件
  interface Props<T> {
    items: T[];
    renderItem: Snippet<[T]>;
  }

  let { items, renderItem }: Props<User> = $props();
</script>
```

## 性能优化

### 延迟加载

```svelte
<script>
  import { onMount } from 'svelte';

  let HeavyComponent;

  onMount(async () => {
    HeavyComponent = (await import('./HeavyComponent.svelte')).default;
  });
</script>

{#if HeavyComponent}
  <svelte:component this={HeavyComponent} />
{/if}
```

### 记忆化计算

```svelte
<script>
  import { derived } from 'svelte/store';

  let items = $state([]);

  // 使用 derived 避免重复计算
  const filteredItems = derived(items, $items =>
    $items.filter(item => item.active).sort((a, b) => a.name.localeCompare(b.name))
  );
</script>
```

## 测试规范

### 使用 Vitest 和 Testing Library

```javascript
// Card.test.js
import { render, screen } from '@testing-library/svelte';
import Card from './Card.svelte';

describe('Card', () => {
  it('显示标题', () => {
    render(Card, { props: { title: '测试标题' } });
    expect(screen.getByText('测试标题')).toBeInTheDocument();
  });

  it('触发点击事件', async () => {
    const handleClick = vi.fn();
    render(Card, { props: { onClick: handleClick } });

    await fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });
});
```

## 项目结构

```
src/
├── components/       # 可复用组件
│   ├── Button.svelte
│   ├── Card.svelte
│   └── Modal.svelte
├── layouts/         # 布局组件
│   ├── MainLayout.svelte
│   └── AuthLayout.svelte
├── pages/           # 页面组件
│   ├── Home.svelte
│   └── About.svelte
├── stores/          # 状态管理
│   ├── user.js
│   └── theme.js
├── lib/             # 工具函数
│   ├── api.js
│   └── utils.js
├── styles/          # 全局样式
│   └── global.css
└── app.html         # HTML 模板
```

## 最佳实践

### 组件设计原则

1. **单一职责** - 每个组件只做一件事
2. **小接口** - Props 数量控制在 5 个以内
3. **可组合性** - 使用 slot 提供扩展点
4. **无副作用** - 避免在模块顶层执行副作用代码

### 代码组织

```svelte
<!-- 1. 导入 -->
<script>
  import { onMount } from 'svelte';
  import Button from './Button.svelte';

  // 2. Props
  export let title = '';
  export let items = [];

  // 3. 事件分发器
  const dispatch = createEventDispatcher();

  // 4. 响应式变量
  let count = 0;
  $: doubled = count * 2;

  // 5. 函数
  function handleClick() {
    dispatch('click', { count });
  }

  // 6. 生命周期
  onMount(() => {
    console.log('组件已挂载');
  });
</script>

<!-- 4. 标记 -->
<div>{title}</div>

<!-- 5. 样式 -->
<style>
  div {
    color: blue;
  }
</style>
```
