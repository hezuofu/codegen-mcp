import { logger } from '../utils/Logger';
import { BaseTool, ToolMetadata } from '../tools/base/BaseTool';

export class ToolRegistry {
  private tools: Map<string, BaseTool> = new Map();

  registerTool(tool: BaseTool): void {
    const name = tool.getName();
    
    if (this.tools.has(name)) {
      logger.warn(`Tool ${name} is already registered, replacing`);
    }
    
    this.tools.set(name, tool);
    logger.debug(`Registered tool: ${name}`);
  }

  getTool(name: string): BaseTool | undefined {
    return this.tools.get(name);
  }

  getAllTools(): BaseTool[] {
    return Array.from(this.tools.values());
  }

  getToolNames(): string[] {
    return Array.from(this.tools.keys());
  }

  getToolMetadata(name: string): ToolMetadata | undefined {
    const tool = this.getTool(name);
    return tool?.getMetadata();
  }

  getAllMetadata(): ToolMetadata[] {
    return this.getAllTools().map(tool => tool.getMetadata());
  }

  async executeTool(name: string, parameters: Record<string, unknown>): Promise<unknown> {
    const tool = this.getTool(name);
    
    if (!tool) {
      throw new Error(`Tool ${name} not found`);
    }

    try {
      logger.debug(`Executing tool: ${name} with parameters: ${JSON.stringify(parameters)}`);
      const result = await tool.execute(parameters);
      logger.debug(`Tool ${name} executed successfully`);
      return result;
    } catch (error) {
      logger.error(`Tool ${name} execution failed: ${(error as Error).message}`);
      throw error;
    }
  }

  hasTool(name: string): boolean {
    return this.tools.has(name);
  }

  unregisterTool(name: string): boolean {
    return this.tools.delete(name);
  }

  clear(): void {
    this.tools.clear();
  }
}

export const toolRegistry = new ToolRegistry();
