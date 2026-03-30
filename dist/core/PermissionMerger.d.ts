import type { PermissionPackage, PermissionsConfig } from '../models/types.js';
export declare class PermissionMerger {
    /**
     * 合并多个权限包
     */
    merge(packages: PermissionPackage[]): PermissionsConfig;
    /**
     * 判断高风险能力
     */
    isHighRisk(capName: string): boolean;
}
//# sourceMappingURL=PermissionMerger.d.ts.map