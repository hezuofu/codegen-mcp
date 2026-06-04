import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { CodeGenerator } from '../../core/CodeGenerator';
import { CodeContext } from '../../models/CodeContext';

export class DSLConverterTool extends BaseTool {
  private generator: CodeGenerator;

  constructor(generator: CodeGenerator) {
    super();
    this.generator = generator;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'convert_dsl',
      description: 'Convert UI description DSL to ArkTS code',
      parameters: [
        {
          name: 'dsl',
          type: 'string',
          description: 'The DSL description to convert',
          required: true
        },
        {
          name: 'format',
          type: 'string',
          description: 'Input format (json, yaml, or plain text)',
          required: false,
          default: 'json'
        },
        {
          name: 'framework',
          type: 'string',
          description: 'Target framework',
          required: false,
          default: 'arkui-eTS'
        }
      ],
      returnType: 'GeneratedCode',
      category: 'generate'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const dsl = String(parameters.dsl);
    const format = String(parameters.format || 'json');
    const framework = String(parameters.framework || 'arkui-eTS');

    try {
      const prompt = this.buildPrompt(dsl, format, framework);
      const result = await this.generator.generateCode({
        prompt,
        language: 'arkts',
        framework,
        context: CodeContext.empty(),
        constraints: {
          requireComments: true,
          followStyleGuide: true
        }
      });

      return this.success({
        code: result.code,
        language: result.language,
        framework: result.framework,
        confidence: result.confidence,
        explanation: result.explanation,
        references: result.references
      });
    } catch (error) {
      return this.error(`DSL conversion failed: ${(error as Error).message}`);
    }
  }

  private buildPrompt(dsl: string, format: string, framework: string): string {
    return `Convert the following ${format} DSL to ${framework} ArkTS code:\n\n${dsl}\n\nGenerate clean, type-safe ArkTS code following HarmonyOS best practices.`;
  }
}
