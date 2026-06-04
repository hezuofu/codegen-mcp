import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { QualityAnalyzer } from '../../core/QualityAnalyzer';

export class FixCodeTool extends BaseTool {
  private analyzer: QualityAnalyzer;

  constructor(analyzer: QualityAnalyzer) {
    super();
    this.analyzer = analyzer;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'fix_code',
      description: 'Fix lint issues in ArkTS code',
      parameters: [
        {
          name: 'code',
          type: 'string',
          description: 'The ArkTS code to fix',
          required: true
        },
        {
          name: 'filePath',
          type: 'string',
          description: 'Optional file path for context',
          required: false
        },
        {
          name: 'autoFix',
          type: 'boolean',
          description: 'Apply automatic fixes',
          required: false,
          default: true
        }
      ],
      returnType: 'FixedCode',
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
    const autoFix = parameters.autoFix !== undefined ? Boolean(parameters.autoFix) : true;

    try {
      const result = await this.analyzer.fixCode(code, filePath, autoFix);
      
      return this.success({
        fixedCode: result.fixedCode,
        issues: result.issues,
        fixesApplied: result.fixesApplied,
        remainingIssues: result.remainingIssues
      });
    } catch (error) {
      return this.error(`Code fix failed: ${(error as Error).message}`);
    }
  }
}
