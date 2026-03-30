export interface PermissionPackage {
    name: string;
    description: string;
    capabilities: Capability[];
    trust_tier: TrustTier;
}
export interface Capability {
    name: string;
    description?: string;
    actions: string[];
}
export type TrustTier = 'strict' | 'balanced' | 'autonomous';
export interface PermissionsConfig {
    allow: string[];
    ask: string[];
}
export interface RulesFile {
    filename: string;
    content: string;
    source: string;
    generatedAt: string;
}
export interface BackupInfo {
    originalPath: string;
    backupPath: string;
    timestamp: number;
}
//# sourceMappingURL=types.d.ts.map