## React 开发规范

### 组件规范

- 所有组件使用函数式组件 + Hooks
- 禁止使用 class 组件
- 组件文件命名：`PascalCase.tsx`（如 `UserProfile.tsx`）

### Hooks 规范

- 自定义 Hooks 必须以 `use` 开头
- Hooks 必须在组件顶层调用，禁止在循环/条件中调用
- 复杂逻辑优先提取为自定义 Hooks

### 状态管理

- 优先使用 React Context + useReducer
- 复杂状态使用 Zustand
- 禁止滥用 useState

### 样式规范

- 使用 Tailwind CSS
- 禁止使用内联样式（`style={{}}`）
- 响应式断点：`sm:`, `md:`, `lg:`, `xl:`

### 性能优化

- 列表必须使用 key
- 大列表使用虚拟滚动
- 计算密集型操作使用 useMemo
