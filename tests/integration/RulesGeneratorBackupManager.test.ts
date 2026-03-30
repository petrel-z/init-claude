/**
 * 集成测试 - RulesGenerator + BackupManager 联动
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { RulesGenerator } from '../../src/core/RulesGenerator.js';
import { BackupManager } from '../../src/core/BackupManager.js';

describe('RulesGenerator + BackupManager 集成测试', () => {
  let testDir: string;
  let rulesDir: string;

  beforeEach(() => {
    // 创建临时测试目录
    testDir = mkdtempSync(join(tmpdir(), 'rules-backup-test-'));
    rulesDir = join(testDir, 'rules');
    mkdirSync(rulesDir, { recursive: true });
  });

  afterEach(() => {
    // 清理临时目录
    rmSync(testDir, { recursive: true, force: true });
  });

  describe('生成 Rules 文件并创建备份', () => {
    it('应该生成 Rules 文件并成功创建备份', () => {
      const generator = new RulesGenerator();
      const manager = new BackupManager();

      // 1. 生成 Rules 内容
      const originalContent = '# Test Rules\n\nSome content here.';
      const rulesFile = generator.generate('test', originalContent);

      // 2. 写入文件
      const rulesPath = join(rulesDir, rulesFile.filename);
      writeFileSync(rulesPath, rulesFile.content, 'utf-8');

      expect(existsSync(rulesPath)).toBe(true);

      // 3. 创建备份
      const backupPath = manager.createBackup(rulesPath);

      expect(existsSync(backupPath)).toBe(true);
      expect(backupPath).toContain('.bak.');
    });

    it('备份文件内容应该与原文件相同', () => {
      const generator = new RulesGenerator();
      const manager = new BackupManager();

      const originalContent = '# Test Rules\n\nSome content here.';
      const rulesFile = generator.generate('test', originalContent);

      const rulesPath = join(rulesDir, rulesFile.filename);
      writeFileSync(rulesPath, rulesFile.content, 'utf-8');

      const backupPath = manager.createBackup(rulesPath);

      const backupContent = readFileSync(backupPath, 'utf-8');
      const originalFileContent = readFileSync(rulesPath, 'utf-8');

      expect(backupContent).toBe(originalFileContent);
    });
  });

  describe('更新 Rules 文件的工作流程', () => {
    it('应该先备份再覆盖', () => {
      const generator = new RulesGenerator();
      const manager = new BackupManager();

      // 1. 创建初始 Rules 文件
      const v1Content = '# Rules v1\n\nVersion 1 content.';
      const rulesPath = join(rulesDir, 'test.md');
      writeFileSync(rulesPath, v1Content, 'utf-8');

      // 2. 更新前创建备份
      manager.createBackup(rulesPath);

      // 3. 覆盖为新版本
      const v2Content = '# Rules v2\n\nVersion 2 content.';
      writeFileSync(rulesPath, v2Content, 'utf-8');

      // 4. 验证备份存在
      const backups = manager.listBackups(rulesDir, 'test.md');
      expect(backups.length).toBe(1);

      // 5. 验证当前文件是新版本
      const currentContent = readFileSync(rulesPath, 'utf-8');
      expect(currentContent).toContain('Version 2');
    });
  });

  describe('备份清理机制', () => {
    it('多次更新后应该只保留最近 N 个备份', () => {
      const generator = new RulesGenerator();
      const manager = new BackupManager({ maxRetention: 3 });

      const rulesPath = join(rulesDir, 'test.md');

      // 创建初始文件
      writeFileSync(rulesPath, '# Version 1', 'utf-8');

      // 更新 5 次，每次创建备份
      for (let i = 2; i <= 6; i++) {
        manager.createBackup(rulesPath);
        writeFileSync(rulesPath, `# Version ${i}`, 'utf-8');

        // 等待一小段时间确保时间戳不同
        const start = Date.now();
        while (Date.now() - start < 10) {
          // busy wait
        }
      }

      const backups = manager.listBackups(rulesDir, 'test.md');

      // 应该只保留最近 3 个备份
      expect(backups.length).toBeLessThanOrEqual(3);
      expect(backups.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('删除 Rules 文件时清理备份', () => {
    it('应该能够删除 Rules 文件及其所有备份', () => {
      const generator = new RulesGenerator();
      const manager = new BackupManager();

      // 创建 Rules 文件
      const rulesFile = generator.generate('test', '# Test');
      const rulesPath = join(rulesDir, rulesFile.filename);
      writeFileSync(rulesPath, rulesFile.content, 'utf-8');

      // 创建多个备份
      manager.createBackup(rulesPath);
      manager.createBackup(rulesPath);

      // 删除 Rules 文件
      rmSync(rulesPath);

      // 删除所有备份
      const deleted = manager.deleteAllBackups(rulesDir, 'test.md');
      expect(deleted).toBeGreaterThanOrEqual(1);

      // 验证所有备份已删除
      const remainingBackups = manager.listBackups(rulesDir, 'test.md');
      expect(remainingBackups).toHaveLength(0);
    });
  });

  describe('识别和管理 init-claude 生成的文件', () => {
    it('应该正确识别由 init-claude 生成的 Rules 文件', () => {
      const generator = new RulesGenerator();

      const generatedContent = generator.generate('test', '# Test content');

      expect(generator.isGeneratedByUs(generatedContent.content)).toBe(true);
    });

    it('应该能够提取版本号用于升级检测', () => {
      const generator = new RulesGenerator();

      const rulesFile = generator.generate('test', '# Test content');
      const version = generator.extractVersion(rulesFile.content);

      expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    });
  });
});

// 辅助函数
function readFileSync(path: string, encoding: string): string {
  const { readFileSync } = require('fs');
  return readFileSync(path, encoding);
}
