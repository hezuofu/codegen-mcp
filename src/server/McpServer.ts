import * as http from 'http';
import { logger } from '../utils/Logger';
import { configManager } from '../utils/Config';
import { toolRegistry } from './ToolRegistry';
import { contextManager } from './ContextManager';
import { DocumentRetriever } from '../core/DocumentRetriever';
import { CodeGenerator } from '../core/CodeGenerator';
import { QualityAnalyzer } from '../core/QualityAnalyzer';
import { IntelligentQA } from '../core/IntelligentQA';
import { SearchDocsTool } from '../tools/docs/SearchDocsTool';
import { ReadDocTool } from '../tools/docs/ReadDocTool';
import { ListTopicsTool } from '../tools/docs/ListTopicsTool';
import { GenerateUITool } from '../tools/generate/GenerateUITool';
import { GeneratePageTool } from '../tools/generate/GeneratePageTool';
import { GenerateComponentTool } from '../tools/generate/GenerateComponentTool';
import { DSLConverterTool } from '../tools/generate/DSLConverterTool';
import { LintCheckTool } from '../tools/quality/LintCheckTool';
import { FixCodeTool } from '../tools/quality/FixCodeTool';
import { DiagnosticTool } from '../tools/quality/DiagnosticTool';
import { DeprecationCheckTool } from '../tools/quality/DeprecationCheckTool';
import { CallGraphTool } from '../tools/analysis/CallGraphTool';
import { ImpactAnalysisTool } from '../tools/analysis/ImpactAnalysisTool';
import { RefactorPlanTool } from '../tools/analysis/RefactorPlanTool';
import { AskAITool } from '../tools/qa/AskAITool';
import { BatchAskTool } from '../tools/qa/BatchAskTool';

export class McpServer {
  private server: http.Server | undefined;
  private documentRetriever: DocumentRetriever;
  private codeGenerator: CodeGenerator;
  private qualityAnalyzer: QualityAnalyzer;
  private intelligentQA: IntelligentQA;

  constructor() {
    this.documentRetriever = new DocumentRetriever();
    this.codeGenerator = new CodeGenerator(this.documentRetriever);
    this.qualityAnalyzer = new QualityAnalyzer();
    this.intelligentQA = new IntelligentQA(this.documentRetriever);
  }

  async initialize(): Promise<void> {
    await this.documentRetriever.initialize();
    this.registerTools();
  }

  private registerTools(): void {
    toolRegistry.registerTool(new SearchDocsTool(this.documentRetriever));
    toolRegistry.registerTool(new ReadDocTool(this.documentRetriever));
    toolRegistry.registerTool(new ListTopicsTool(this.documentRetriever));
    toolRegistry.registerTool(new GenerateUITool(this.codeGenerator));
    toolRegistry.registerTool(new GeneratePageTool(this.codeGenerator));
    toolRegistry.registerTool(new GenerateComponentTool(this.codeGenerator));
    toolRegistry.registerTool(new DSLConverterTool(this.codeGenerator));
    toolRegistry.registerTool(new LintCheckTool(this.qualityAnalyzer));
    toolRegistry.registerTool(new FixCodeTool(this.qualityAnalyzer));
    toolRegistry.registerTool(new DiagnosticTool(this.qualityAnalyzer));
    toolRegistry.registerTool(new DeprecationCheckTool(this.qualityAnalyzer));
    toolRegistry.registerTool(new CallGraphTool(this.qualityAnalyzer));
    toolRegistry.registerTool(new ImpactAnalysisTool(this.qualityAnalyzer));
    toolRegistry.registerTool(new RefactorPlanTool(this.qualityAnalyzer));
    toolRegistry.registerTool(new AskAITool(this.intelligentQA));
    toolRegistry.registerTool(new BatchAskTool(this.intelligentQA));
    
    logger.info(`Registered ${toolRegistry.getToolNames().length} tools`);
  }

  async start(): Promise<void> {
    await this.initialize();

    const port = configManager.getServerPort();
    const host = configManager.getServerHost();

    this.server = http.createServer((req, res) => {
      this.handleRequest(req, res);
    });

    this.server.listen(port, host, () => {
      logger.info(`MCP Server running on http://${host}:${port}`);
    });

    this.server.on('error', (error) => {
      logger.error(`Server error: ${(error as Error).message}`);
    });
  }

  private async handleRequest(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    try {
      const { method, url } = req;
      
      if (method === 'GET' && url === '/') {
        this.handleRoot(req, res);
      } else if (method === 'GET' && url === '/tools') {
        this.handleListTools(req, res);
      } else if (method === 'GET' && url?.startsWith('/tools/')) {
        this.handleGetTool(req, res);
      } else if (method === 'POST' && url === '/execute') {
        this.handleExecute(req, res);
      } else if (method === 'GET' && url === '/health') {
        this.handleHealth(req, res);
      } else {
        this.handleNotFound(req, res);
      }
    } catch (error) {
      logger.error(`Request handling error: ${(error as Error).message}`);
      this.sendError(res, 500, (error as Error).message);
    }
  }

  private handleRoot(_req: http.IncomingMessage, res: http.ServerResponse): void {
    res.writeHead(200);
    res.end(JSON.stringify({
      name: 'arkts-codegen-mcp',
      version: '1.0.0',
      description: 'ArkTS Code Generation MCP Server',
      tools: toolRegistry.getToolNames(),
      endpoints: {
        '/': 'Home',
        '/tools': 'List all tools',
        '/tools/{name}': 'Get tool metadata',
        '/execute': 'Execute a tool',
        '/health': 'Health check'
      }
    }));
  }

  private handleListTools(_req: http.IncomingMessage, res: http.ServerResponse): void {
    const metadata = toolRegistry.getAllMetadata();
    res.writeHead(200);
    res.end(JSON.stringify(metadata));
  }

  private handleGetTool(req: http.IncomingMessage, res: http.ServerResponse): void {
    const toolName = req.url?.replace('/tools/', '');
    
    if (!toolName) {
      this.sendError(res, 400, 'Tool name is required');
      return;
    }

    const metadata = toolRegistry.getToolMetadata(toolName);
    
    if (!metadata) {
      this.sendError(res, 404, `Tool ${toolName} not found`);
      return;
    }

    res.writeHead(200);
    res.end(JSON.stringify(metadata));
  }

  private async handleExecute(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(body);
        
        if (!payload.tool_name) {
          this.sendError(res, 400, 'tool_name is required');
          return;
        }

        const toolName = payload.tool_name;
        const parameters = payload.parameters || {};

        const result = await toolRegistry.executeTool(toolName, parameters);
        
        res.writeHead(200);
        res.end(JSON.stringify(result));
      } catch (error) {
        logger.error(`Execute error: ${(error as Error).message}`);
        this.sendError(res, 500, (error as Error).message);
      }
    });
  }

  private handleHealth(_req: http.IncomingMessage, res: http.ServerResponse): void {
    res.writeHead(200);
    res.end(JSON.stringify({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      tools: toolRegistry.getToolNames().length,
      sessions: contextManager.getSessionCount()
    }));
  }

  private handleNotFound(_req: http.IncomingMessage, res: http.ServerResponse): void {
    this.sendError(res, 404, 'Endpoint not found');
  }

  private sendError(res: http.ServerResponse, statusCode: number, message: string): void {
    res.writeHead(statusCode);
    res.end(JSON.stringify({
      error: {
        code: statusCode,
        message
      }
    }));
  }

  async stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          logger.info('MCP Server stopped');
          contextManager.shutdown();
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
