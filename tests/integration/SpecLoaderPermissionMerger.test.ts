/**
 * 集成测试 - SpecLoader + PermissionMerger 联动
 */

import { describe, it, expect } from 'vitest';
import { SpecLoader } from '../../src/core/SpecLoader.js';
import { PermissionMerger } from '../../src/core/PermissionMerger.js';

describe('SpecLoader + PermissionMerger 集成测试', () => {
  describe('加载并合并单个权限包', () => {
    it('应该正确加载并合并 Node.js 权限包', async () => {
      const loader = new SpecLoader();
      const merger = new PermissionMerger();

      const nodePackage = await loader.loadPackage('node');

      expect(nodePackage.name).toBe('node');
      expect(nodePackage.capabilities.length).toBeGreaterThan(0);

      const result = merger.merge([nodePackage]);

      expect(result).toHaveProperty('allow');
      expect(result).toHaveProperty('ask');
      expect(Array.isArray(result.allow)).toBe(true);
      expect(Array.isArray(result.ask)).toBe(true);
    });
  });

  describe('加载并合并多个权限包', () => {
    it('应该正确合并 Node.js + Git 权限包', async () => {
      const loader = new SpecLoader();
      const merger = new PermissionMerger();

      const packages = await loader.loadAll(['node', 'git']);

      expect(packages.length).toBe(2);
      expect(packages[0].name).toBe('node');
      expect(packages[1].name).toBe('git');

      const result = merger.merge(packages);

      // 应该包含两个包的权限
      expect(result.allow.length + result.ask.length).toBeGreaterThan(0);

      // Git 是 strict 模式，应该有 ask 权限
      expect(result.ask.some(cmd => cmd.includes('git'))).toBe(true);
    });
  });

  describe('错误处理', () => {
    it('加载不存在的权限包应该抛出错误', async () => {
      const loader = new SpecLoader();

      await expect(loader.loadPackage('non-existent-stack'))
        .rejects
        .toThrow('Spec 文件不存在');
    });

    it('合并空数组应该返回空结果', () => {
      const merger = new PermissionMerger();
      const result = merger.merge([]);

      expect(result.allow).toEqual([]);
      expect(result.ask).toEqual([]);
    });
  });

  describe('不同类型权限包的合并逻辑', () => {
    it('balanced 模式的 git 包应该正确加载', async () => {
      const loader = new SpecLoader();
      const merger = new PermissionMerger();

      const gitPackage = await loader.loadPackage('git');
      expect(gitPackage.trust_tier).toBe('balanced');

      const result = merger.merge([gitPackage]);

      // balanced 模式的权限应该产生 allow 和/或 ask 权限
      expect(result.allow.length + result.ask.length).toBeGreaterThan(0);
    });

    it('balanced 模式的普通权限应该在 allow 列表', async () => {
      const loader = new SpecLoader();
      const merger = new PermissionMerger();

      const nodePackage = await loader.loadPackage('node');
      expect(nodePackage.trust_tier).toBe('balanced');

      const result = merger.merge([nodePackage]);

      // balanced 模式的普通权限应该在 allow 中
      expect(result.allow.length).toBeGreaterThan(0);
    });
  });
});
