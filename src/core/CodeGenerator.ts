import { logger } from '../utils/Logger';
import { configManager } from '../utils/Config';
import { DocumentRetriever } from './DocumentRetriever';
import { CodeGenerationRequest, CodeGenerationResponse, DocumentReference } from '../models/types';

interface ComponentTemplate {
  name: string;
  keywords: string[];
  generate: (props: ComponentProps) => string[];
}

interface ComponentProps {
  name: string;
  label?: string;
  placeholder?: string;
  width?: string;
  height?: string;
  backgroundColor?: string;
  fontColor?: string;
  fontSize?: number;
  hasState?: boolean;
  events?: string[];
  children?: string[];
}

export class CodeGenerator {
  private retriever: DocumentRetriever;
  private componentTemplates: ComponentTemplate[];

  constructor(retriever: DocumentRetriever) {
    this.retriever = retriever;
    this.componentTemplates = this.initializeTemplates();
  }

  private initializeTemplates(): ComponentTemplate[] {
    return [
      {
        name: 'Button',
        keywords: ['button', 'btn', 'click', 'submit', '确认', '点击', '按钮'],
        generate: this.generateButton.bind(this)
      },
      {
        name: 'TextField',
        keywords: ['input', 'textfield', 'text input', '输入框', '表单', '输入'],
        generate: this.generateTextField.bind(this)
      },
      {
        name: 'Text',
        keywords: ['text', 'label', '标题', '文字'],
        generate: this.generateText.bind(this)
      },
      {
        name: 'Image',
        keywords: ['image', 'picture', '图片', '图标'],
        generate: this.generateImage.bind(this)
      },
      {
        name: 'List',
        keywords: ['list', 'recycler', '列表', 'items'],
        generate: this.generateList.bind(this)
      },
      {
        name: 'Slider',
        keywords: ['slider', 'range', '滑块', '进度条'],
        generate: this.generateSlider.bind(this)
      },
      {
        name: 'Switch',
        keywords: ['switch', 'toggle', '开关'],
        generate: this.generateSwitch.bind(this)
      },
      {
        name: 'Progress',
        keywords: ['progress', 'loading', '进度'],
        generate: this.generateProgress.bind(this)
      },
      {
        name: 'Column',
        keywords: ['column', 'vertical', '垂直布局'],
        generate: this.generateColumn.bind(this)
      },
      {
        name: 'Row',
        keywords: ['row', 'horizontal', '水平布局'],
        generate: this.generateRow.bind(this)
      },
      {
        name: 'Stack',
        keywords: ['stack', 'overlay', '层叠'],
        generate: this.generateStack.bind(this)
      }
    ];
  }

  async generateCode(request: CodeGenerationRequest): Promise<CodeGenerationResponse> {
    const { prompt, language = 'arkts', framework = 'arkui-eTS', context, constraints } = request;

    try {
      const references = await this.retriever.search(prompt, undefined, 3);
      const referenceList = references.map(doc => doc.toReference());

      const generatedCode = this.generateCodeFromPrompt(prompt, framework, constraints);

      return {
        code: generatedCode,
        language,
        framework,
        confidence: 0.85,
        explanation: 'Generated ArkTS code based on the provided description',
        references: referenceList
      };
    } catch (error) {
      logger.error(`Code generation failed: ${(error as Error).message}`);
      throw error;
    }
  }

  private generateCodeFromPrompt(prompt: string, framework: string, constraints?: { maxLines?: number; requireComments?: boolean; followStyleGuide?: boolean; useLatestAPIs?: boolean }): string {
    const lines: string[] = [];
    
    if (constraints?.requireComments) {
      lines.push(`// Generated based on: ${prompt}`);
      lines.push('// Framework: ' + framework);
      lines.push('');
    }

    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('page')) {
      return this.generatePage(prompt, constraints);
    }

    const hasSpecificType = this.hasSpecificComponentType(prompt);
    const matchedTemplate = this.findMatchingTemplate(prompt);

    if (matchedTemplate) {
      const props = this.extractProps(prompt);
      return lines.concat(matchedTemplate.generate(props)).join('\n');
    }

    if ((lowerPrompt.includes('component') || lowerPrompt.includes('struct')) && !hasSpecificType) {
      return this.generateComponent(prompt, constraints);
    }

    return this.generateDefaultComponent(prompt, constraints);
  }
  
  private hasSpecificComponentType(prompt: string): boolean {
    const lowerPrompt = prompt.toLowerCase();
    const componentTypes = [
      'button', 'btn', 'click', 'submit', '确认', '点击', '按钮',
      'text', 'label', '标题', '文字',
      'input', 'textfield', '输入框', '表单', '输入',
      'image', 'picture', '图片', '图标',
      'list', 'recycler', '列表',
      'slider', 'range', '滑块', '进度条',
      'switch', 'toggle', '开关',
      'progress', 'loading', '进度',
      'column', 'vertical', '垂直布局',
      'row', 'horizontal', '水平布局',
      'stack', 'overlay', '层叠'
    ];
    return componentTypes.some(type => {
      if (/[\u4e00-\u9fa5]/.test(type)) {
        return prompt.includes(type);
      } else {
        return lowerPrompt.includes(type.toLowerCase());
      }
    });
  }
  
  private findMatchingTemplate(prompt: string): ComponentTemplate | undefined {
    const lowerPrompt = prompt.toLowerCase();
    
    for (const template of this.componentTemplates) {
      for (const keyword of template.keywords) {
        if (/[\u4e00-\u9fa5]/.test(keyword)) {
          if (prompt.includes(keyword)) {
            return template;
          }
        } else {
          if (lowerPrompt.includes(keyword.toLowerCase())) {
            return template;
          }
        }
      }
    }
    
    return undefined;
  }
  
  private extractProps(prompt: string): ComponentProps {
    const props: ComponentProps = {
      name: this.extractName(prompt),
      label: this.extractLabel(prompt),
      placeholder: this.extractPlaceholder(prompt),
      hasState: prompt.toLowerCase().includes('state') || prompt.toLowerCase().includes('动态')
    };
    return props;
  }
  
  private extractName(prompt: string): string {
    const match = prompt.match(/(?:create|generate|make|创建|生成)\s+(\w+)/i);
    if (match) return match[1];
    return 'CustomComponent';
  }
  
  private extractLabel(prompt: string): string | undefined {
    const match = prompt.match(/(?:label|text|显示)\s*[=:]\s*['"]([^'"]+)['"]/i);
    if (match) return match[1];
    const simpleMatch = prompt.match(/显示\s+(.+?)(?:[,.。]|$)/);
    if (simpleMatch) return simpleMatch[1].trim();
    return undefined;
  }
  
  private extractPlaceholder(prompt: string): string | undefined {
    const match = prompt.match(/(?:placeholder|提示)\s*[=:]\s*['"]([^'"]+)['"]/i);
    if (match) return match[1];
    const simpleMatch = prompt.match(/提示\s*['"]([^'"]+)['"]/i);
    if (simpleMatch) return simpleMatch[1];
    return undefined;
  }

  private generateButton(props: ComponentProps): string[] {
    const name = props.name.includes('Button') ? props.name : props.name + 'Button';
    const label = props.label || 'Click Me';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  @State isPressed: boolean = false;`,
      ``,
      `  build() {`,
      `    Button('${label}')`,
      `      .width(200)`,
      `      .height(48)`,
      `      .backgroundColor(this.isPressed ? '#3366FF' : '#007DFF')`,
      `      .fontColor('#FFFFFF')`,
      `      .fontSize(16)`,
      `      .borderRadius(8)`,
      `      .onClick(() => {`,
      `        this.isPressed = !this.isPressed;`,
      `        // Handle click event`,
      `      })`,
      `  }`,
      `}`
    ];
  }

  private generateText(props: ComponentProps): string[] {
    const name = props.name.includes('Text') ? props.name : props.name + 'Text';
    const label = props.label || 'Sample Text';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  @State content: string = '${label}';`,
      ``,
      `  build() {`,
      `    Text(this.content)`,
      `      .fontSize(16)`,
      `      .fontColor('#333333')`,
      `      .fontWeight(FontWeight.Normal)`,
      `      .maxLines(3)`,
      `      .textAlign(TextAlign.Start)`,
      `  }`,
      `}`
    ];
  }

  private generateTextField(props: ComponentProps): string[] {
    const name = props.name.includes('Field') ? props.name : props.name + 'Field';
    const placeholder = props.placeholder || 'Enter text...';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  @State value: string = '';`,
      ``,
      `  build() {`,
      `    TextField({ placeholder: '${placeholder}' })`,
      `      .value(this.value)`,
      `      .onChange((val: string) => {`,
      `        this.value = val;`,
      `      })`,
      `      .width('100%')`,
      `      .height(48)`,
      `      .backgroundColor('#F5F5F5')`,
      `      .borderRadius(8)`,
      `      .padding({ left: 12, right: 12 })`,
      `  }`,
      `}`
    ];
  }

  private generateImage(props: ComponentProps): string[] {
    const name = props.name.includes('Image') ? props.name : props.name + 'Image';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  private imageSrc: Resource = $r('app.media.icon');`,
      ``,
      `  build() {`,
      `    Image(this.imageSrc)`,
      `      .width(100)`,
      `      .height(100)`,
      `      .objectFit(ImageFit.Cover)`,
      `      .borderRadius(8)`,
      `      .onClick(() => {`,
      `        // Handle image click`,
      `      })`,
      `  }`,
      `}`
    ];
  }

  private generateList(props: ComponentProps): string[] {
    const name = props.name.includes('List') ? props.name : props.name + 'List';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  private items: string[] = ['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5'];`,
      ``,
      `  build() {`,
      `    List({ space: 8 }) {`,
      `      ForEach(this.items, (item: string, index: number) => {`,
      `        ListItem() {`,
      `          Row() {`,
      `            Text(item)`,
      `              .fontSize(16)`,
      `              .fontColor('#333333')`,
      `          }`,
      `          .width('100%')`,
      `          .height(56)`,
      `          .padding({ left: 16, right: 16 })`,
      `          .backgroundColor('#FFFFFF')`,
      `          .borderRadius(8)`,
      `        }`,
      `        .swipeAction({ end: this.DeleteAction() })`,
      `      })`,
      `    }`,
      `    .width('100%')`,
      `    .height(300)`,
      `    .backgroundColor('#F5F5F5')`,
      `  }`,
      ``,
      `  @Builder DeleteAction() {`,
      `    Button('Delete')`,
      `      .width(80)`,
      `      .height(56)`,
      `      .backgroundColor('#FF4D4F')`,
      `      .fontColor('#FFFFFF')`,
      `  }`,
      `}`
    ];
  }

  private generateSlider(props: ComponentProps): string[] {
    const name = props.name.includes('Slider') ? props.name : props.name + 'Slider';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  @State value: number = 50;`,
      ``,
      `  build() {`,
      `    Column() {`,
      `      Text('Value: ' + this.value)`,
      `        .fontSize(14)`,
      `        .fontColor('#666666')`,
      `        .margin({ bottom: 12 })`,
      ``,
      `      Slider({`,
      `        value: this.value,`,
      `        min: 0,`,
      `        max: 100,`,
      `        step: 1,`,
      `        style: SliderStyle.OutSet`,
      `      })`,
      `      .onChange((val: number) => {`,
      `        this.value = val;`,
      `      })`,
      `      .width('100%')`,
      `      .blockColor('#007DFF')`,
      `      .trackColor('#E8E8E8')`,
      `      .selectedColor('#007DFF')`,
      `    }`,
      `    .width('100%')`,
      `    .padding(16)`,
      `  }`,
      `}`
    ];
  }

  private generateSwitch(props: ComponentProps): string[] {
    const name = props.name.includes('Switch') ? props.name : props.name + 'Switch';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  @State isOn: boolean = false;`,
      ``,
      `  build() {`,
      `    Row() {`,
      `      Text('Enable Feature')`,
      `        .fontSize(16)`,
      `        .fontColor('#333333')`,
      `        .flexGrow(1)`,
      ``,
      `      Switch({ selected: this.isOn })`,
      `        .selectedColor('#007DFF')`,
      `        .switchPointColor('#FFFFFF')`,
      `        .onChange((isOn: boolean) => {`,
      `          this.isOn = isOn;`,
      `          // Handle switch change`,
      `        })`,
      `    }`,
      `    .width('100%')`,
      `    .height(56)`,
      `    .padding({ left: 16, right: 16 })`,
      `    .backgroundColor('#FFFFFF')`,
      `    .borderRadius(8)`,
      `  }`,
      `}`
    ];
  }

  private generateProgress(props: ComponentProps): string[] {
    const name = props.name.includes('Progress') ? props.name : props.name + 'Progress';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  @State progress: number = 0;`,
      ``,
      `  build() {`,
      `    Column() {`,
      `      Text('Loading... ' + Math.round(this.progress) + '%')`,
      `        .fontSize(14)`,
      `        .fontColor('#666666')`,
      `        .margin({ bottom: 12 })`,
      ``,
      `      Progress({ value: this.progress, total: 100, type: ProgressType.Linear })`,
      `        .width('100%')`,
      `        .height(8)`,
      `        .color('#007DFF')`,
      `        .backgroundColor('#E8E8E8')`,
      `    }`,
      `    .width('100%')`,
      `    .padding(16)`,
      `  }`,
      `}`,
      ``,
      `// Usage example:`,
      `// const progressBar = new ${name}();`,
      `// progressBar.progress = 50;`
    ];
  }

  private generateColumn(props: ComponentProps): string[] {
    const name = props.name.includes('Column') ? props.name : props.name + 'Column';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  build() {`,
      `    Column({ space: 16 }) {`,
      `      // Add child components here`,
      `      Text('Child 1')`,
      `        .fontSize(16)`,
      ``,
      `      Text('Child 2')`,
      `        .fontSize(16)`,
      ``,
      `      Button('Action')`,
      `        .width(100)`,
      `        .height(40)`,
      `    }`,
      `    .width('100%')`,
      `    .height('100%')`,
      `    .padding(16)`,
      `    .justifyContent(FlexAlign.Center)`,
      `    .alignItems(HorizontalAlign.Center)`,
      `  }`,
      `}`
    ];
  }

  private generateRow(props: ComponentProps): string[] {
    const name = props.name.includes('Row') ? props.name : props.name + 'Row';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  build() {`,
      `    Row({ space: 12 }) {`,
      `      // Add child components here`,
      `      Text('Left')`,
      `        .fontSize(16)`,
      `        .flexGrow(1)`,
      ``,
      `      Text('Center')`,
      `        .fontSize(16)`,
      `        .flexGrow(1)`,
      ``,
      `      Text('Right')`,
      `        .fontSize(16)`,
      `        .flexGrow(1)`,
      `    }`,
      `    .width('100%')`,
      `    .height(56)`,
      `    .padding({ left: 16, right: 16 })`,
      `    .backgroundColor('#FFFFFF')`,
      `    .justifyContent(FlexAlign.SpaceBetween)`,
      `    .alignItems(VerticalAlign.Center)`,
      `  }`,
      `}`
    ];
  }

  private generateStack(props: ComponentProps): string[] {
    const name = props.name.includes('Stack') ? props.name : props.name + 'Stack';
    
    return [
      `@Component`,
      `struct ${name} {`,
      `  build() {`,
      `    Stack({ alignContent: Alignment.Center }) {`,
      `      // Background layer`,
      `      Column() {`,
      `      }`,
      `      .width('100%')`,
      `      .height(200)`,
      `      .backgroundColor('#007DFF')`,
      ``,
      `      // Foreground content`,
      `      Column() {`,
      `        Text('Overlay Text')`,
      `          .fontSize(24)`,
      `          .fontWeight(FontWeight.Bold)`,
      `          .fontColor('#FFFFFF')`,
      `      }`,
      `    }`,
      `    .width('100%')`,
      `    .height(200)`,
      `    .borderRadius(12)`,
      `  }`,
      `}`
    ];
  }

  private generatePage(prompt: string, constraints?: { maxLines?: number; requireComments?: boolean }): string {
    const pageName = this.extractPageName(prompt);
    
    const lines = [];
    
    if (constraints?.requireComments) {
      lines.push(`// Generated page: ${pageName}`);
      lines.push('');
    }
    
    lines.push(`@Entry`);
    lines.push(`@Component`);
    lines.push(`struct ${pageName} {`);
    lines.push(`  @State title: string = '${pageName}';`);
    lines.push(`  `);
    lines.push(`  build() {`);
    lines.push(`    Column() {`);
    lines.push(`      // Header`);
    lines.push(`      Row() {`);
    lines.push(`        Text(this.title)`);
    lines.push(`          .fontSize(20)`);
    lines.push(`          .fontWeight(FontWeight.Bold)`);
    lines.push(`          .fontColor('#1F2329')`);
    lines.push(`      }`);
    lines.push(`      .width('100%')`);
    lines.push(`      .height(56)`);
    lines.push(`      .padding({ left: 16 })`);
    lines.push(`      .backgroundColor('#FFFFFF')`);
    lines.push(`      `);
    lines.push(`      // Content Area`);
    lines.push(`      Scroll() {`);
    lines.push(`        Column({ space: 16 }) {`);
    lines.push(`          this.ContentSection();`);
    lines.push(`        }`);
    lines.push(`        .padding(16)`);
    lines.push(`      }`);
    lines.push(`      .flexGrow(1)`);
    lines.push(`      .backgroundColor('#F5F5F5')`);
    lines.push(`    }`);
    lines.push(`    .width('100%')`);
    lines.push(`    .height('100%')`);
    lines.push(`  }`);
    lines.push(`  `);
    lines.push(`  @Builder ContentSection() {`);
    lines.push(`    // Add your content here`);
    lines.push(`    Text('Welcome to ${pageName}')`);
    lines.push(`      .fontSize(16)`);
    lines.push(`      .fontColor('#666666')`);
    lines.push(`  }`);
    lines.push(`}`);
    
    return lines.join('\n');
  }

  private extractPageName(prompt: string): string {
    const match = prompt.match(/(?:create|generate|make)\s+(\w+)\s+page/i);
    if (match) return match[1] + 'Page';
    
    const match2 = prompt.match(/(\w+)\s*page/i);
    if (match2) return match2[1] + 'Page';
    
    return 'MainPage';
  }

  private generateComponent(prompt: string, constraints?: { maxLines?: number; requireComments?: boolean }): string {
    const compName = this.extractCompName(prompt);
    const lines = [];
    
    if (constraints?.requireComments) {
      lines.push(`// Generated component: ${compName}`);
      lines.push('');
    }
    
    lines.push(`@Component`);
    lines.push(`struct ${compName} {`);
    lines.push(`  // Add your state variables here`);
    lines.push(`  @State value: string = '';`);
    lines.push(`  `);
    lines.push(`  build() {`);
    lines.push(`    Column() {`);
    lines.push(`      // Add your UI components here`);
    lines.push(`    }`);
    lines.push(`    .width('100%')`);
    lines.push(`  }`);
    lines.push(`}`);
    
    return lines.join('\n');
  }

  private extractCompName(prompt: string): string {
    const match = prompt.match(/(?:create|generate|make)\s+(\w+)\s+component/i);
    if (match) return match[1];
    
    const match2 = prompt.match(/(\w+)\s*component/i);
    if (match2) return match2[1];
    
    return 'CustomComponent';
  }

  private generateDefaultComponent(prompt: string, constraints?: { maxLines?: number; requireComments?: boolean }): string {
    const lines = [];
    
    if (constraints?.requireComments) {
      lines.push(`// Generated based on: ${prompt}`);
      lines.push('');
    }
    
    lines.push(`@Entry`);
    lines.push(`@Component`);
    lines.push(`struct GeneratedComponent {`);
    lines.push(`  @State message: string = 'Hello World';`);
    lines.push(`  `);
    lines.push(`  build() {`);
    lines.push(`    Column() {`);
    lines.push(`      Text(this.message)`);
    lines.push(`        .fontSize(20)`);
    lines.push(`        .fontWeight(FontWeight.Medium)`);
    lines.push(`        .fontColor('#1F2329')`);
    lines.push(`        .margin({ bottom: 20 })`);
    lines.push(`      `);
    lines.push(`      Button('Click Me')`);
    lines.push(`        .width(150)`);
    lines.push(`        .height(44)`);
    lines.push(`        .backgroundColor('#007DFF')`);
    lines.push(`        .fontColor('#FFFFFF')`);
    lines.push(`        .borderRadius(8)`);
    lines.push(`        .onClick(() => {`);
    lines.push(`          this.message = 'Button Clicked!';`);
    lines.push(`        })`);
    lines.push(`    }`);
    lines.push(`    .width('100%')`);
    lines.push(`    .height('100%')`);
    lines.push(`    .justifyContent(FlexAlign.Center)`);
    lines.push(`    .alignItems(HorizontalAlign.Center)`);
    lines.push(`  }`);
    lines.push(`}`);
    
    return lines.join('\n');
  }
}
