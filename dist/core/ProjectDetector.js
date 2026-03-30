import { existsSync } from 'fs';
import { join } from 'path';
export class ProjectDetector {
    /**
     * 检测项目结构，返回推荐的技术栈列表
     */
    detect(cwd = process.cwd()) {
        const recommended = [];
        // 检查 package.json → node
        if (existsSync(join(cwd, 'package.json'))) {
            recommended.push('node');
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
        return recommended;
    }
}
//# sourceMappingURL=ProjectDetector.js.map