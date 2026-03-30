import type { RulesFile } from '../models/types.js';
export declare class RulesGenerator {
    /**
     * 生成 Rules 文件
     */
    generate(name: string, content: string): RulesFile;
    /**
     * 检查是否由 init-claude 生成
     */
    isGeneratedByUs(content: string): boolean;
    /**
     * 提取版本号
     */
    extractVersion(content: string): string | null;
}
//# sourceMappingURL=RulesGenerator.d.ts.map