import { Command } from 'commander';
import inquirer from 'inquirer';
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import chalk from 'chalk';
import { SpecLoader, PermissionMerger, RulesGenerator, BackupManager, ProjectDetector, } from '../core/index.js';
import { logger } from '../utils/logger.js';
export const initCommand = new Command('init')
    .description('Initialize Claude Code permissions configuration')
    .action(async () => {
    const cwd = process.cwd();
    // 1. 项目结构检测
    logger.step('Detecting project structure...');
    const detector = new ProjectDetector();
    const detectedStacks = detector.detect(cwd);
    if (detectedStacks.length > 0) {
        logger.info(`Found: ${detectedStacks.join(', ')}`);
    }
    else {
        logger.info('No specific tech stack detected (empty project)');
    }
    // 2. Claude 配置状态检查
    logger.step('Checking Claude config status...');
    const claudeDir = join(cwd, '.claude');
    const settingsPath = join(claudeDir, 'settings.local.json');
    const rulesDir = join(claudeDir, 'rules');
    const claudeDirExists = existsSync(claudeDir);
    const settingsExists = existsSync(settingsPath);
    const rulesDirExists = existsSync(rulesDir);
    if (claudeDirExists) {
        logger.success('.claude/ directory exists');
    }
    else {
        logger.info('.claude/ directory will be created');
    }
    if (settingsExists) {
        logger.warn('settings.local.json found (will create backup)');
    }
    if (rulesDirExists) {
        logger.success('rules/ directory exists');
    }
    else {
        logger.info('rules/ directory will be created');
    }
    // 3. 交互式技术栈选择
    logger.step('Select tech stack...');
    const loader = new SpecLoader();
    const availableStacks = await loader.listAvailableStacks();
    if (availableStacks.length === 0) {
        logger.error('No permission specs found. Please ensure spec/ directory exists.');
        process.exit(1);
    }
    const { selectedStacks } = await inquirer.prompt([
        {
            type: 'checkbox',
            name: 'selectedStacks',
            message: 'Select tech stacks to include',
            choices: availableStacks.map(stack => ({
                name: stack,
                value: stack,
                checked: detectedStacks.includes(stack),
            })),
        },
    ]);
    if (selectedStacks.length === 0) {
        logger.error('No tech stack selected. Exiting.');
        process.exit(1);
    }
    logger.success(`Selected: ${selectedStacks.join(', ')}`);
    // 4. 加载并预览配置
    logger.step('Loading permissions...');
    const packages = await loader.loadAll(selectedStacks);
    const merger = new PermissionMerger();
    const config = merger.merge(packages);
    logger.info(chalk.green(`allow: ${config.allow.length} permissions`) +
        chalk.yellow(` | ask: ${config.ask.length} permissions`));
    // 5. 显示风险提示
    if (config.ask.length > 0) {
        logger.step('Risk notice (permissions in "ask" require confirmation):');
        const highRiskCommands = [
            'git commit',
            'git push',
            'git merge',
            'git rebase',
            'npm install',
            'npm run build',
        ];
        config.ask.forEach(cmd => {
            if (highRiskCommands.some(h => cmd.includes(h))) {
                console.log(chalk.yellow(`  - ${cmd}`));
            }
        });
    }
    // 6. 用户确认
    const { confirmed } = await inquirer.prompt([
        {
            type: 'confirm',
            name: 'confirmed',
            message: 'Write configuration?',
            default: false,
        },
    ]);
    if (!confirmed) {
        logger.info('Operation cancelled.');
        process.exit(0);
    }
    // 7. 创建目录
    if (!claudeDirExists) {
        mkdirSync(claudeDir, { recursive: true });
    }
    if (!rulesDirExists) {
        mkdirSync(rulesDir, { recursive: true });
    }
    // 8. 创建备份（如配置已存在）
    const backupManager = new BackupManager();
    if (settingsExists) {
        const backupPath = backupManager.createBackup(settingsPath);
        logger.info(`Backup created: ${backupPath}`);
    }
    // 9. 写入 settings.local.json
    const settingsContent = {
        permissions: {
            allow: config.allow,
            ask: config.ask,
        },
    };
    writeFileSync(settingsPath, JSON.stringify(settingsContent, null, 2));
    logger.success('settings.local.json written');
    // 10. 生成并写入 Rules 文件
    logger.step('Generating rules...');
    const rulesGenerator = new RulesGenerator();
    // 加载并生成全局 rules
    try {
        const globalRules = await loader.loadGlobalRules();
        const generated = rulesGenerator.generate('common', globalRules);
        writeFileSync(join(rulesDir, 'common.md'), generated.content);
        logger.success(`rules/${generated.filename} generated`);
    }
    catch {
        logger.warn('global/common-rules.md not found, skipping');
    }
    // 加载并生成各技术栈 rules
    for (const stack of selectedStacks) {
        try {
            const rulesContent = await loader.loadPackageRules(stack);
            const generated = rulesGenerator.generate(stack, rulesContent);
            writeFileSync(join(rulesDir, generated.filename), generated.content);
            logger.success(`rules/${generated.filename} generated`);
        }
        catch {
            logger.warn(`spec/packages/${stack}/rules.md not found, skipping`);
        }
    }
    logger.success('Configuration complete!');
});
//# sourceMappingURL=init.js.map