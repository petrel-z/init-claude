# Tailwind CSS 开发规范

> 本规范适用于使用 Tailwind CSS 的项目

## 基础规则

### 安装配置

```bash
# 安装
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

```js
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
  ],
}
```

## 命名规范

### 类名顺序

按照以下顺序组织类名：

1. **布局定位**: `relative`, `absolute`, `fixed`, `z-10`
2. **盒模型**: `display`, `flex`, `grid`, `padding`, `margin`, `width`, `height`
3. **排版**: `font-size`, `font-weight`, `text-align`, `line-height`, `color`
4. **视觉**: `background`, `border`, `shadow`, `opacity`
5. **交互**: `hover`, `focus`, `active`, `transition`, `cursor`
6. **动画**: `animate-spin`, `transition`

```jsx
// 推荐：按顺序组织
<button className="
  relative inline-flex items-center justify-center
  px-4 py-2
  font-medium text-sm text-white
  bg-blue-600 rounded-md shadow-sm
  hover:bg-blue-700 focus:outline-none focus:ring-2
  transition-colors duration-200
">
  点击我
</button>
```

## 响应式设计

### 断点系统

```jsx
// 移动优先（从小到大）
<div className="
  w-full           // 默认（移动）
  sm:w-1/2         // >= 640px
  md:w-1/3         // >= 768px
  lg:w-1/4         // >= 1024px
  xl:w-1/5         // >= 1280px
  2xl:w-1/6        // >= 1536px
">
  内容
</div>
```

### 常用响应式模式

```jsx
// 响应式网格
<div className="
  grid grid-cols-1
  sm:grid-cols-2
  lg:grid-cols-3
  xl:grid-cols-4
  gap-4
">
  {items.map(item => (
    <div key={item.id}>{item.name}</div>
  ))}
</div>

// 响应式隐藏/显示
<div className="
  block sm:hidden     // 只在移动端显示
  hidden lg:block     // 只在大屏幕显示
">
  条件内容
</div>
```

## 颜色系统

### 使用语义化颜色

```jsx
// 推荐：使用语义化颜色
<div className="
  bg-white dark:bg-gray-800
  text-gray-900 dark:text-gray-100
  border-gray-200 dark:border-gray-700
">
  内容
</div>

// 避免：硬编码颜色值
<div className="bg-[#3b82f6]">  // 除非必要
```

### 状态颜色

```jsx
// 成功/警告/错误
<div className="text-green-600">成功</div>
<div className="text-yellow-600">警告</div>
<div className="text-red-600">错误</div>
```

## 间距系统

### 统一间距

```jsx
// 使用 Tailwind 的间距标度
<div className="p-4">     // 1rem = 16px
<div className="p-6">     // 1.5rem = 24px
<div className="p-8">     // 2rem = 32px

// 统一间距变量
const spacing = {
  section: 'py-16 md:py-24',
  container: 'px-4 sm:px-6 lg:px-8',
  card: 'p-6',
}
```

## 组件模式

### 基础组件

```jsx
// Button 组件
function Button({ variant = 'primary', size = 'md', children, ...props }) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md transition-colors'

  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  }

  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]}`} {...props}>
      {children}
    </button>
  )
}
```

### Card 组件

```jsx
function Card({ title, children, footer }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {title && (
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
      )}
      <div className="px-6 py-4">
        {children}
      </div>
      {footer && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          {footer}
        </div>
      )}
    </div>
  )
}
```

## 暗黑模式

### 配置

```js
// tailwind.config.js
module.exports = {
  darkMode: 'class',  // 使用 class 策略
  // ...
}
```

### 使用

```jsx
// 切换按钮
function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(false)

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
    >
      {darkMode ? (
        <SunIcon className="w-5 h-5" />
      ) : (
        <MoonIcon className="w-5 h-5" />
      )}
    </button>
  )
}

// 暗黑模式样式
<div className="
  bg-white dark:bg-gray-800
  text-gray-900 dark:text-gray-100
">
  内容
</div>
```

## 工具插件

### 推荐插件

```bash
# 官方插件
npm install -D @tailwindcss/forms
npm install -D @tailwindcss/typography
npm install -D @tailwindcss/aspect-ratio
npm install -D @tailwindcss/line-clamp

# 工具
npm install -D prettier-plugin-tailwindcss  # 自动排序类名
npm install -D tailwindcss-animate          # 动画工具
npm install -D tailwindcss-scrollbar        # 滚动条美化
```

### prettier-plugin-tailwindcss 配置

```js
// .prettierrc
{
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindFunctions": ["clsx", "classNames", "cn"]
}
```

## 性能优化

- 生产构建自动 PurgeCSS 移除未使用的样式
- 避免使用任意值（如 `w-[123px]`），优先使用预设值
- 使用 `@apply` 提取重复样式（谨慎使用）

```css
/* 推荐：在必要时使用 @apply */
.btn {
  @apply px-4 py-2 rounded-md font-medium transition-colors;
}

.btn-primary {
  @apply bg-blue-600 text-white hover:bg-blue-700;
}
```

## 最佳实践

1. **保持简洁**：避免过度嵌套
2. **组件化**：重复样式提取为组件
3. **一致性**：统一间距、颜色、字体
4. **可访问性**：确保颜色对比度
5. **移动优先**：响应式设计从移动开始
