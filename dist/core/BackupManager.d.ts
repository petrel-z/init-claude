export declare class BackupManager {
    private maxRetention;
    constructor(config?: {
        maxRetention?: number;
    });
    /**
     * 创建备份文件
     */
    createBackup(filePath: string): string;
    /**
     * 列出备份
     */
    listBackups(dir: string, filename?: string): string[];
    /**
     * 清理过期备份
     */
    cleanupOldBackups(dir: string, filename?: string): void;
    /**
     * 删除所有备份
     */
    deleteAllBackups(dir: string, filename?: string): number;
}
//# sourceMappingURL=BackupManager.d.ts.map