import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { QualityAnalyzer } from '../../core/QualityAnalyzer';

export class ImpactAnalysisTool extends BaseTool {
  private analyzer: QualityAnalyzer;

  constructor(analyzer: QualityAnalyzer) {
    super();
    this.analyzer = analyzer;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'impact_analysis',
      description: 'Analyze the impact of code changes',
      parameters: [
        {
          name: 'code',
          type: 'string',
          description: 'The original ArkTS code',
          required: true
        },
        {
          name: 'modifiedCode',
          type: 'string',
          description: 'The modified ArkTS code',
          required: true
        },
        {
          name: 'filePath',
          type: 'string',
          description: 'Optional file path for context',
          required: false
        }
      ],
      returnType: 'ImpactAnalysisResult',
      category: 'analysis'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const code = String(parameters.code);
    const modifiedCode = String(parameters.modifiedCode);
    const filePath = parameters.filePath ? String(parameters.filePath) : 'unknown.ets';

    try {
      const result = await this.analyzer.analyzeImpact(code, modifiedCode, filePath);
      
      return this.success({
        affectedNodes: result.affectedNodes,
        affectedFiles: result.affectedFiles,
        severity: result.severity,
        recommendations: result.recommendations
      });
    } catch (error) {
      return this.error(`Impact analysis failed: ${(error as Error).message}`);
    }
  }
}
