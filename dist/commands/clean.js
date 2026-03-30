import { Command } from 'commander';
import { existsSync } from 'fs';
import { join } from 'path';
import { BackupManager } from '../core/BackupManager.js';
import { logger } from '../utils/logger.js';
export const cleanCommand = new Command('clean')
    .description('Clean up backup files')
    .option('--backups', 'Delete all backup files')
    .option('--all', 'Delete all .claude directory (dangerous)', false)
    .action(async (options) => {
    const cwd = process.cwd();
    const claudeDir = join(cwd, '.claude');
    if (!existsSync(claudeDir)) {
        logger.info('No .claude directory found. Nothing to clean.');
        return;
    }
    if (options.all) {
        // 危险操作，需要二次确认
        const { confirmed } = await import('inquirer').then(m => m.default.prompt([
            {
                type: 'confirm',
                name: 'confirmed',
                message: 'Delete entire .claude directory? (This cannot be undone)',
                default: false,
            },
        ]));
        if (!confirmed) {
            logger.info('Operation cancelled.');
            return;
        }
        const { rmSync } = await import('fs');
        rmSync(claudeDir, { recursive: true, force: true });
        logger.success('Entire .claude directory deleted.');
        return;
    }
    // 清理备份
    logger.step('Cleaning backups...');
    const backupManager = new BackupManager();
    // 清理 settings.local.json 的备份
    const settingsBackups = backupManager.listBackups(claudeDir, 'settings.local.json');
    let deletedCount = 0;
    for (const backup of settingsBackups) {
        const { unlinkSync } = await import('fs');
        unlinkSync(backup);
        deletedCount++;
        logger.info(`Deleted: ${backup}`);
    }
    // 清理 rules 目录下的备份
    const rulesDir = join(claudeDir, 'rules');
    if (existsSync(rulesDir)) {
        const rulesBackups = backupManager.listBackups(rulesDir);
        for (const backup of rulesBackups) {
            const { unlinkSync } = await import('fs');
            unlinkSync(backup);
            deletedCount++;
            logger.info(`Deleted: ${backup}`);
        }
    }
    if (deletedCount === 0) {
        logger.info('No backup files found.');
    }
    else {
        logger.success(`Cleanup complete. Deleted ${deletedCount} backup file(s).`);
    }
});
//# sourceMappingURL=clean.js.map