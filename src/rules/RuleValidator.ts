import { Rule, RuleViolation } from './RuleEngine';

export class RuleValidator {
  async validate(code: string, rule: Rule): Promise<RuleViolation[]> {
    const violations: RuleViolation[] = [];
    
    try {
      const regex = new RegExp(rule.pattern, 'gm');
      let match;
      
      while ((match = regex.exec(code)) !== null) {
        const lines = code.substring(0, match.index).split('\n');
        const line = lines.length - 1;
        const column = lines[lines.length - 1].length;
        
        violations.push({
          ruleId: rule.id,
          message: rule.message,
          severity: rule.severity,
          location: {
            line,
            column,
            endLine: line,
            endColumn: column + match[0].length
          },
          fix: rule.fix
        });
      }
    } catch (error) {
      console.warn(`Failed to validate rule ${rule.id}: ${(error as Error).message}`);
    }
    
    return violations;
  }

  validateRules(code: string, rules: Rule[]): Promise<RuleViolation[]> {
    return Promise.all(
      rules.filter(r => r.enabled).map(rule => this.validate(code, rule))
    ).then(results => results.flat());
  }
}
