import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { QualityAnalyzer } from '../../core/QualityAnalyzer';

export class DeprecationCheckTool extends BaseTool {
  private analyzer: QualityAnalyzer;

  constructor(analyzer: QualityAnalyzer) {
    super();
    this.analyzer = analyzer;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'check_deprecation',
      description: 'Check for deprecated APIs in ArkTS code',
      parameters: [
        {
          name: 'code',
          type: 'string',
          description: 'The ArkTS code to check',
          required: true
        },
        {
          name: 'targetVersion',
          type: 'string',
          description: 'Target HarmonyOS version',
          required: false,
          default: '5.0'
        }
      ],
      returnType: 'DeprecationResult',
      category: 'quality'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const code = String(parameters.code);
    const targetVersion = String(parameters.targetVersion || '5.0');

    try {
      const result = await this.analyzer.checkDeprecation(code, targetVersion);
      
      return this.success({
        deprecatedAPIs: result.deprecatedAPIs,
        recommendations: result.recommendations,
        summary: result.summary
      });
    } catch (error) {
      return this.error(`Deprecation check failed: ${(error as Error).message}`);
    }
  }
}
