import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

export class ProjectDetector {
  /**
   * 检测项目结构，返回推荐的技术栈列表
   */
  detect(cwd: string = process.cwd()): string[] {
    const recommended: string[] = [];

    // 检查 package.json → node
    const packageJsonPath = join(cwd, 'package.json');
    let deps: Record<string, string> = {};
    let devDeps: Record<string, string> = {};

    if (existsSync(packageJsonPath)) {
      recommended.push('node');

      // 读取 package.json 内容用于进一步检测
      try {
        const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
        deps = {
          ...packageJson.dependencies,
        };
        devDeps = {
          ...packageJson.devDependencies,
        };

        // 检测 Vue.js
        if (deps.vue || deps['vue-template-compiler']) {
          recommended.push('vue');
        }

        // 检测 Next.js
        if (deps.next) {
          recommended.push('nextjs');
        }

        // 检测 React (但不是 Next.js)
        if (deps.react && !deps.next) {
          recommended.push('react');
        }
      } catch {
        // 解析失败时忽略
      }
    }

    // 检查 pnpm-lock.yaml → pnpm
    if (existsSync(join(cwd, 'pnpm-lock.yaml'))) {
      recommended.push('pnpm');
    }

    // 检查 yarn.lock → yarn
    if (existsSync(join(cwd, 'yarn.lock'))) {
      recommended.push('yarn');
    }

    // 检查 package-lock.json → npm
    if (existsSync(join(cwd, 'package-lock.json'))) {
      recommended.push('npm');
    }

    // 检查 tsconfig.json → ts
    if (existsSync(join(cwd, 'tsconfig.json'))) {
      recommended.push('ts');
    }

    // 检查 .git/ 目录 → git
    if (existsSync(join(cwd, '.git'))) {
      recommended.push('git');
    }

    // 检查 Dockerfile → docker
    if (existsSync(join(cwd, 'Dockerfile'))) {
      recommended.push('docker');
    }

    // 检查 Tailwind CSS 配置文件
    if (
      existsSync(join(cwd, 'tailwind.config.js')) ||
      existsSync(join(cwd, 'tailwind.config.ts')) ||
      existsSync(join(cwd, 'tailwind.config.cjs'))
    ) {
      recommended.push('tailwind');
    }

    // 检查 Svelte
    if (deps.svelte || deps['@sveltejs/kit']) {
      recommended.push('svelte');
    }

    // 检查 NestJS
    if (deps['@nestjs/core'] || deps['@nestjs/common']) {
      recommended.push('nestjs');
    }

    // 检查 Bun
    if (existsSync(join(cwd, 'bun.lockb')) || existsSync(join(cwd, 'bunfig.toml'))) {
      recommended.push('bun');
    }

    // 检查 Vitest
    if (deps.vitest || devDeps.vitest) {
      recommended.push('vitest');
    }

    // 检查 Vite
    if (deps.vite || devDeps.vite) {
      recommended.push('vite');
    }

    // 检查 Prisma
    if (deps['@prisma/client'] || devDeps.prisma) {
      recommended.push('prisma');
    }

    // 检查 ESLint + Prettier
    const hasEslint = deps.eslint || devDeps.eslint || existsSync(join(cwd, '.eslintrc.json')) || existsSync(join(cwd, '.eslintrc.js'));
    const hasPrettier = deps.prettier || devDeps.prettier || existsSync(join(cwd, '.prettierrc')) || existsSync(join(cwd, '.prettierrc.json'));
    if (hasEslint || hasPrettier) {
      recommended.push('eslint-prettier');
    }

    // 检查 Python
    if (
      existsSync(join(cwd, 'requirements.txt')) ||
      existsSync(join(cwd, 'setup.py')) ||
      existsSync(join(cwd, 'pyproject.toml')) ||
      existsSync(join(cwd, 'Pipfile')) ||
      existsSync(join(cwd, 'poetry.lock'))
    ) {
      recommended.push('python');
    }

    // 检查 Go
    if (existsSync(join(cwd, 'go.mod')) || existsSync(join(cwd, 'go.sum'))) {
      recommended.push('go');
    }

    // 检查 Java
    if (existsSync(join(cwd, 'pom.xml')) || existsSync(join(cwd, 'build.gradle')) || existsSync(join(cwd, 'build.gradle.kts'))) {
      recommended.push('java');
    }

    return recommended;
  }
}
