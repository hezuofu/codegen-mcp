import { logger } from '../utils/Logger';
import { FileUtils } from '../utils/FileUtils';
import { Rule } from './RuleEngine';

export class RuleLoader {
  async loadRules(basePath: string): Promise<Rule[]> {
    const rules: Rule[] = [];
    
    const globalPath = `${basePath}/global.yaml`;
    if (FileUtils.fileExists(globalPath)) {
      const globalRules = await this.loadFromYaml(globalPath);
      rules.push(...globalRules);
    }

    const customPath = `${basePath}/custom`;
    if (FileUtils.directoryExists(customPath)) {
      const customFiles = FileUtils.listFiles(customPath, 'yaml');
      for (const file of customFiles) {
        const customRules = await this.loadFromYaml(file);
        rules.push(...customRules);
      }
    }

    return rules;
  }

  private async loadFromYaml(filePath: string): Promise<Rule[]> {
    try {
      const content = FileUtils.readFile(filePath);
      return this.parseYaml(content);
    } catch (error) {
      logger.warn(`Failed to load rules from ${filePath}: ${(error as Error).message}`);
      return [];
    }
  }

  private parseYaml(content: string): Rule[] {
    const rules: Rule[] = [];
    const lines = content.split('\n');
    
    let currentRule: Partial<Rule> = {};
    let inRule = false;

    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('- ')) {
        if (inRule && currentRule.id) {
          rules.push(this.completeRule(currentRule as Rule));
        }
        inRule = true;
        currentRule = { id: trimmed.substring(2) };
      } else if (inRule && trimmed.includes(':')) {
        const [key, value] = trimmed.split(':', 2);
        const cleanKey = key.trim();
        const cleanValue = value ? value.trim() : '';
        
        switch (cleanKey) {
          case 'name':
            currentRule.name = cleanValue;
            break;
          case 'description':
            currentRule.description = cleanValue;
            break;
          case 'severity':
            currentRule.severity = cleanValue as Rule['severity'];
            break;
          case 'category':
            currentRule.category = cleanValue;
            break;
          case 'pattern':
            currentRule.pattern = cleanValue;
            break;
          case 'message':
            currentRule.message = cleanValue;
            break;
          case 'fix':
            currentRule.fix = cleanValue;
            break;
          case 'enabled':
            currentRule.enabled = cleanValue === 'true';
            break;
        }
      }
    }

    if (inRule && currentRule.id) {
      rules.push(this.completeRule(currentRule as Rule));
    }

    return rules;
  }

  private completeRule(rule: Rule): Rule {
    return {
      ...rule,
      severity: rule.severity || 'warning',
      category: rule.category || 'general',
      enabled: rule.enabled !== undefined ? rule.enabled : true
    };
  }

  ruleToYaml(rule: Rule): string {
    const lines = [
      `- ${rule.id}`,
      `  name: ${rule.name}`,
      `  description: ${rule.description}`,
      `  severity: ${rule.severity}`,
      `  category: ${rule.category}`,
      `  pattern: ${rule.pattern}`,
      `  message: ${rule.message}`
    ];
    
    if (rule.fix) {
      lines.push(`  fix: ${rule.fix}`);
    }
    
    lines.push(`  enabled: ${rule.enabled}`);
    
    return lines.join('\n');
  }
}
