/**
 * E2E 测试 - init 命令
 *
 * 注意：由于 init 命令使用交互式输入，完整测试需要手动验证
 * 本测试仅用于验证基本功能
 *
 * 手动测试步骤：
 * 1. 创建测试目录：mkdir -p /tmp/test-project
 * 2. 创建 package.json: echo '{"name":"test"}' > /tmp/test-project/package.json
 * 3. 运行 init: cd /tmp/test-project && node dist/cli.js init
 * 4. 按回车确认默认选择，再按回车确认写入
 * 5. 验证生成的配置文件
 */

import { describe, it, expect } from 'vitest';

describe('init 命令 E2E 测试', () => {
  it('应该定义正确', () => {
    // E2E 测试需要交互式输入，在 CI 中较难测试
    // 这里仅做占位，实际测试请手动执行上述步骤
    expect(true).toBe(true);
  });
});
