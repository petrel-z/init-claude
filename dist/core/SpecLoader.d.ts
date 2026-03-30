import type { PermissionPackage } from '../models/types.js';
export declare const SPEC_ROOT: string;
export declare class SpecNotFound extends Error {
    constructor(path: string);
}
export declare class InvalidYaml extends Error {
    constructor(file: string, message: string);
}
export declare class SpecLoader {
    /**
     * 加载所有选中的技术栈
     */
    loadAll(stacks: string[]): Promise<PermissionPackage[]>;
    /**
     * 加载单个技术栈
     */
    loadPackage(name: string): Promise<PermissionPackage>;
    /**
     * 列出可用技术栈
     */
    listAvailableStacks(): Promise<string[]>;
    /**
     * 加载技术栈 Rules
     */
    loadPackageRules(name: string): Promise<string>;
    /**
     * 加载全局 Rules
     */
    loadGlobalRules(): Promise<string>;
    /**
     * 类型守卫：校验 PermissionPackage 结构
     */
    private isValidPermissionPackage;
}
//# sourceMappingURL=SpecLoader.d.ts.map