import { Diagnostic, DiagnosticReport, DiagnosticSeverity, DiagnosticRange } from '../models/Diagnostic';
import { lspServerManager } from './LSPServerManager';
import { logger } from '../utils/Logger';

export class DiagnosticHandler {
  async getDiagnostics(code: string, filePath: string): Promise<DiagnosticReport> {
    const diagnostics: Diagnostic[] = [];

    try {
      const client = await lspServerManager.getClient('arkts');
      
      if (client) {
        const uri = `file://${filePath}`;
        await client.openDocument(uri);
        await client.updateDocument(uri, code, 1);
        
        const lspDiagnostics = await client.getDiagnostics(uri);
        diagnostics.push(...lspDiagnostics);
      } else {
        diagnostics.push(...this.getFallbackDiagnostics(code, filePath));
      }
    } catch (error) {
      logger.warn(`Failed to get diagnostics from LSP: ${(error as Error).message}`);
      diagnostics.push(...this.getFallbackDiagnostics(code, filePath));
    }

    return new DiagnosticReport(filePath, diagnostics);
  }

  private getFallbackDiagnostics(code: string, filePath: string): Diagnostic[] {
    const diagnostics: Diagnostic[] = [];
    const lines = code.split('\n');

    lines.forEach((line, index) => {
      if (line.includes('console.log')) {
        const startCol = line.indexOf('console.log');
        diagnostics.push(new Diagnostic({
          uri: `file://${filePath}`,
          severity: DiagnosticSeverity.Warning,
          message: 'Console statements should be removed in production code',
          code: 'BEST_PRACTICE_CONSOLE',
          range: DiagnosticRange.create(index, startCol, index, startCol + 12),
          source: 'arkts-codegen',
          suggestion: 'Remove or conditionally compile console statements'
        }));
      }

      const anyMatch = line.match(/:\s*any\s*/);
      if (anyMatch) {
        const startCol = anyMatch.index || 0;
        diagnostics.push(new Diagnostic({
          uri: `file://${filePath}`,
          severity: DiagnosticSeverity.Warning,
          message: 'Avoid using `any` type, use specific types instead',
          code: 'TYPE_SAFETY_ANY',
          range: DiagnosticRange.create(index, startCol, index, startCol + 3),
          source: 'arkts-codegen',
          suggestion: 'Replace `any` with a specific type'
        }));
      }

      if (line.length > 120) {
        diagnostics.push(new Diagnostic({
          uri: `file://${filePath}`,
          severity: DiagnosticSeverity.Information,
          message: 'Line exceeds 120 characters',
          code: 'STYLE_LINE_LENGTH',
          range: DiagnosticRange.create(index, 0, index, line.length),
          source: 'arkts-codegen',
          suggestion: 'Consider breaking this line into multiple lines'
        }));
      }
    });

    return diagnostics;
  }

  private createRange(line: number, startChar: number, endChar: number) {
    return {
      start: { line, character: startChar },
      end: { line, character: endChar }
    };
  }

  async getCodeActions(code: string, filePath: string): Promise<unknown[]> {
    try {
      const client = await lspServerManager.getClient('arkts');
      
      if (client) {
        const uri = `file://${filePath}`;
        const diagnostics = await client.getDiagnostics(uri);
        return client.getCodeActions(uri, diagnostics);
      }
    } catch (error) {
      logger.warn(`Failed to get code actions: ${(error as Error).message}`);
    }

    return [];
  }

  async formatCode(code: string, filePath: string): Promise<string> {
    try {
      const client = await lspServerManager.getClient('arkts');
      
      if (client) {
        const uri = `file://${filePath}`;
        await client.openDocument(uri);
        await client.updateDocument(uri, code, 1);
        
        const result = await client.formatDocument(uri);
        if (result && Array.isArray(result)) {
          let formatted = code;
          for (const change of result as any[]) {
            if (change.range && change.newText) {
              const lines = formatted.split('\n');
              const startLine = change.range.start.line;
              const startChar = change.range.start.character;
              const endLine = change.range.end.line;
              const endChar = change.range.end.character;
              
              if (startLine === endLine) {
                lines[startLine] = lines[startLine].substring(0, startChar) + change.newText + lines[startLine].substring(endChar);
              } else {
                const firstPart = lines[startLine].substring(0, startChar);
                const lastPart = lines[endLine].substring(endChar);
                const newLines = change.newText.split('\n');
                
                lines.splice(startLine, endLine - startLine + 1, firstPart + newLines[0], ...newLines.slice(1, -1), newLines[newLines.length - 1] + lastPart);
              }
              
              formatted = lines.join('\n');
            }
          }
          return formatted;
        }
      }
    } catch (error) {
      logger.warn(`Failed to format code: ${(error as Error).message}`);
    }

    return this.fallbackFormat(code);
  }

  private fallbackFormat(code: string): string {
    return code
      .split('\n')
      .map(line => line.trim())
      .join('\n');
  }
}

export const diagnosticHandler = new DiagnosticHandler();
