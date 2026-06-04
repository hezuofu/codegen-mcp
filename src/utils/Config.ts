import * as dotenv from 'dotenv';
import * as path from 'path';

export interface Config {
  mcpServerPort: number;
  mcpServerHost: string;
  openaiApiKey: string;
  openaiApiBase: string;
  embeddingModel: string;
  docsPath: string;
  rulesPath: string;
  logLevel: string;
}

export class ConfigManager {
  private static instance: ConfigManager;
  private config!: Config;

  private constructor() {
    this.loadConfig();
  }

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): void {
    dotenv.config({ path: path.join(process.cwd(), '.env') });

    this.config = {
      mcpServerPort: this.getEnvNumber('MCP_SERVER_PORT', 8080),
      mcpServerHost: this.getEnvString('MCP_SERVER_HOST', 'localhost'),
      openaiApiKey: this.getEnvString('OPENAI_API_KEY', ''),
      openaiApiBase: this.getEnvString('OPENAI_API_BASE', 'https://api.openai.com/v1'),
      embeddingModel: this.getEnvString('EMBEDDING_MODEL', 'text-embedding-3-small'),
      docsPath: this.getEnvString('DOCS_PATH', './static/docs'),
      rulesPath: this.getEnvString('RULES_PATH', './rules'),
      logLevel: this.getEnvString('LOG_LEVEL', 'INFO')
    };
  }

  private getEnvString(key: string, defaultValue: string): string {
    const value = process.env[key];
    return value !== undefined ? value : defaultValue;
  }

  private getEnvNumber(key: string, defaultValue: number): number {
    const value = process.env[key];
    if (value !== undefined) {
      const num = parseInt(value, 10);
      return isNaN(num) ? defaultValue : num;
    }
    return defaultValue;
  }

  getConfig(): Config {
    return { ...this.config };
  }

  getServerPort(): number {
    return this.config.mcpServerPort;
  }

  getServerHost(): string {
    return this.config.mcpServerHost;
  }

  getOpenAIKey(): string {
    return this.config.openaiApiKey;
  }

  getOpenAIBase(): string {
    return this.config.openaiApiBase;
  }

  getDocsPath(): string {
    return path.resolve(this.config.docsPath);
  }

  getRulesPath(): string {
    return path.resolve(this.config.rulesPath);
  }

  getLogLevel(): string {
    return this.config.logLevel;
  }
}

export const configManager = ConfigManager.getInstance();
