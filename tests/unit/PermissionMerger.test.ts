/**
 * 单元测试 - PermissionMerger
 */

import { describe, it, expect } from 'vitest';
import { PermissionMerger } from '../../src/core/PermissionMerger.js';
import type { PermissionPackage } from '../../src/models/types.js';

describe('PermissionMerger', () => {
  const merger = new PermissionMerger();

  describe('merge', () => {
    it('应该正确合并单个权限包', () => {
      const pkg: PermissionPackage = {
        name: 'test',
        description: 'Test package',
        capabilities: [
          {
            name: 'safe-op',
            actions: ['echo test', 'ls'],
          },
        ],
        trust_tier: 'balanced',
      };

      const result = merger.merge([pkg]);

      expect(result.allow).toContain('Bash(echo test)');
      expect(result.allow).toContain('Bash(ls)');
      expect(result.ask).toHaveLength(0);
    });

    it('应该将高风险操作放入 ask 列表', () => {
      const pkg: PermissionPackage = {
        name: 'git',
        description: 'Git package',
        capabilities: [
          {
            name: 'git-remote',
            actions: ['git commit:*', 'git push:*'],
          },
        ],
        trust_tier: 'balanced',
      };

      const result = merger.merge([pkg]);

      expect(result.ask).toContain('Bash(git commit:*)');
      expect(result.ask).toContain('Bash(git push:*)');
      expect(result.allow).toHaveLength(0);
    });

    it('应该去重', () => {
      const pkg1: PermissionPackage = {
        name: 'pkg1',
        description: 'Package 1',
        capabilities: [
          { name: 'cap1', actions: ['echo test'] },
        ],
        trust_tier: 'balanced',
      };

      const pkg2: PermissionPackage = {
        name: 'pkg2',
        description: 'Package 2',
        capabilities: [
          { name: 'cap2', actions: ['echo test'] },
        ],
        trust_tier: 'balanced',
      };

      const result = merger.merge([pkg1, pkg2]);

      // 同一命令只出现一次
      expect(result.allow.filter(cmd => cmd.includes('echo test'))).toHaveLength(1);
    });

    it('冲突时优先放入 ask', () => {
      const strictPkg: PermissionPackage = {
        name: 'strict',
        description: 'Strict package',
        capabilities: [
          { name: 'cap1', actions: ['echo test'] },
        ],
        trust_tier: 'strict',
      };

      const balancedPkg: PermissionPackage = {
        name: 'balanced',
        description: 'Balanced package',
        capabilities: [
          { name: 'cap2', actions: ['echo test'] },
        ],
        trust_tier: 'balanced',
      };

      const result = merger.merge([strictPkg, balancedPkg]);

      // 冲突时应该在 ask 中
      expect(result.ask).toContain('Bash(echo test)');
      expect(result.allow).not.toContain('Bash(echo test)');
    });

    it('输出应该按字母排序', () => {
      const pkg: PermissionPackage = {
        name: 'test',
        description: 'Test package',
        capabilities: [
          { name: 'cap1', actions: ['zebra', 'apple', 'banana'] },
        ],
        trust_tier: 'balanced',
      };

      const result = merger.merge([pkg]);

      expect(result.allow).toEqual(['Bash(apple)', 'Bash(banana)', 'Bash(zebra)']);
    });
  });

  describe('isHighRisk', () => {
    it('应该正确识别高风险能力', () => {
      expect(merger.isHighRisk('git-remote')).toBe(true);
      expect(merger.isHighRisk('package-manage')).toBe(true);
      expect(merger.isHighRisk('system-exec')).toBe(true);
      expect(merger.isHighRisk('write-global')).toBe(true);
    });

    it('应该正确识别普通能力', () => {
      expect(merger.isHighRisk('git-read')).toBe(false);
      expect(merger.isHighRisk('file-ops')).toBe(false);
      expect(merger.isHighRisk('unknown')).toBe(false);
    });
  });
});
