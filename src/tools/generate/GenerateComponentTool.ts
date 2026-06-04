import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { CodeGenerator } from '../../core/CodeGenerator';
import { CodeContext } from '../../models/CodeContext';
import { StringUtils } from '../../utils/StringUtils';

export class GenerateComponentTool extends BaseTool {
  private generator: CodeGenerator;

  constructor(generator: CodeGenerator) {
    super();
    this.generator = generator;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'generate_component',
      description: 'Generate a reusable ArkTS component',
      parameters: [
        {
          name: 'componentName',
          type: 'string',
          description: 'Name of the component (PascalCase recommended)',
          required: true
        },
        {
          name: 'description',
          type: 'string',
          description: 'Description of the component functionality',
          required: true
        },
        {
          name: 'props',
          type: 'string',
          description: 'Component properties as JSON array',
          required: false
        },
        {
          name: 'events',
          type: 'string',
          description: 'Component events as JSON array',
          required: false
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

    const componentName = StringUtils.pascalCase(String(parameters.componentName));
    const description = String(parameters.description);
    const props = this.parseJsonParam(parameters.props as string);
    const events = this.parseJsonParam(parameters.events as string);
    const framework = String(parameters.framework || 'arkui-eTS');

    try {
      const prompt = this.buildPrompt(componentName, description, props, events, framework);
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
      return this.error(`Component generation failed: ${(error as Error).message}`);
    }
  }

  private parseJsonParam(param: string | undefined): unknown[] {
    if (!param) return [];
    try {
      return JSON.parse(param);
    } catch {
      return [];
    }
  }

  private buildPrompt(name: string, description: string, props: unknown[], events: unknown[], framework: string): string {
    let prompt = `Generate a reusable ${framework} component called ${name}.\n`;
    prompt += `Description: ${description}\n`;
    
    if (props && props.length > 0) {
      prompt += `Properties: ${JSON.stringify(props)}\n`;
    }
    
    if (events && events.length > 0) {
      prompt += `Events: ${JSON.stringify(events)}\n`;
    }
    
    prompt += 'Make it type-safe with proper ArkTS types and follow best practices.';
    return prompt;
  }
}
