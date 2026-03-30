import { copyFileSync, readdirSync, unlinkSync, existsSync } from 'fs';
import { join, dirname, basename } from 'path';
const DEFAULT_CONFIG = {
    maxRetention: 3, // 保留最近 3 个备份
};
export class BackupManager {
    maxRetention;
    constructor(config) {
        this.maxRetention = config?.maxRetention ?? DEFAULT_CONFIG.maxRetention;
    }
    /**
     * 创建备份文件
     */
    createBackup(filePath) {
        if (!existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }
        const dir = dirname(filePath);
        const name = basename(filePath);
        const timestamp = Date.now();
        const backupPath = join(dir, `${name}.bak.${timestamp}`);
        copyFileSync(filePath, backupPath);
        // 清理过期备份
        this.cleanupOldBackups(dir, name);
        return backupPath;
    }
    /**
     * 列出备份
     */
    listBackups(dir, filename) {
        if (!existsSync(dir)) {
            return [];
        }
        const items = readdirSync(dir);
        const backupPrefix = filename ? `${filename}.bak.` : '.bak.';
        return items
            .filter(item => item.includes(backupPrefix))
            .map(item => join(dir, item))
            .sort();
    }
    /**
     * 清理过期备份
     */
    cleanupOldBackups(dir, filename) {
        const backups = this.listBackups(dir, filename);
        // 删除超过保留数量的旧备份
        while (backups.length > this.maxRetention) {
            const oldest = backups.shift();
            if (oldest) {
                unlinkSync(oldest);
            }
        }
    }
    /**
     * 删除所有备份
     */
    deleteAllBackups(dir, filename) {
        const backups = this.listBackups(dir, filename);
        let count = 0;
        for (const backup of backups) {
            unlinkSync(backup);
            count++;
        }
        return count;
    }
}
//# sourceMappingURL=BackupManager.js.map