import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { IntelligentQA } from '../../core/IntelligentQA';

export class AskAITool extends BaseTool {
  private qa: IntelligentQA;

  constructor(qa: IntelligentQA) {
    super();
    this.qa = qa;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'ask_ai',
      description: 'Ask questions about ArkTS, ArkUI, and HarmonyOS development',
      parameters: [
        {
          name: 'question',
          type: 'string',
          description: 'The question to ask',
          required: true
        },
        {
          name: 'context',
          type: 'string',
          description: 'Optional context for the question',
          required: false
        },
        {
          name: 'includeReferences',
          type: 'boolean',
          description: 'Include documentation references in answer',
          required: false,
          default: true
        }
      ],
      returnType: 'AskResponse',
      category: 'qa'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const question = String(parameters.question);
    const context = parameters.context ? String(parameters.context) : undefined;
    const includeReferences = parameters.includeReferences !== undefined ? Boolean(parameters.includeReferences) : true;

    try {
      const result = await this.qa.ask({
        question,
        context,
        includeReferences
      });
      
      return this.success({
        answer: result.answer,
        confidence: result.confidence,
        references: result.references,
        thinking: result.thinking
      });
    } catch (error) {
      return this.error(`QA failed: ${(error as Error).message}`);
    }
  }
}
