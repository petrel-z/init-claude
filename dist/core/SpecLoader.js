import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import YAML from 'js-yaml';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// 兼容开发和编译模式
// 开发模式：src/core/ -> 需要到项目根目录找 spec/
// 编译模式：dist/core/ -> 需要到项目根目录找 spec/
// 解决方案：向上查找直到找到 spec 目录
function findSpecRoot() {
    let currentDir = __dirname;
    while (currentDir !== dirname(currentDir)) {
        const specPath = join(currentDir, 'spec');
        if (existsSync(specPath)) {
            return specPath;
        }
        currentDir = dirname(currentDir);
    }
    // 如果找不到，返回项目根目录的 spec（fallback）
    return join(__dirname, '..', 'spec');
}
export const SPEC_ROOT = findSpecRoot();
export class SpecNotFound extends Error {
    constructor(path) {
        super(`Spec 文件不存在：${path}`);
        this.name = 'SpecNotFound';
    }
}
export class InvalidYaml extends Error {
    constructor(file, message) {
        super(`YAML 格式错误：${file} - ${message}`);
        this.name = 'InvalidYaml';
    }
}
export class SpecLoader {
    /**
     * 加载所有选中的技术栈
     */
    async loadAll(stacks) {
        const packages = [];
        for (const stack of stacks) {
            packages.push(await this.loadPackage(stack));
        }
        return packages;
    }
    /**
     * 加载单个技术栈
     */
    async loadPackage(name) {
        const yamlPath = join(SPEC_ROOT, 'packages', name, 'permissions.yaml');
        if (!existsSync(yamlPath)) {
            throw new SpecNotFound(yamlPath);
        }
        try {
            const content = readFileSync(yamlPath, 'utf-8');
            const data = YAML.load(content);
            // 类型校验
            if (!this.isValidPermissionPackage(data)) {
                throw new Error('Invalid permission package structure');
            }
            return data;
        }
        catch (error) {
            if (error instanceof SpecNotFound || error instanceof InvalidYaml) {
                throw error;
            }
            throw new InvalidYaml(yamlPath, error.message);
        }
    }
    /**
     * 列出可用技术栈
     */
    async listAvailableStacks() {
        const packagesDir = join(SPEC_ROOT, 'packages');
        if (!existsSync(packagesDir)) {
            return [];
        }
        // 读取目录内容并过滤出子目录
        const { readdirSync } = await import('fs');
        const items = readdirSync(packagesDir);
        return items.filter(item => {
            const itemPath = join(packagesDir, item);
            return existsSync(join(itemPath, 'permissions.yaml'));
        });
    }
    /**
     * 加载技术栈 Rules
     */
    async loadPackageRules(name) {
        const rulesPath = join(SPEC_ROOT, 'packages', name, 'rules.md');
        if (!existsSync(rulesPath)) {
            throw new SpecNotFound(rulesPath);
        }
        return readFileSync(rulesPath, 'utf-8');
    }
    /**
     * 加载全局 Rules
     */
    async loadGlobalRules() {
        const rulesPath = join(SPEC_ROOT, 'global', 'common-rules.md');
        if (!existsSync(rulesPath)) {
            throw new SpecNotFound(rulesPath);
        }
        return readFileSync(rulesPath, 'utf-8');
    }
    /**
     * 类型守卫：校验 PermissionPackage 结构
     */
    isValidPermissionPackage(data) {
        if (typeof data !== 'object' || data === null) {
            return false;
        }
        const pkg = data;
        return (typeof pkg.name === 'string' &&
            Array.isArray(pkg.capabilities) &&
            ['strict', 'balanced', 'autonomous'].includes(pkg.trust_tier));
    }
}
//# sourceMappingURL=SpecLoader.js.map