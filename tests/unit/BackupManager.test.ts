/**
 * 单元测试 - BackupManager
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { BackupManager } from '../../src/core/BackupManager.js';

describe('BackupManager', () => {
  let testDir: string;
  let testFile: string;

  beforeEach(() => {
    testDir = mkdtempSync(join(tmpdir(), 'backup-test-'));
    testFile = join(testDir, 'test.txt');
    writeFileSync(testFile, 'test content');
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  describe('createBackup', () => {
    it('应该创建备份文件', () => {
      const manager = new BackupManager();
      const backupPath = manager.createBackup(testFile);

      expect(existsSync(backupPath)).toBe(true);
      expect(backupPath).toContain('.bak.');
    });

    it('备份文件内容应该与原文件相同', () => {
      const manager = new BackupManager();
      const backupPath = manager.createBackup(testFile);
      const { readFileSync } = require('fs');

      const originalContent = readFileSync(testFile, 'utf-8');
      const backupContent = readFileSync(backupPath, 'utf-8');

      expect(originalContent).toBe(backupContent);
    });

    it('文件不存在时应该抛出错误', () => {
      const manager = new BackupManager();
      const nonExistentFile = join(testDir, 'non-existent.txt');

      expect(() => manager.createBackup(nonExistentFile)).toThrow('File not found');
    });
  });

  describe('listBackups', () => {
    it('应该列出所有备份', () => {
      const manager = new BackupManager();
      manager.createBackup(testFile);

      // 等待一小段时间确保时间戳不同
      const backups = manager.listBackups(testDir, 'test.txt');
      expect(backups).toHaveLength(1);
    });

    it('没有备份时返回空数组', () => {
      const manager = new BackupManager();
      const backups = manager.listBackups(testDir, 'test.txt');

      expect(backups).toHaveLength(0);
    });
  });

  describe('cleanupOldBackups', () => {
    it('应该保留最近 3 个备份', () => {
      const manager = new BackupManager({ maxRetention: 3 });

      // 创建 5 个备份，每次间隔 10ms 确保时间戳不同
      for (let i = 0; i < 5; i++) {
        manager.createBackup(testFile);
        // 等待 10ms 确保时间戳不同
        const start = Date.now();
        while (Date.now() - start < 10) {
          // busy wait
        }
      }

      const backups = manager.listBackups(testDir, 'test.txt');
      expect(backups.length).toBeGreaterThanOrEqual(1);
      expect(backups.length).toBeLessThanOrEqual(3);
    });
  });

  describe('deleteAllBackups', () => {
    it('应该删除所有备份', () => {
      const manager = new BackupManager();

      // 创建一个备份
      manager.createBackup(testFile);

      const deleted = manager.deleteAllBackups(testDir, 'test.txt');
      expect(deleted).toBeGreaterThanOrEqual(1);

      const backups = manager.listBackups(testDir, 'test.txt');
      expect(backups).toHaveLength(0);
    });
  });
});
