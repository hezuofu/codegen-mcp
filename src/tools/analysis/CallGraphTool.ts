import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { QualityAnalyzer } from '../../core/QualityAnalyzer';

export class CallGraphTool extends BaseTool {
  private analyzer: QualityAnalyzer;

  constructor(analyzer: QualityAnalyzer) {
    super();
    this.analyzer = analyzer;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'get_call_graph',
      description: 'Generate call graph for ArkTS code',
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
        }
      ],
      returnType: 'CallGraph',
      category: 'analysis'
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
      const graph = await this.analyzer.getCallGraph(code, filePath);
      
      return this.success({
        nodes: graph.nodes,
        edges: graph.edges,
        summary: graph.summary
      });
    } catch (error) {
      return this.error(`Call graph generation failed: ${(error as Error).message}`);
    }
  }
}
