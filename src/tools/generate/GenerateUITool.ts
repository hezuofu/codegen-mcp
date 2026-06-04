import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { CodeGenerator } from '../../core/CodeGenerator';
import { CodeContext } from '../../models/CodeContext';

export class GenerateUITool extends BaseTool {
  private generator: CodeGenerator;

  constructor(generator: CodeGenerator) {
    super();
    this.generator = generator;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'generate_ui',
      description: 'Generate ArkUI component code based on description',
      parameters: [
        {
          name: 'description',
          type: 'string',
          description: 'Description of the UI component to generate',
          required: true
        },
        {
          name: 'componentType',
          type: 'string',
          description: 'Type of component (e.g., Button, Text, List, Container)',
          required: false
        },
        {
          name: 'framework',
          type: 'string',
          description: 'Target framework (arkui-classic or arkui-eTS)',
          required: false,
          default: 'arkui-eTS'
        },
        {
          name: 'includeStyles',
          type: 'boolean',
          description: 'Whether to include styling code',
          required: false,
          default: true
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

    const description = String(parameters.description);
    const componentType = parameters.componentType ? String(parameters.componentType) : undefined;
    const framework = String(parameters.framework || 'arkui-eTS');
    const includeStyles = parameters.includeStyles !== undefined ? Boolean(parameters.includeStyles) : true;

    try {
      const prompt = this.buildPrompt(description, componentType, framework, includeStyles);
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
      return this.error(`UI generation failed: ${(error as Error).message}`);
    }
  }

  private buildPrompt(description: string, componentType?: string, framework?: string, includeStyles?: boolean): string {
    let prompt = `Generate an ArkTS ${framework || 'arkui-eTS'} component.\n`;
    if (componentType) {
      prompt += `Component type: ${componentType}\n`;
    }
    prompt += `Description: ${description}\n`;
    if (includeStyles) {
      prompt += 'Include styling with proper ArkUI styles.\n';
    }
    prompt += 'Follow HarmonyOS development best practices.';
    return prompt;
  }
}
