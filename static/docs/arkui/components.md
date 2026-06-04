# ArkUI Components Guide

## Overview

ArkUI provides a rich set of UI components for building HarmonyOS applications. Components are the building blocks of your application's user interface.

## Basic Components

### Text
Displays text content:
```typescript
Text('Hello World')
  .fontSize(20)
  .fontColor('#FF0000')
  .fontWeight(FontWeight.Bold)
```

### Button
Interactive button component:
```typescript
Button('Click Me')
  .width(200)
  .height(48)
  .backgroundColor('#007DFF')
  .fontColor('#FFFFFF')
  .onClick(() => console.info('Clicked'))
```

### Image
Displays images:
```typescript
Image($r('app.media.icon'))
  .width(100)
  .height(100)
  .objectFit(ImageFit.Cover)
```

## Container Components

### Column
Vertical layout container:
```typescript
Column() {
  Text('First')
  Text('Second')
  Text('Third')
}
.padding(16)
.width('100%')
```

### Row
Horizontal layout container:
```typescript
Row() {
  Text('Left')
  Text('Center')
  Text('Right')
}
.width('100%')
.justifyContent(FlexAlign.SpaceBetween)
```

### Stack
Stacked layout container:
```typescript
Stack() {
  Image($r('app.media.background'))
  Text('Overlay Text')
    .fontSize(24)
    .fontColor('#FFFFFF')
}
```

## List Components

### List and ListItem
Scrollable list:
```typescript
List({ space: 10 }) {
  ForEach(['Item 1', 'Item 2', 'Item 3'], (item) => {
    ListItem() {
      Text(item)
        .padding(12)
        .width('100%')
    }
  })
}
.height(300)
```

## Input Components

### TextField
Text input field:
```typescript
@State inputValue: string = '';

TextField({ placeholder: 'Enter text' })
  .value(this.inputValue)
  .onChange((value) => {
    this.inputValue = value;
  })
  .width('100%')
```

### TextArea
Multi-line text input:
```typescript
TextArea({ placeholder: 'Enter long text' })
  .width('100%')
  .height(100)
```

## Layout Properties

Common layout properties:
- `width()`: Sets width
- `height()`: Sets height
- `padding()`: Sets padding
- `margin()`: Sets margin
- `backgroundColor()`: Sets background color
- `borderRadius()`: Sets border radius

## Component Lifecycle

Components have lifecycle callbacks:
- `aboutToAppear()`: Called before component appears
- `aboutToDisappear()`: Called before component disappears

```typescript
@Component
struct MyComponent {
  aboutToAppear() {
    console.info('Component is about to appear');
  }
  
  aboutToDisappear() {
    console.info('Component is about to disappear');
  }
  
  build() {
    Text('Hello')
  }
}
```

## Best Practices

1. Use appropriate components for the use case
2. Keep components small and focused
3. Use lazy loading for large lists
4. Follow HarmonyOS design guidelines
5. Test components on different screen sizes
