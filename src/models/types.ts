// 权限包定义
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

// 最终配置
export interface PermissionsConfig {
  allow: string[];
  ask: string[];
}

// Rules 文件
export interface RulesFile {
  filename: string;
  content: string;
  source: string;
  generatedAt: string;
}

// 备份信息
export interface BackupInfo {
  originalPath: string;
  backupPath: string;
  timestamp: number;
}
