import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { QualityAnalyzer } from '../../core/QualityAnalyzer';

export class DiagnosticTool extends BaseTool {
  private analyzer: QualityAnalyzer;

  constructor(analyzer: QualityAnalyzer) {
    super();
    this.analyzer = analyzer;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'get_diagnostics',
      description: 'Get diagnostics for ArkTS code',
      parameters: [
        {
          name: 'code',
          type: 'string',
          description: 'The ArkTS code to analyze',
          required: true
        },
        {
          name: 'filePath',
          type: 'string',
          description: 'Optional file path for context',
          required: false
        },
        {
          name: 'severity',
          type: 'string',
          description: 'Filter by severity (error, warning, info)',
          required: false
        }
      ],
      returnType: 'DiagnosticResult',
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
    const severity = parameters.severity ? String(parameters.severity) : undefined;

    try {
      const diagnostics = await this.analyzer.getDiagnostics(code, filePath);
      
      let filtered = diagnostics;
      if (severity) {
        filtered = diagnostics.filter(d => d.severity === severity);
      }

      return this.success({
        uri: `file://${filePath}`,
        diagnostics: filtered
      });
    } catch (error) {
      return this.error(`Diagnostic analysis failed: ${(error as Error).message}`);
    }
  }
}
