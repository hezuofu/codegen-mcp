import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { CodeGenerator } from '../../core/CodeGenerator';
import { CodeContext } from '../../models/CodeContext';

export class GeneratePageTool extends BaseTool {
  private generator: CodeGenerator;

  constructor(generator: CodeGenerator) {
    super();
    this.generator = generator;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'generate_page',
      description: 'Generate a complete page with ArkUI components',
      parameters: [
        {
          name: 'pageName',
          type: 'string',
          description: 'Name of the page to generate',
          required: true
        },
        {
          name: 'description',
          type: 'string',
          description: 'Description of the page content and layout',
          required: true
        },
        {
          name: 'framework',
          type: 'string',
          description: 'Target framework',
          required: false,
          default: 'arkui-eTS'
        },
        {
          name: 'includeNavigation',
          type: 'boolean',
          description: 'Whether to include navigation elements',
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

    const pageName = String(parameters.pageName);
    const description = String(parameters.description);
    const framework = String(parameters.framework || 'arkui-eTS');
    const includeNavigation = parameters.includeNavigation !== undefined ? Boolean(parameters.includeNavigation) : true;

    try {
      const prompt = this.buildPrompt(pageName, description, framework, includeNavigation);
      const result = await this.generator.generateCode({
        prompt,
        language: 'arkts',
        framework,
        context: CodeContext.empty(),
        constraints: {
          requireComments: true,
          followStyleGuide: true,
          maxLines: 200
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
      return this.error(`Page generation failed: ${(error as Error).message}`);
    }
  }

  private buildPrompt(pageName: string, description: string, framework: string, includeNavigation: boolean): string {
    let prompt = `Generate a complete ${framework} page called ${pageName}.\n`;
    prompt += `Page description: ${description}\n`;
    if (includeNavigation) {
      prompt += 'Include proper navigation elements and page structure.\n';
    }
    prompt += 'Use proper ArkUI components and follow HarmonyOS best practices.';
    return prompt;
  }
}
