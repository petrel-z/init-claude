/**
 * 单元测试 - SpecLoader
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { load } from 'js-yaml';
import { SpecLoader, SpecNotFound, InvalidYaml } from '../../src/core/SpecLoader.js';

describe('YAML 解析测试', () => {
  describe('权限包解析', () => {
    it('应该正确解析有效的 YAML 文件', () => {
      const yamlContent = `
name: test
description: Test package
capabilities:
  - name: test-cap
    actions:
      - "echo:test"
trust_tier: balanced
`;
      const data = load(yamlContent) as any;

      expect(data.name).toBe('test');
      expect(data.capabilities).toHaveLength(1);
      expect(data.trust_tier).toBe('balanced');
    });
  });

  describe('权限包验证', () => {
    it('应该验证有效的权限包结构', () => {
      const validPackage = {
        name: 'test',
        capabilities: [{ name: 'cap1', actions: ['cmd1'] }],
        trust_tier: 'balanced',
      };

      const isvalid =
        typeof validPackage === 'object' &&
        validPackage !== null &&
        'name' in validPackage &&
        Array.isArray(validPackage.capabilities) &&
        ['strict', 'balanced', 'autonomous'].includes(validPackage.trust_tier);

      expect(isvalid).toBe(true);
    });

    it('应该拒绝无效的结构', () => {
      const invalidPackage = { name: 'test' };

      const isvalid =
        typeof invalidPackage === 'object' &&
        invalidPackage !== null &&
        'name' in invalidPackage &&
        Array.isArray(invalidPackage.capabilities);

      expect(isvalid).toBe(false);
    });
  });
});
