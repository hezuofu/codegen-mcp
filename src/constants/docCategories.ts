export enum DocCategory {
  ARKTS = 'arkts',
  ARKUI = 'arkui',
  STATE_MGMT = 'state-mgmt',
  API = 'api',
  FRAMEWORK = 'framework',
  TOOLS = 'tools',
  BEST_PRACTICES = 'best-practices',
  TUTORIALS = 'tutorials'
}

export interface CategoryInfo {
  id: DocCategory;
  name: string;
  description: string;
  icon?: string;
}

export const docCategories: Record<DocCategory, CategoryInfo> = {
  [DocCategory.ARKTS]: {
    id: DocCategory.ARKTS,
    name: 'ArkTS',
    description: 'ArkTS programming language documentation',
    icon: '📝'
  },
  [DocCategory.ARKUI]: {
    id: DocCategory.ARKUI,
    name: 'ArkUI',
    description: 'ArkUI component framework documentation',
    icon: '🎨'
  },
  [DocCategory.STATE_MGMT]: {
    id: DocCategory.STATE_MGMT,
    name: 'State Management',
    description: 'State management patterns and APIs',
    icon: '⚙️'
  },
  [DocCategory.API]: {
    id: DocCategory.API,
    name: 'API Reference',
    description: 'HarmonyOS API documentation',
    icon: '📚'
  },
  [DocCategory.FRAMEWORK]: {
    id: DocCategory.FRAMEWORK,
    name: 'Framework',
    description: 'HarmonyOS framework documentation',
    icon: '🏗️'
  },
  [DocCategory.TOOLS]: {
    id: DocCategory.TOOLS,
    name: 'Tools',
    description: 'Development tools and utilities',
    icon: '🛠️'
  },
  [DocCategory.BEST_PRACTICES]: {
    id: DocCategory.BEST_PRACTICES,
    name: 'Best Practices',
    description: 'Recommended development practices',
    icon: '✅'
  },
  [DocCategory.TUTORIALS]: {
    id: DocCategory.TUTORIALS,
    name: 'Tutorials',
    description: 'Step-by-step guides and tutorials',
    icon: '📖'
  }
};

export const categoryPaths: Record<DocCategory, string> = {
  [DocCategory.ARKTS]: 'arkts',
  [DocCategory.ARKUI]: 'arkui',
  [DocCategory.STATE_MGMT]: 'state-mgmt',
  [DocCategory.API]: 'api',
  [DocCategory.FRAMEWORK]: 'framework',
  [DocCategory.TOOLS]: 'tools',
  [DocCategory.BEST_PRACTICES]: 'best-practices',
  [DocCategory.TUTORIALS]: 'tutorials'
};

export function getCategoryInfo(category: string): CategoryInfo | undefined {
  return docCategories[category as DocCategory];
}

export function listCategories(): CategoryInfo[] {
  return Object.values(docCategories);
}

export function isValidCategory(category: string): boolean {
  return Object.keys(docCategories).includes(category);
}
