const HIGH_RISK_CAPABILITIES = [
    'git-remote', // 远程操作
    'package-manage', // 包管理
    'system-exec', // 系统命令
    'write-global', // 全局写入
];
export class PermissionMerger {
    /**
     * 合并多个权限包
     */
    merge(packages) {
        const allowSet = new Set();
        const askSet = new Set();
        // 1. 遍历所有包
        for (const pkg of packages) {
            for (const cap of pkg.capabilities) {
                for (const action of cap.actions) {
                    const cmd = `Bash(${action})`;
                    const isRisk = this.isHighRisk(cap.name);
                    switch (pkg.trust_tier) {
                        case 'strict':
                            askSet.add(cmd);
                            break;
                        case 'balanced':
                            if (isRisk) {
                                askSet.add(cmd);
                            }
                            else {
                                allowSet.add(cmd);
                            }
                            break;
                        case 'autonomous':
                            allowSet.add(cmd);
                            break;
                    }
                }
            }
        }
        // 2. 冲突处理：从 allowSet 移除也在 askSet 中的项
        for (const cmd of allowSet) {
            if (askSet.has(cmd)) {
                allowSet.delete(cmd);
            }
        }
        // 3. 转数组 + 排序
        return {
            allow: Array.from(allowSet).sort(),
            ask: Array.from(askSet).sort(),
        };
    }
    /**
     * 判断高风险能力
     */
    isHighRisk(capName) {
        return HIGH_RISK_CAPABILITIES.includes(capName);
    }
}
//# sourceMappingURL=PermissionMerger.js.map