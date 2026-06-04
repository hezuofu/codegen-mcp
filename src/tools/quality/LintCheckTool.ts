import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { QualityAnalyzer } from '../../core/QualityAnalyzer';

export class LintCheckTool extends BaseTool {
  private analyzer: QualityAnalyzer;

  constructor(analyzer: QualityAnalyzer) {
    super();
    this.analyzer = analyzer;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'lint_check',
      description: 'Perform lint checking on ArkTS code',
      parameters: [
        {
          name: 'code',
          type: 'string',
          description: 'The ArkTS code to lint',
          required: true
        },
        {
          name: 'filePath',
          type: 'string',
          description: 'Optional file path for context',
          required: false
        }
      ],
      returnType: 'QualityReport',
      category: 'quality'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const code = String(parameters.code);
    const filePath = parameters.filePath ? String(parameters.filePath) : 'unknown.ets';

    try {
      const report = await this.analyzer.lintCode(code, filePath);
      
      return this.success({
        issues: report.issues,
        summary: report.summary
      });
    } catch (error) {
      return this.error(`Lint check failed: ${(error as Error).message}`);
    }
  }
}
