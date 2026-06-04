import { logger } from '../utils/Logger';
import { QualityIssue, QualityReport, DiagnosticResult, CallGraphNode, ImpactAnalysisResult, RefactorPlan, RefactorStep } from '../models/types';

export class QualityAnalyzer {
  async lintCode(code: string, filePath: string): Promise<QualityReport> {
    const issues: QualityIssue[] = [];
    
    try {
      issues.push(...this.checkCodeStyle(code, filePath));
      issues.push(...this.checkBestPractices(code, filePath));
      issues.push(...this.checkTypeSafety(code, filePath));
      
      return {
        issues,
        summary: {
          total: issues.length,
          errors: issues.filter(i => i.severity === 'error').length,
          warnings: issues.filter(i => i.severity === 'warning').length,
          infos: issues.filter(i => i.severity === 'info').length
        }
      };
    } catch (error) {
      logger.error(`Lint analysis failed: ${(error as Error).message}`);
      throw error;
    }
  }

  private checkCodeStyle(code: string, filePath: string): QualityIssue[] {
    const issues: QualityIssue[] = [];
    const lines = code.split('\n');
    
    lines.forEach((line, index) => {
      if (line.length > 120) {
        issues.push({
          id: `style-line-length-${index}`,
          severity: 'warning',
          message: 'Line exceeds 120 characters',
          location: {
            uri: `file://${filePath}`,
            range: {
              start: { line: index, character: 0 },
              end: { line: index, character: line.length }
            }
          },
          code: 'STYLE_LINE_LENGTH',
          suggestion: 'Consider breaking this line into multiple lines'
        });
      }
      
      if (/^\s+[a-z]/.test(line)) {
        issues.push({
          id: `style-indent-${index}`,
          severity: 'info',
          message: 'Consider using 4 spaces for indentation',
          location: {
            uri: `file://${filePath}`,
            range: {
              start: { line: index, character: 0 },
              end: { line: index, character: line.length }
            }
          },
          code: 'STYLE_INDENT',
          suggestion: 'Use consistent indentation'
        });
      }
    });
    
    return issues;
  }

  private checkBestPractices(code: string, filePath: string): QualityIssue[] {
    const issues: QualityIssue[] = [];
    
    if (code.includes('console.log') || code.includes('console.info')) {
      issues.push({
        id: 'best-practice-console',
        severity: 'warning',
        message: 'Console statements should be removed in production code',
        location: {
          uri: `file://${filePath}`,
          range: {
            start: { line: 0, character: 0 },
            end: { line: 0, character: 15 }
          }
        },
        code: 'BEST_PRACTICE_CONSOLE',
        suggestion: 'Remove or conditionally compile console statements'
      });
    }
    
    if (!code.includes('@Entry') && filePath.endsWith('.ets')) {
      issues.push({
        id: 'best-practice-entry',
        severity: 'info',
        message: 'Page components should have @Entry decorator',
        location: {
          uri: `file://${filePath}`,
          range: {
            start: { line: 0, character: 0 },
            end: { line: 0, character: 10 }
          }
        },
        code: 'BEST_PRACTICE_ENTRY',
        suggestion: 'Add @Entry decorator for page components'
      });
    }
    
    return issues;
  }

  private checkTypeSafety(code: string, filePath: string): QualityIssue[] {
    const issues: QualityIssue[] = [];
    
    const anyPattern = /:\s*any\s*/g;
    let match;
    while ((match = anyPattern.exec(code)) !== null) {
      issues.push({
        id: `typesafety-any-${match.index}`,
        severity: 'warning',
        message: 'Avoid using `any` type, use specific types instead',
        location: {
          uri: `file://${filePath}`,
          range: {
            start: { line: 0, character: match.index },
            end: { line: 0, character: match.index + match[0].length }
          }
        },
        code: 'TYPE_SAFETY_ANY',
        suggestion: 'Replace `any` with a specific type'
      });
    }
    
    return issues;
  }

  async fixCode(code: string, filePath: string, autoFix: boolean): Promise<{
    fixedCode: string;
    issues: QualityIssue[];
    fixesApplied: number;
    remainingIssues: QualityIssue[];
  }> {
    const report = await this.lintCode(code, filePath);
    let fixedCode = code;
    let fixesApplied = 0;
    const remainingIssues: QualityIssue[] = [];

    if (autoFix) {
      for (const issue of report.issues) {
        if (issue.fixable !== false) {
          fixedCode = this.applyFix(fixedCode, issue);
          fixesApplied++;
        } else {
          remainingIssues.push(issue);
        }
      }
    } else {
      remainingIssues.push(...report.issues);
    }

    return {
      fixedCode,
      issues: report.issues,
      fixesApplied,
      remainingIssues
    };
  }

  private applyFix(code: string, issue: QualityIssue): string {
    if (issue.code === 'STYLE_LINE_LENGTH') {
      const lines = code.split('\n');
      const lineIndex = issue.location.range.start.line;
      if (lines[lineIndex]) {
        const line = lines[lineIndex];
        const maxLength = 120;
        if (line.length > maxLength) {
          const splitIndex = line.lastIndexOf(' ', maxLength);
          if (splitIndex > 0) {
            lines[lineIndex] = line.substring(0, splitIndex);
            lines.splice(lineIndex + 1, 0, line.substring(splitIndex + 1));
          }
        }
      }
      return lines.join('\n');
    }
    
    return code;
  }

  async getDiagnostics(code: string, filePath: string): Promise<QualityIssue[]> {
    const report = await this.lintCode(code, filePath);
    return report.issues;
  }

  async checkDeprecation(code: string, targetVersion: string): Promise<{
    deprecatedAPIs: { name: string; replacement?: string; location: { line: number; column: number } }[];
    recommendations: string[];
    summary: { total: number };
  }> {
    const deprecatedAPIs = [];
    
    if (code.includes('TextInputType')) {
      deprecatedAPIs.push({
        name: 'TextInputType',
        replacement: 'InputType',
        location: { line: 0, column: 0 }
      });
    }
    
    if (code.includes('FlexDirection')) {
      deprecatedAPIs.push({
        name: 'FlexDirection',
        replacement: 'FlexAlign',
        location: { line: 0, column: 0 }
      });
    }

    return {
      deprecatedAPIs,
      recommendations: deprecatedAPIs.map(api => `Replace '${api.name}' with '${api.replacement}'`),
      summary: { total: deprecatedAPIs.length }
    };
  }

  async getCallGraph(code: string, filePath: string): Promise<{
    nodes: CallGraphNode[];
    edges: { from: string; to: string }[];
    summary: { functions: number; calls: number };
  }> {
    const nodes: CallGraphNode[] = [];
    const edges: { from: string; to: string }[] = [];
    const functionPattern = /struct\s+(\w+)/g;
    
    let match;
    while ((match = functionPattern.exec(code)) !== null) {
      nodes.push({
        id: match[1],
        name: match[1],
        type: 'class',
        location: {
          uri: `file://${filePath}`,
          range: {
            start: { line: 0, character: match.index },
            end: { line: 0, character: match.index + match[0].length }
          }
        },
        calls: [],
        calledBy: []
      });
    }

    return {
      nodes,
      edges,
      summary: { functions: nodes.length, calls: edges.length }
    };
  }

  async analyzeImpact(code: string, modifiedCode: string, filePath: string): Promise<ImpactAnalysisResult> {
    const originalLines = code.split('\n');
    const modifiedLines = modifiedCode.split('\n');
    
    let affectedLines = 0;
    originalLines.forEach((line, index) => {
      if (modifiedLines[index] !== line) {
        affectedLines++;
      }
    });

    const severity = affectedLines > 10 ? 'high' : affectedLines > 3 ? 'medium' : 'low';

    return {
      affectedNodes: [],
      affectedFiles: [filePath],
      severity,
      recommendations: severity !== 'low' ? ['Consider running tests after this change'] : []
    };
  }

  async getRefactorPlan(code: string, filePath: string, refactorType?: string): Promise<RefactorPlan> {
    const steps: RefactorStep[] = [];
    
    if (!refactorType || refactorType === 'extract') {
      steps.push({
        id: 'extract-1',
        description: 'Extract repeated code into helper functions',
        type: 'extract',
        location: {
          uri: `file://${filePath}`,
          range: {
            start: { line: 0, character: 0 },
            end: { line: 0, character: 0 }
          }
        },
        changes: []
      });
    }
    
    if (!refactorType || refactorType === 'rename') {
      steps.push({
        id: 'rename-1',
        description: 'Rename variables to follow naming conventions',
        type: 'rename',
        location: {
          uri: `file://${filePath}`,
          range: {
            start: { line: 0, character: 0 },
            end: { line: 0, character: 0 }
          }
        },
        changes: []
      });
    }

    return {
      steps,
      estimatedImpact: steps.length,
      affectedFiles: [filePath]
    };
  }
}
