import { RuleViolation } from './RuleEngine';

export class RuleFixer {
  async applyFix(code: string, violation: RuleViolation): Promise<string> {
    if (!violation.fix) {
      return code;
    }

    const lines = code.split('\n');
    const { line, column, endLine, endColumn } = violation.location;
    
    if (line === endLine) {
      const targetLine = lines[line];
      if (targetLine) {
        lines[line] = targetLine.substring(0, column) + violation.fix + targetLine.substring(endColumn || column);
      }
    } else {
      let fixedContent = '';
      for (let i = line; i <= (endLine || line); i++) {
        if (i === line) {
          fixedContent += lines[i].substring(0, column);
        } else if (i === (endLine || line)) {
          fixedContent += lines[i].substring(endColumn || 0);
        }
      }
      
      lines.splice(line, (endLine || line) - line + 1, fixedContent);
    }

    return lines.join('\n');
  }

  async applyFixes(code: string, violations: RuleViolation[]): Promise<string> {
    let fixedCode = code;
    
    const sortedViolations = [...violations].sort((a, b) => {
      if (a.location.line !== b.location.line) {
        return b.location.line - a.location.line;
      }
      return b.location.column - a.location.column;
    });

    for (const violation of sortedViolations) {
      fixedCode = await this.applyFix(fixedCode, violation);
    }

    return fixedCode;
  }
}
