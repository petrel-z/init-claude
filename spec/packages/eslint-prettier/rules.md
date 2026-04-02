# ESLint + Prettier 代码规范

> ESLint 用于代码质量检查，Prettier 用于代码格式化，两者配合使用

## 安装与配置

### 安装

```bash
# 安装 ESLint
npm install -D eslint

# 初始化配置
npx eslint --init

# 安装 Prettier
npm install -D prettier

# 安装 ESLint Prettier 插件
npm install -D eslint-plugin-prettier eslint-config-prettier
```

### 基础配置

```json
// .eslintrc.json
{
  "env": {
    "browser": true,
    "es2022": true,
    "node": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module"
  },
  "plugins": ["@typescript-eslint", "prettier"],
  "rules": {
    "prettier/prettier": "error",
    "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }]
  }
}
```

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

```json
// .prettierignore
node_modules
dist
build
coverage
**/*.min.js
*.lock
```

```bash
# .eslintignore
node_modules/
dist/
build/
coverage/
*.min.js
*.lock
```

## npm scripts

```json
{
  "scripts": {
    "lint": "eslint src --ext .ts,.tsx,.js,.jsx",
    "lint:fix": "eslint src --ext .ts,.tsx,.js,.jsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,js,jsx,json,css,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,js,jsx,json,css,md}\"",
    "check": "npm run format:check && npm run lint"
  }
}
```

## ESLint 规则配置

### TypeScript 推荐配置

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:@typescript-eslint/recommended-requiring-type-checking"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "project": "./tsconfig.json"
  },
  "rules": {
    // 变量相关
    "@typescript-eslint/no-unused-vars": ["warn", {
      "argsIgnorePattern": "^_",
      "varsIgnorePattern": "^_"
    }],
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-non-null-assertion": "error",

    // 函数相关
    "@typescript-eslint/explicit-function-return-type": ["warn", {
      "allowExpressions": true,
      "allowTypedFunctionExpressions": true
    }],

    // 类相关
    "@typescript-eslint/no-empty-interface": "error",
    "@typescript-eslint/no-this-alias": "error"
  }
}
```

### React 配置

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended"
  ],
  "plugins": ["react", "react-hooks", "@typescript-eslint"],
  "settings": {
    "react": {
      "version": "detect"
    }
  },
  "rules": {
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "@typescript-eslint/explicit-module-boundary-types": "off"
  }
}
```

### Vue 配置

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:vue/vue3-recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended"
  ],
  "parser": "vue-eslint-parser",
  "parserOptions": {
    "parser": "@typescript-eslint/parser",
    "extraFileExtensions": [".vue"]
  },
  "rules": {
    "vue/multi-word-component-names": "off",
    "vue/no-v-html": "error",
    "vue/require-default-prop": "warn"
  }
}
```

### Node.js 配置

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:n/recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended"
  ],
  "plugins": ["n"],
  "env": {
    "node": true,
    "es2022": true
  },
  "rules": {
    "n/no-missing-import": "off",
    "n/no-unsupported-features/es-syntax": "off"
  }
}
```

## Prettier 配置详解

### 完整配置选项

```json
// .prettierrc
{
  // 行尾分号
  "semi": true,

  // 引号类型
  "singleQuote": true,

  // 缩进空格数
  "tabWidth": 2,

  // 使用空格缩进
  "useTabs": false,

  // 对象字面量空格
  "bracketSpacing": true,

  // 箭头函数参数括号
  "arrowParens": "always",

  // 行尾逗号
  "trailingComma": "es5",

  // 每行最大字符数
  "printWidth": 100,

  // 行尾换行符
  "endOfLine": "lf",

  // HTML 空格敏感性
  "htmlWhitespaceSensitivity": "css",

  // Vue 脚本缩进
  "vueIndentScriptAndStyle": false,

  // 单独格式化 HTML 中的 script 和 style
  "embeddedLanguageFormatting": "auto"
}
```

### 针对不同文件的配置

```json
// .prettierrc
{
  "overrides": [
    {
      "files": "*.json",
      "options": {
        "tabWidth": 2
      }
    },
    {
      "files": "*.md",
      "options": {
        "tabWidth": 2,
        "proseWrap": "always"
      }
    },
    {
      "files": "*.yaml",
      "options": {
        "tabWidth": 2
      }
    },
    {
      "files": ["*.tsx", "*.ts"],
      "options": {
        "parser": "typescript"
      }
    }
  ]
}
```

## IDE 集成

### VS Code 设置

```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact",
    "vue",
    "html",
    "markdown"
  ],
  "prettier.requireConfig": true,
  "[markdown]": {
    "defaultFormatter": "esbenp.prettier-vscode"
  },
  "[vue]": {
    "defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

### 推荐扩展

- ESLint (dbaeumer.vscode-eslint)
- Prettier - Code formatter (esbenp.prettier-vscode)

## Git 集成

### Husky + lint-staged

```bash
# 安装
npm install -D husky lint-staged

# 初始化 Husky
npx husky init

# 配置 pre-commit 钩子
# .husky/pre-commit
npx lint-staged
```

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,css,scss,md}": [
      "prettier --write"
    ]
  }
}
```

### Commitlint

```bash
npm install -D @commitlint/config-conventional @commitlint/cli
```

```js
// commitlint.config.js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'test', 'chore', 'revert'],
    ],
  },
};
```

## CI/CD 集成

### GitHub Actions

```yaml
# .github/workflows/lint.yml
name: Lint

on: [push, pull_request]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Run Prettier
        run: npm run format:check
```

## 规则详解

### ESLint 核心规则

```json
{
  "rules": {
    // 变量
    "no-unused-vars": "off",
    "no-undef": "error",
    "no-var": "error",
    "prefer-const": "error",
    "no-let": "off",

    // 函数
    "no-unused-expressions": "error",
    "no-empty-function": "warn",
    "prefer-arrow-callback": "error",

    // 类
    "no-class-assign": "error",
    "no-const-assign": "error",

    // 控制语句
    "no-unreachable": "error",
    "no-unsafe-finally": "error",
    "no-unsafe-negation": "error",

    // 最佳实践
    "eqeqeq": ["error", "always"],
    "no-eval": "error",
    "no-implied-eval": "error",
    "no-new-func": "error",
    "no-return-await": "warn",
    "no-throw-literal": "error",

    // 风格
    "indent": "off",
    "quotes": "off",
    "semi": "off",
    "comma-dangle": "off",
    "no-console": "warn"
  }
}
```

### TypeScript 专用规则

```json
{
  "rules": {
    // 类型安全
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-unsafe-assignment": "warn",
    "@typescript-eslint/no-unsafe-member-access": "warn",
    "@typescript-eslint/no-unsafe-call": "warn",
    "@typescript-eslint/no-unsafe-return": "error",

    // 代码质量
    "@typescript-eslint/strict-boolean-expressions": "warn",
    "@typescript-eslint/no-non-null-assertion": "error",
    "@typescript-eslint/no-floating-promises": "error",
    "@typescript-eslint/no-misused-promises": "error",

    // 风格
    "@typescript-eslint/consistent-type-imports": [
      "warn",
      { "prefer": "type-imports" }
    ],
    "@typescript-eslint/consistent-type-exports": "warn"
  }
}
```

## 最佳实践

### 1. 渐进式采用

```bash
# 首次运行时只检查不报错
npx eslint src --ext .ts --quiet

# 修复所有可自动修复的问题
npx eslint src --ext .ts --fix

# 逐步添加规则
# 从 eslint:recommended 开始，逐步添加 plugin
```

### 2. 规则禁用注释

```typescript
// 单行禁用
// eslint-disable-next-line no-unused-vars
const unused = 1;

// 多行禁用
/* eslint-disable no-unused-vars */
const a = 1;
const b = 2;
/* eslint-enable no-unused-vars */

// 禁用特定规则
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fn(arg: any) {}

// 文件级别禁用
/* eslint-disable @typescript-eslint/no-explicit-any */
```

### 3. 共享配置

```json
// 创建可共享的 ESLint 配置包
{
  "name": "eslint-config-my-company",
  "main": "index.js",
  "peerDependencies": {
    "eslint": "^8.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0"
  }
}
```

```js
// index.js
module.exports = {
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  rules: {
    // 公司特定规则
  },
};
```

### 4. 自定义规则

```js
// eslint-rules/no-debugger.js
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'disallow debugger statements',
      category: 'Possible Errors',
      recommended: true,
    },
    fixable: 'code',
    schema: [],
    messages: {
      unexpected: 'Unexpected debugger statement',
    },
  },
  create(context) {
    return {
      DebuggerStatement(node) {
        context.report({
          node,
          messageId: 'unexpected',
        });
      },
    };
  },
};
```

### 5. 性能优化

```json
{
  "lint-staged": {
    "*.{ts,tsx}": "eslint --cache --cache-location node_modules/.cache/.eslintcache"
  }
}
```

```bash
# 使用缓存加速 lint
npm run lint -- --cache

# 并行检查
npx eslint src/ --ext .ts --cache
```

## 常见问题

### ESLint 和 Prettier 冲突

```json
// 使用 eslint-config-prettier 禁用冲突规则
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "prettier"  // 放在最后
  ]
}
```

### TypeScript 项目根目录

```json
{
  "root": true,
  "parserOptions": {
    "project": "./tsconfig.json",
    "tsconfigRootDir": "."
  }
}
```
