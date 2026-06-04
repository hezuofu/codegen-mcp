import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { QualityAnalyzer } from '../../core/QualityAnalyzer';

export class RefactorPlanTool extends BaseTool {
  private analyzer: QualityAnalyzer;

  constructor(analyzer: QualityAnalyzer) {
    super();
    this.analyzer = analyzer;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'get_refactor_plan',
      description: 'Generate refactoring plan for ArkTS code',
      parameters: [
        {
          name: 'code',
          type: 'string',
          description: 'The ArkTS code to refactor',
          required: true
        },
        {
          name: 'filePath',
          type: 'string',
          description: 'Optional file path for context',
          required: false
        },
        {
          name: 'refactorType',
          type: 'string',
          description: 'Type of refactoring (extract, inline, rename, move)',
          required: false
        }
      ],
      returnType: 'RefactorPlan',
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
    const refactorType = parameters.refactorType ? String(parameters.refactorType) : undefined;

    try {
      const plan = await this.analyzer.getRefactorPlan(code, filePath, refactorType);
      
      return this.success({
        steps: plan.steps,
        estimatedImpact: plan.estimatedImpact,
        affectedFiles: plan.affectedFiles
      });
    } catch (error) {
      return this.error(`Refactor plan generation failed: ${(error as Error).message}`);
    }
  }
}
