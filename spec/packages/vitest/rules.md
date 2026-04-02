# Vitest 测试规范

> Vitest 是一个强大的 Vite 原生测试框架，提供极速的测试体验

## 安装与配置

### 安装

```bash
# 安装 Vitest 和相关依赖
npm install -D vitest @vitest/ui

# 如果使用 TypeScript
npm install -D @types/node
```

### vitest.config.ts

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // 全局超时
    timeout: 10000,

    // 包含的文件
    include: ['**/*.{test,spec}.?(c|m)[jt]s?(x)'],

    // 排除的文件
    exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**'],

    // 环境
    environment: 'jsdom',

    // 全局测试 API
    globals: true,

    // 自动清理 mock
    clearMocks: true,

    // 覆盖率配置
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/tests/'],
    },

    // 测试转换
    transformMode: {
      web: ['\\.[jt]sx?$'],
    },
  },
});
```

### 分环境配置

```typescript
// vitest.config.ts
import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/tests/setup.ts'],
    },
  }),
);
```

## 基础测试

### 测试套件

```typescript
import { describe, it, expect } from 'vitest';

describe('数学运算', () => {
  it('应该正确相加', () => {
    expect(1 + 2).toBe(3);
  });

  it('应该处理负数', () => {
    expect(-1 + 1).toBe(0);
  });
});
```

### 测试命名规范

```typescript
describe('UserService', () => {
  describe('createUser', () => {
    it('应该用有效数据创建用户', async () => {});
    it('应该用空邮箱抛出错误', async () => {});
    it('应该用重复邮箱抛出错误', async () => {});
  });

  describe('deleteUser', () => {
    it('应该删除存在的用户', async () => {});
    it('应该为不存在的用户抛出 404', async () => {});
  });
});
```

## 断言

### 基础断言

```typescript
import { expect, test } from 'vitest';

test('基础断言', () => {
  // 相等
  expect(1).toBe(1);
  expect({ a: 1 }).toEqual({ a: 1 });

  // 布尔值
  expect(true).toBeTruthy();
  expect(false).toBeFalsy();
  expect(null).toBeNull();
  expect(undefined).toBeUndefined();

  // 字符串
  expect('hello').toContain('ell');
  expect('hello').toMatch(/ell/);
  expect('hello').toHaveLength(5);

  // 数字
  expect(5).toBeGreaterThan(3);
  expect(5).toBeGreaterThanOrEqual(5);
  expect(3).toBeLessThan(5);
  expect(5).toBeLessThanOrEqual(5);

  // 误差范围
  expect(0.1 + 0.2).toBeCloseTo(0.3);

  // 数组
  expect([1, 2, 3]).toContain(2);
  expect([1, 2, 3]).toHaveLength(3);
  expect([1, 2, 3]).toEqual(expect.arrayContaining([1, 2]));

  // 对象
  expect({ a: 1, b: 2 }).toHaveProperty('a');
  expect({ a: 1, b: 2 }).toHaveProperty('a', 1);
  expect({ a: 1 }).toMatchObject({ a: 1 });

  // 错误
  expect(() => throwFn()).toThrow();
  expect(() => throwFn()).toThrowError('错误消息');
  expect(() => throwFn()).toThrowError(TypeError);
});
```

### 异步断言

```typescript
test('异步函数', async () => {
  const result = await asyncFn();
  expect(result).toBe('expected');
});

test('Promise resolve', async () => {
  await expect(Promise.resolve('value')).resolves.toBe('value');
  await expect(Promise.resolve({ id: 1 })).resolves.toHaveProperty('id', 1);
});

test('Promise reject', async () => {
  await expect(Promise.reject(new Error('error'))).rejects.toThrow('error');
  await expect(Promise.reject(new Error('error'))).rejects.toThrowError(Error);
});
```

### 快照测试

```typescript
test('快照匹配', () => {
  const data = {
    id: 1,
    name: 'Test',
    createdAt: new Date('2024-01-01'),
  };

  // 基本快照
  expect(data).toMatchSnapshot();

  // 属性匹配器（忽略时间戳）
  expect(data).toMatchSnapshot({
    id: expect.any(Number),
    createdAt: expect.any(Date),
  });

  // 内联快照
  expect(formatData(data)).toMatchInlineSnapshot(`
    {
      "id": 1,
      "name": "Test",
    }
  `);
});
```

## Mock

### vi.mock

```typescript
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { fetchData } from './api';

// Mock 整个模块
vi.mock('./api', () => ({
  fetchData: vi.fn(() => Promise.resolve({ data: 'mocked' })),
}));

describe('组件测试', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('调用 API', async () => {
    const { fetchData } = await import('./api');
    await fetchData();

    expect(fetchData).toHaveBeenCalled();
    expect(fetchData).toHaveBeenCalledWith();
  });
});
```

### 部分 Mock

```typescript
import * as utils from './utils';

vi.mock('./utils', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    format: vi.fn((str) => str.toUpperCase()),
  };
});
```

### Mock 计时器

```typescript
vi.useFakeTimers();

test('定时器', () => {
  const callback = vi.fn();
  setInterval(callback, 1000);

  vi.advanceTimersByTime(3000);
  expect(callback).toHaveBeenCalledTimes(3);

  vi.runAllTimers();
  expect(callback).toHaveBeenCalledTimes(4);
});

test('设置系统时间', () => {
  const date = new Date('2024-01-01T00:00:00Z');
  vi.setSystemTime(date);

  expect(Date.now()).toBe(date.getTime());

  vi.useRealTimers();
});
```

### Spy

```typescript
import { vi, expect, test } from 'vitest';

const obj = {
  method: () => 'original',
};

test('spyOn', () => {
  const spy = vi.spyOn(obj, 'method');

  obj.method();

  expect(spy).toHaveBeenCalled();
  spy.mockRestore();
});

test('spy 返回值', () => {
  const spy = vi.spyOn(obj, 'method').mockReturnValue('mocked');

  expect(obj.method()).toBe('mocked');

  spy.mockRestore();
});
```

## 组件测试

### React Testing Library

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Button from './Button';

describe('Button 组件', () => {
  it('渲染按钮文本', () => {
    render(<Button>点击我</Button>);
    expect(screen.getByText('点击我')).toBeInTheDocument();
  });

  it('处理点击事件', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>点击</Button>);

    await fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('禁用状态', () => {
    render(<Button disabled>禁用</Button>);
    expect(screen.getByText('禁用')).toBeDisabled();
  });
});
```

### Vue Test Utils

```typescript
import { mount } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import Counter from './Counter.vue';

describe('Counter 组件', () => {
  it('初始计数为 0', () => {
    const wrapper = mount(Counter);
    expect(wrapper.text()).toContain('0');
  });

  it('点击增加计数', async () => {
    const wrapper = mount(Counter);
    await wrapper.find('button').trigger('click');
    expect(wrapper.text()).toContain('1');
  });

  it('发射事件', async () => {
    const wrapper = mount(Counter);
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('increment')).toHaveLength(1);
  });
});
```

## 测试工具

### before 和 after 钩子

```typescript
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from 'vitest';

describe('数据库测试', () => {
  let connection;

  beforeAll(async () => {
    // 在所有测试前执行一次
    connection = await createConnection();
  });

  afterAll(async () => {
    // 在所有测试后执行一次
    await connection.close();
  });

  beforeEach(async () => {
    // 每个测试前执行
    await clearDatabase();
  });

  afterEach(() => {
    // 每个测试后执行
    vi.clearAllMocks();
  });

  it('测试 1', () => {});
  it('测试 2', () => {});
});
```

### 测试并发

```typescript
import { describe, it, expect } from 'vitest';

describe('并行测试', () => {
  it.concurrent('并发测试 1', async () => {});
  it.concurrent('并发测试 2', async () => {});
  it.concurrent('并发测试 3', async () => {});
});

// 整个套件并发
describe.concurrent('并发套件', () => {
  it('测试 1', () => {});
  it('测试 2', () => {});
});
```

### 测试跳过

```typescript
// 跳过整个套件
describe.skip('跳过的套件', () => {});

// 跳过单个测试
it.skip('跳过的测试', () => {});

// 仅在特定条件下运行
it.runIf(process.env.RUN_SLOW)('慢测试', () => {});

// 仅运行此测试
it.only('只运行这个测试', () => {});
```

## 覆盖率配置

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8', // 或 'istanbul'
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: './coverage',

      // 覆盖率阈值
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },

      // 包含的文件
      include: ['src/**/*.ts'],

      // 排除的文件
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.{test,spec}.ts',
        'src/main.ts',
      ],
    },
  },
});
```

## npm scripts

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "vitest run tests/e2e"
  }
}
```

## 最佳实践

### 1. 测试文件组织

```
src/
├── components/
│   ├── Button.tsx
│   └── Button.test.tsx
├── utils/
│   ├── format.ts
│   └── format.test.ts
├── services/
│   ├── api.ts
│   └── api.test.ts
└── tests/
    ├── setup.ts
    ├── mocks/
    │   └── handlers.ts
    └── fixtures/
        └── user.ts
```

### 2. 测试数据工厂

```typescript
// tests/factories/user.ts
export function createUser(overrides = {}) {
  return {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    ...overrides,
  };
}

// 使用
const user = createUser({ name: 'Custom Name' });
```

### 3. 测试辅助函数

```typescript
// tests/utils/render.tsx
import { render as rtlRender } from '@testing-library/react';

export function render(ui, { providerProps = {}, ...options } = {}) {
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <Provider {...providerProps}>{children}</Provider>
    ),
    ...options,
  });
}
```

### 4. 测试异步代码

```typescript
// ❌ 避免
test('异步测试', () => {
  fetchData().then(data => {
    expect(data).toBe('value');
  });
});

// ✅ 推荐
test('异步测试', async () => {
  const data = await fetchData();
  expect(data).toBe('value');
});

// ✅ 或使用 waitFor
test('异步测试', async () => {
  render(<Component />);
  await waitFor(() => {
    expect(screen.getByText('Loaded')).toBeInTheDocument();
  });
});
```

### 5. 测试 Hooks

```typescript
import { renderHook, act } from '@testing-library/react';
import { useCounter } from './useCounter';

describe('useCounter', () => {
  it('初始值正确', () => {
    const { result } = renderHook(() => useCounter());
    expect(result.current.count).toBe(0);
  });

  it('正确增加', () => {
    const { result } = renderHook(() => useCounter({ initial: 5 }));

    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(6);
  });
});
```
