import { logger } from '../utils/Logger';
import { configManager } from '../utils/Config';
import { FileUtils } from '../utils/FileUtils';
import { RuleLoader } from './RuleLoader';
import { RuleValidator } from './RuleValidator';
import { RuleFixer } from './RuleFixer';

export interface Rule {
  id: string;
  name: string;
  description: string;
  severity: 'error' | 'warning' | 'info';
  category: string;
  pattern: string;
  message: string;
  fix?: string;
  enabled: boolean;
}

export interface RuleViolation {
  ruleId: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  location: {
    line: number;
    column: number;
    endLine?: number;
    endColumn?: number;
  };
  fix?: string;
}

export class RuleEngine {
  private rules: Rule[] = [];
  private ruleLoader: RuleLoader;
  private ruleValidator: RuleValidator;
  private ruleFixer: RuleFixer;

  constructor() {
    this.ruleLoader = new RuleLoader();
    this.ruleValidator = new RuleValidator();
    this.ruleFixer = new RuleFixer();
  }

  async initialize(): Promise<void> {
    try {
      const rulesPath = configManager.getRulesPath();
      this.rules = await this.ruleLoader.loadRules(rulesPath);
      logger.info(`Loaded ${this.rules.length} rules`);
    } catch (error) {
      logger.error(`Failed to initialize rule engine: ${(error as Error).message}`);
      throw error;
    }
  }

  async validateCode(code: string, filePath: string): Promise<RuleViolation[]> {
    const violations: RuleViolation[] = [];
    const enabledRules = this.rules.filter(r => r.enabled);

    for (const rule of enabledRules) {
      const ruleViolations = await this.ruleValidator.validate(code, rule);
      violations.push(...ruleViolations);
    }

    return violations;
  }

  async fixViolations(code: string, violations: RuleViolation[]): Promise<string> {
    let fixedCode = code;

    for (const violation of violations) {
      if (violation.fix) {
        fixedCode = await this.ruleFixer.applyFix(fixedCode, violation);
      }
    }

    return fixedCode;
  }

  getRules(): Rule[] {
    return [...this.rules];
  }

  getRuleById(id: string): Rule | undefined {
    return this.rules.find(r => r.id === id);
  }

  enableRule(id: string): boolean {
    const rule = this.getRuleById(id);
    if (rule) {
      rule.enabled = true;
      return true;
    }
    return false;
  }

  disableRule(id: string): boolean {
    const rule = this.getRuleById(id);
    if (rule) {
      rule.enabled = false;
      return true;
    }
    return false;
  }

  async addRule(rule: Rule): Promise<void> {
    const rulesPath = configManager.getRulesPath();
    const rulePath = `${rulesPath}/custom/${rule.id}.yaml`;
    
    const yamlContent = this.ruleLoader.ruleToYaml(rule);
    FileUtils.writeFile(rulePath, yamlContent);
    
    this.rules.push(rule);
  }

  async removeRule(id: string): Promise<boolean> {
    const rulesPath = configManager.getRulesPath();
    const rulePath = `${rulesPath}/custom/${id}.yaml`;
    
    if (FileUtils.fileExists(rulePath)) {
      FileUtils.deleteFile(rulePath);
      this.rules = this.rules.filter(r => r.id !== id);
      return true;
    }
    
    return false;
  }
}

export const ruleEngine = new RuleEngine();
