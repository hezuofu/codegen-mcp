export class StringUtils {
  static isEmpty(str: string | null | undefined): boolean {
    return str === null || str === undefined || str.trim() === '';
  }

  static isBlank(str: string | null | undefined): boolean {
    return this.isEmpty(str);
  }

  static trimToNull(str: string | null | undefined): string | null {
    if (this.isEmpty(str)) {
      return null;
    }
    return str!.trim();
  }

  static trimToEmpty(str: string | null | undefined): string {
    if (this.isEmpty(str)) {
      return '';
    }
    return str!.trim();
  }

  static capitalize(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  static uncapitalize(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    return str.charAt(0).toLowerCase() + str.slice(1);
  }

  static camelCase(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    const words = str.split(/[^a-zA-Z0-9]+/).filter(w => w.length > 0);
    if (words.length === 0) {
      return '';
    }
    return words[0].toLowerCase() + words.slice(1).map(w => this.capitalize(w)).join('');
  }

  static pascalCase(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    const words = str.split(/[^a-zA-Z0-9]+/).filter(w => w.length > 0);
    return words.map(w => this.capitalize(w)).join('');
  }

  static kebabCase(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    const words = str.split(/[^a-zA-Z0-9]+/).filter(w => w.length > 0);
    return words.join('-').toLowerCase();
  }

  static snakeCase(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    const words = str.split(/[^a-zA-Z0-9]+/).filter(w => w.length > 0);
    return words.join('_').toLowerCase();
  }

  static truncate(str: string, maxLength: number, suffix: string = '...'): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    if (str.length <= maxLength) {
      return str;
    }
    return str.substring(0, maxLength - suffix.length) + suffix;
  }

  static padStart(str: string, length: number, padChar: string = ' '): string {
    if (this.isEmpty(str)) {
      return padChar.repeat(length);
    }
    return str.padStart(length, padChar);
  }

  static padEnd(str: string, length: number, padChar: string = ' '): string {
    if (this.isEmpty(str)) {
      return padChar.repeat(length);
    }
    return str.padEnd(length, padChar);
  }

  static contains(str: string, search: string): boolean {
    if (this.isEmpty(str) || this.isEmpty(search)) {
      return false;
    }
    return str.includes(search);
  }

  static containsIgnoreCase(str: string, search: string): boolean {
    if (this.isEmpty(str) || this.isEmpty(search)) {
      return false;
    }
    return str.toLowerCase().includes(search.toLowerCase());
  }

  static startsWithIgnoreCase(str: string, prefix: string): boolean {
    if (this.isEmpty(str) || this.isEmpty(prefix)) {
      return false;
    }
    return str.toLowerCase().startsWith(prefix.toLowerCase());
  }

  static endsWithIgnoreCase(str: string, suffix: string): boolean {
    if (this.isEmpty(str) || this.isEmpty(suffix)) {
      return false;
    }
    return str.toLowerCase().endsWith(suffix.toLowerCase());
  }

  static replaceAll(str: string, search: string, replace: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    return str.split(search).join(replace);
  }

  static escapeHtml(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return str.replace(/[&<>"']/g, m => map[m]);
  }

  static unescapeHtml(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    const map: Record<string, string> = {
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&quot;': '"',
      '&#039;': "'"
    };
    return str.replace(/&[a-z]+;/gi, m => map[m] || m);
  }

  static countOccurrences(str: string, search: string): number {
    if (this.isEmpty(str) || this.isEmpty(search)) {
      return 0;
    }
    let count = 0;
    let index = 0;
    while ((index = str.indexOf(search, index)) !== -1) {
      count++;
      index += search.length;
    }
    return count;
  }

  static removeWhitespace(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    return str.replace(/\s+/g, '');
  }

  static normalizeWhitespace(str: string): string {
    if (this.isEmpty(str)) {
      return str || '';
    }
    return str.replace(/\s+/g, ' ').trim();
  }

  static generateId(length: number = 16): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  static formatTemplate(template: string, params: Record<string, string>): string {
    if (this.isEmpty(template)) {
      return template || '';
    }
    return template.replace(/\{(\w+)\}/g, (_, key) => params[key] || '');
  }
}
