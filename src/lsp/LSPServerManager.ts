import * as child_process from 'child_process';
import * as path from 'path';
import { logger } from '../utils/Logger';
import { LSPClient } from './LSPClient';

export class LSPServerManager {
  private servers: Map<string, LSPProcess> = new Map();
  private clients: Map<string, LSPClient> = new Map();

  async startServer(language: string = 'arkts'): Promise<LSPClient | undefined> {
    const key = language.toLowerCase();
    
    if (this.servers.has(key)) {
      return this.clients.get(key);
    }

    try {
      const serverPath = this.findServerPath(language);
      if (!serverPath) {
        logger.warn(`No LSP server found for ${language}`);
        return undefined;
      }

      const socketPath = this.generateSocketPath(language);
      
      const server = child_process.spawn(serverPath, [
        '--stdio',
        '--socket=' + socketPath
      ], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      server.stdout.on('data', (data) => {
        logger.debug(`LSP stdout (${language}): ${data.toString()}`);
      });

      server.stderr.on('data', (data) => {
        logger.debug(`LSP stderr (${language}): ${data.toString()}`);
      });

      server.on('error', (error) => {
        logger.error(`LSP server error (${language}): ${error.message}`);
        this.stopServer(language);
      });

      server.on('exit', (code) => {
        logger.info(`LSP server exited (${language}) with code ${code}`);
        this.servers.delete(key);
        this.clients.delete(key);
      });

      await this.waitForServer(socketPath);

      const client = new LSPClient(socketPath);
      await client.connect();
      await client.initialize();

      this.servers.set(key, { server, socketPath });
      this.clients.set(key, client);

      logger.info(`Started LSP server for ${language}`);
      return client;
    } catch (error) {
      logger.error(`Failed to start LSP server for ${language}: ${(error as Error).message}`);
      return undefined;
    }
  }

  private findServerPath(language: string): string | undefined {
    const possiblePaths = [
      path.join(process.cwd(), 'node_modules', '.bin', `arkts-lsp`),
      path.join(process.cwd(), 'node_modules', '.bin', `arkts-lsp.cmd`),
      `/usr/local/bin/arkts-lsp`,
      `/opt/arkts/bin/arkts-lsp`
    ];

    for (const p of possiblePaths) {
      if (this.fileExists(p)) {
        return p;
      }
    }

    return undefined;
  }

  private fileExists(filePath: string): boolean {
    try {
      require('fs').accessSync(filePath);
      return true;
    } catch {
      return false;
    }
  }

  private generateSocketPath(language: string): string {
    const pid = process.pid;
    const tmpDir = process.env.TEMP || '/tmp';
    return path.join(tmpDir, `arkts-lsp-${pid}-${language}.sock`);
  }

  private async waitForServer(socketPath: string): Promise<void> {
    const maxAttempts = 10;
    const delay = 100;

    for (let i = 0; i < maxAttempts; i++) {
      if (this.fileExists(socketPath)) {
        return;
      }
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    throw new Error('LSP server failed to start within timeout');
  }

  async stopServer(language: string): Promise<void> {
    const key = language.toLowerCase();
    const client = this.clients.get(key);
    const serverInfo = this.servers.get(key);

    if (client) {
      try {
        await client.shutdown();
        await client.exit();
      } catch (error) {
        logger.warn(`Error stopping LSP client: ${(error as Error).message}`);
      }
    }

    if (serverInfo) {
      try {
        serverInfo.server.kill();
      } catch (error) {
        logger.warn(`Error killing LSP server: ${(error as Error).message}`);
      }
    }

    this.clients.delete(key);
    this.servers.delete(key);
  }

  async getClient(language: string): Promise<LSPClient | undefined> {
    const key = language.toLowerCase();
    
    let client = this.clients.get(key);
    if (client && client.isConnected()) {
      return client;
    }

    return this.startServer(language);
  }

  async stopAllServers(): Promise<void> {
    const languages = Array.from(this.servers.keys());
    await Promise.all(languages.map(lang => this.stopServer(lang)));
  }

  getServerStatus(language: string): 'running' | 'stopped' | 'unknown' {
    const key = language.toLowerCase();
    
    if (this.servers.has(key)) {
      const serverInfo = this.servers.get(key);
      if (serverInfo && !serverInfo.server.killed) {
        return 'running';
      }
    }
    
    return 'stopped';
  }
}

interface LSPProcess {
  server: child_process.ChildProcess;
  socketPath: string;
}

export const lspServerManager = new LSPServerManager();
