import { Logger, logger } from '../../utils/Logger';

export interface ToolMetadata {
  name: string;
  description: string;
  parameters: ToolParameter[];
  returnType: string;
  category: string;
}

export interface ToolParameter {
  name: string;
  type: string;
  description: string;
  required: boolean;
  default?: unknown;
}

export interface ToolResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export abstract class BaseTool {
  protected logger: Logger;

  constructor() {
    this.logger = logger;
  }

  abstract getMetadata(): ToolMetadata;

  abstract execute(parameters: Record<string, unknown>): Promise<ToolResult>;

  getName(): string {
    return this.getMetadata().name;
  }

  getDescription(): string {
    return this.getMetadata().description;
  }

  validateParameters(parameters: Record<string, unknown>): { valid: boolean; errors: string[] } {
    const metadata = this.getMetadata();
    const errors: string[] = [];

    for (const param of metadata.parameters) {
      const value = parameters[param.name];
      
      if (param.required && (value === undefined || value === null)) {
        errors.push(`Missing required parameter: ${param.name}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  protected success<T = unknown>(data?: T, message?: string): ToolResult<T> {
    return {
      success: true,
      data,
      message
    };
  }

  protected error(message: string): ToolResult {
    this.logger.error(`Tool ${this.getName()} error: ${message}`);
    return {
      success: false,
      error: message
    };
  }
}
