import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { IntelligentQA } from '../../core/IntelligentQA';

export class BatchAskTool extends BaseTool {
  private qa: IntelligentQA;

  constructor(qa: IntelligentQA) {
    super();
    this.qa = qa;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'batch_ask',
      description: 'Ask multiple questions in batch',
      parameters: [
        {
          name: 'questions',
          type: 'string',
          description: 'JSON array of questions',
          required: true
        },
        {
          name: 'context',
          type: 'string',
          description: 'Shared context for all questions',
          required: false
        }
      ],
      returnType: 'BatchAskResponse',
      category: 'qa'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const questionsJson = String(parameters.questions);
    const context = parameters.context ? String(parameters.context) : undefined;

    try {
      const questions = JSON.parse(questionsJson) as string[];
      
      const result = await this.qa.batchAsk({
        questions,
        context
      });
      
      return this.success({
        answers: result.answers
      });
    } catch (error) {
      return this.error(`Batch QA failed: ${(error as Error).message}`);
    }
  }
}
