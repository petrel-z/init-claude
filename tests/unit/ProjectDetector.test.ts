/**
 * 单元测试 - ProjectDetector
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { ProjectDetector } from '../../src/core/ProjectDetector.js';

describe('ProjectDetector', () => {
  let testDir: string;
  const detector = new ProjectDetector();

  beforeEach(() => {
    testDir = mkdtempSync(join(tmpdir(), 'detect-test-'));
  });

  afterEach(() => {
    rmSync(testDir, { recursive: true, force: true });
  });

  describe('detect', () => {
    it('空项目应该返回空数组', () => {
      const result = detector.detect(testDir);
      expect(result).toEqual([]);
    });

    it('检测到 package.json 应该推荐 node', () => {
      writeFileSync(join(testDir, 'package.json'), '{}');

      const result = detector.detect(testDir);
      expect(result).toContain('node');
    });

    it('检测到 pnpm-lock.yaml 应该推荐 pnpm', () => {
      writeFileSync(join(testDir, 'pnpm-lock.yaml'), '');

      const result = detector.detect(testDir);
      expect(result).toContain('pnpm');
    });

    it('检测到 tsconfig.json 应该推荐 ts', () => {
      writeFileSync(join(testDir, 'tsconfig.json'), '{}');

      const result = detector.detect(testDir);
      expect(result).toContain('ts');
    });

    it('检测到.git 目录应该推荐 git', () => {
      mkdirSync(join(testDir, '.git'), { recursive: true });

      const result = detector.detect(testDir);
      expect(result).toContain('git');
    });

    it('检测到 Dockerfile 应该推荐 docker', () => {
      writeFileSync(join(testDir, 'Dockerfile'), 'FROM node');

      const result = detector.detect(testDir);
      expect(result).toContain('docker');
    });

    it('多文件检测', () => {
      writeFileSync(join(testDir, 'package.json'), '{}');
      writeFileSync(join(testDir, 'tsconfig.json'), '{}');
      mkdirSync(join(testDir, '.git'), { recursive: true });

      const result = detector.detect(testDir);
      expect(result).toEqual(expect.arrayContaining(['node', 'ts', 'git']));
    });

    it('默认参数应该使用 process.cwd()', () => {
      // 这个测试依赖于当前目录
      const result = detector.detect();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
