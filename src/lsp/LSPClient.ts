import * as net from 'net';
import * as path from 'path';
import { logger } from '../utils/Logger';
import { Diagnostic, DiagnosticSeverity, DiagnosticRange, DiagnosticPosition } from '../models/Diagnostic';

export interface LSPRequest {
  jsonrpc: string;
  id: number;
  method: string;
  params?: Record<string, unknown>;
}

export interface LSPResponse {
  jsonrpc: string;
  id: number;
  result?: unknown;
  error?: LSPError;
}

export interface LSPError {
  code: number;
  message: string;
}

export interface LSPCodeAction {
  title: string;
  kind?: string;
  diagnostics?: Diagnostic[];
  edit?: Record<string, unknown>;
}

export class LSPClient {
  private socket?: net.Socket;
  private serverPath: string;
  private requestId: number = 0;
  private pendingRequests: Map<number, (response: LSPResponse) => void> = new Map();

  constructor(serverPath: string) {
    this.serverPath = serverPath;
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = net.connect({ path: this.serverPath }, () => {
        logger.info('Connected to LSP server');
        this.setupMessageHandler();
        resolve();
      });

      this.socket.on('error', (error) => {
        logger.error(`LSP connection error: ${error.message}`);
        reject(error);
      });

      this.socket.on('close', () => {
        logger.info('LSP connection closed');
      });
    });
  }

  private setupMessageHandler(): void {
    if (!this.socket) return;

    let buffer = '';
    this.socket.on('data', (data) => {
      buffer += data.toString();
      
      while (true) {
        const headerEnd = buffer.indexOf('\r\n\r\n');
        if (headerEnd === -1) break;

        const header = buffer.substring(0, headerEnd);
        const contentLengthMatch = header.match(/Content-Length: (\d+)/);
        if (!contentLengthMatch) {
          buffer = buffer.substring(headerEnd + 4);
          continue;
        }

        const contentLength = parseInt(contentLengthMatch[1], 10);
        const contentStart = headerEnd + 4;
        
        if (buffer.length < contentStart + contentLength) {
          break;
        }

        const content = buffer.substring(contentStart, contentStart + contentLength);
        buffer = buffer.substring(contentStart + contentLength);

        try {
          const message = JSON.parse(content);
          this.handleMessage(message);
        } catch (error) {
          logger.error(`Failed to parse LSP message: ${(error as Error).message}`);
        }
      }
    });
  }

  private handleMessage(message: LSPResponse): void {
    if (message.id !== undefined) {
      const callback = this.pendingRequests.get(message.id);
      if (callback) {
        callback(message);
        this.pendingRequests.delete(message.id);
      }
    }
  }

  private sendRequest(request: LSPRequest): Promise<LSPResponse> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Not connected to LSP server'));
        return;
      }

      this.pendingRequests.set(request.id, (response) => {
        if (response.error) {
          reject(new Error(response.error.message));
        } else {
          resolve(response);
        }
      });

      const json = JSON.stringify(request);
      const header = `Content-Length: ${json.length}\r\n\r\n`;
      this.socket.write(header + json);
    });
  }

  private nextId(): number {
    return ++this.requestId;
  }

  async initialize(): Promise<unknown> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'initialize',
      params: {
        processId: process.pid,
        rootUri: `file://${process.cwd()}`,
        capabilities: {
          textDocument: {
            synchronization: {
              dynamicRegistration: true,
              willSave: true,
              willSaveWaitUntil: true,
              didSave: true
            },
            completion: {
              dynamicRegistration: true,
              completionItem: {
                snippetSupport: true
              }
            },
            hover: {
              dynamicRegistration: true
            },
            signatureHelp: {
              dynamicRegistration: true
            },
            definition: {
              dynamicRegistration: true
            },
            references: {
              dynamicRegistration: true
            },
            documentHighlight: {
              dynamicRegistration: true
            },
            documentSymbol: {
              dynamicRegistration: true
            },
            codeAction: {
              dynamicRegistration: true
            },
            codeLens: {
              dynamicRegistration: true
            },
            formatting: {
              dynamicRegistration: true
            },
            rangeFormatting: {
              dynamicRegistration: true
            },
            rename: {
              dynamicRegistration: true
            }
          },
          workspace: {
            workspaceFolders: {
              supported: true,
              changeNotifications: true
            }
          }
        }
      }
    };

    const response = await this.sendRequest(request);
    return response.result;
  }

  async shutdown(): Promise<void> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'shutdown'
    };

    await this.sendRequest(request);
  }

  async exit(): Promise<void> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'exit'
    };

    await this.sendRequest(request);
    this.socket?.destroy();
  }

  async openDocument(uri: string, languageId: string = 'arkts'): Promise<void> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'textDocument/didOpen',
      params: {
        textDocument: {
          uri,
          languageId,
          version: 1,
          text: ''
        }
      }
    };

    await this.sendRequest(request);
  }

  async updateDocument(uri: string, text: string, version: number): Promise<void> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'textDocument/didChange',
      params: {
        textDocument: {
          uri,
          version
        },
        contentChanges: [{ text }]
      }
    };

    await this.sendRequest(request);
  }

  async getDiagnostics(uri: string): Promise<Diagnostic[]> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'textDocument/diagnostic',
      params: {
        textDocument: { uri }
      }
    };

    const response = await this.sendRequest(request);
    const result = response.result as { items: unknown[] } | undefined;
    
    if (!result?.items) {
      return [];
    }

    return result.items.map(item => this.convertToDiagnostic(item as Record<string, unknown>, uri));
  }

  private convertToDiagnostic(item: Record<string, unknown>, uri: string): Diagnostic {
    const range = item.range as Record<string, unknown>;
    const start = range?.start as Record<string, unknown>;
    const end = range?.end as Record<string, unknown>;

    return new Diagnostic({
      uri,
      severity: (item.severity as number) || DiagnosticSeverity.Error,
      message: String(item.message || ''),
      code: item.code ? String(item.code) : undefined,
      range: DiagnosticRange.create(
        start?.line as number || 0,
        start?.character as number || 0,
        end?.line as number || 0,
        end?.character as number || 0
      ),
      source: item.source ? String(item.source) : undefined
    });
  }

  async getCodeActions(uri: string, diagnostics: Diagnostic[]): Promise<LSPCodeAction[]> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'textDocument/codeAction',
      params: {
        textDocument: { uri },
        range: {
          start: { line: 0, character: 0 },
          end: { line: 0, character: 0 }
        },
        context: {
          diagnostics: diagnostics.map(d => ({
            range: d.range.toJSON(),
            severity: d.severity,
            code: d.code,
            source: d.source,
            message: d.message
          }))
        }
      }
    };

    const response = await this.sendRequest(request);
    return (response.result as LSPCodeAction[]) || [];
  }

  async formatDocument(uri: string): Promise<unknown> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'textDocument/formatting',
      params: {
        textDocument: { uri },
        options: {
          tabSize: 4,
          insertSpaces: true
        }
      }
    };

    const response = await this.sendRequest(request);
    return response.result;
  }

  async getCompletions(uri: string, line: number, character: number): Promise<unknown> {
    const request: LSPRequest = {
      jsonrpc: '2.0',
      id: this.nextId(),
      method: 'textDocument/completion',
      params: {
        textDocument: { uri },
        position: { line, character }
      }
    };

    const response = await this.sendRequest(request);
    return response.result;
  }

  isConnected(): boolean {
    return this.socket !== undefined && !this.socket.destroyed;
  }
}
