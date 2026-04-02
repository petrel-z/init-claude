# React 开发规范

> 本规范适用于 React 前端项目

## 组件规范

### 基础规则

- 所有组件使用函数式组件 + Hooks
- 禁止使用 class 组件（除非维护遗留代码）
- 组件文件命名：`PascalCase.tsx`（如 `UserProfile.tsx`）
- 每个组件文件只导出一个主组件

### 组件示例

```tsx
// 推荐：函数式组件
interface UserCardProps {
  user: User;
  onEdit?: (user: User) => void;
}

export function UserCard({ user, onEdit }: UserCardProps) {
  return (
    <div className="user-card">
      <h2>{user.name}</h2>
      {onEdit && <button onClick={() => onEdit(user)}>编辑</button>}
    </div>
  );
}
```

## Hooks 规范

### 使用规则

- 自定义 Hooks 必须以 `use` 开头
- Hooks 必须在组件顶层调用，禁止在循环/条件中调用
- 复杂逻辑优先提取为自定义 Hooks
- useEffect 必须正确处理依赖数组

### 自定义 Hook 示例

```tsx
// 推荐：自定义 Hook
function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback((value: T) => {
    setStoredValue(value);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  }, [key]);

  return [storedValue, setValue] as const;
}

// 使用
function UserProfile() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  // ...
}
```

### useEffect 规范

```tsx
// 推荐：明确依赖
useEffect(() => {
  const subscription = api.subscribe(userId);
  return () => subscription.unsubscribe();
}, [userId]);

// 避免：缺少依赖
useEffect(() => {
  fetchData();  // fetchData 可能在 effect 内变化
}, []);

// 推荐：使用 useCallback 包装依赖
const fetchData = useCallback(async () => {
  const data = await api.fetch(userId);
  setData(data);
}, [userId]);

useEffect(() => {
  fetchData();
}, [fetchData]);
```

## 状态管理

### 优先级

1. 本地状态 → `useState` / `useReducer`
2. 组件间共享 → React Context + useReducer
3. 复杂全局状态 → Zustand / Jotai
4. 服务端状态 → React Query / SWR

### 状态示例

```tsx
// 推荐：使用 useReducer 管理复杂状态
interface State {
  users: User[];
  loading: boolean;
  error: string | null;
}

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: User[] }
  | { type: 'FETCH_ERROR'; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, users: action.payload };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

// 推荐：Zustand 全局状态
const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      users: [],
      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
    }),
    { name: 'user-storage' }
  )
);
```

## 样式规范

### 使用 Tailwind CSS

- 优先使用 Tailwind CSS
- 禁止使用内联样式（`style={{}}`）
- 响应式断点：`sm:`, `md:`, `lg:`, `xl:`, `2xl:`
- 使用 `clsx` 或 `classnames` 处理条件类名

```tsx
// 推荐：使用 clsx
import clsx from 'clsx';

function Button({ variant = 'primary', children }) {
  return (
    <button
      className={clsx(
        'px-4 py-2 rounded font-medium',
        variant === 'primary' && 'bg-blue-500 text-white',
        variant === 'secondary' && 'bg-gray-200 text-gray-800'
      )}
    >
      {children}
    </button>
  );
}
```

## 性能优化

### 核心规则

- 列表必须使用唯一 key，禁止使用 index
- 大列表使用虚拟滚动（react-window）
- 计算密集型操作使用 useMemo
- 回调函数使用 useCallback 包装

```tsx
// 推荐：使用 useMemo
const filteredUsers = useMemo(() => {
  return users.filter(user => user.name.includes(searchTerm));
}, [users, searchTerm]);

// 推荐：使用虚拟滚动
import { FixedSizeList } from 'react-window';

function VirtualList({ items }) {
  return (
    <FixedSizeList
      height={600}
      itemCount={items.length}
      itemSize={50}
    >
      {({ index, style }) => (
        <div style={style}>{items[index]}</div>
      )}
    </FixedSizeList>
  );
}
```

## 类型定义

### Props 类型

```tsx
// 推荐：使用 interface 定义 Props
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  children,
  onClick,
}: ButtonProps) {
  // ...
}
```

## 文件组织

```
src/
├── components/         # 通用组件
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.test.tsx
│   │   └── index.ts
│   └── Card/
├── features/           # 功能模块
│   ├── auth/
│   ├── user/
│   └── dashboard/
├── hooks/              # 自定义 Hooks
├── contexts/           # React Context
├── lib/                # 第三方库配置
├── types/              # 全局类型定义
└── utils/              # 工具函数
```
