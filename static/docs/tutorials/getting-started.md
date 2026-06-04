# Getting Started with ArkTS

## Overview

This tutorial will guide you through creating your first HarmonyOS application using ArkTS.

## Prerequisites

1. Install DevEco Studio
2. Set up HarmonyOS SDK
3. Configure development environment

## Step 1: Create a New Project

1. Open DevEco Studio
2. Click "Create Project"
3. Select "Empty Ability" template
4. Configure project settings:
   - Project name: MyFirstApp
   - Package name: com.example.myfirstapp
   - Save location: Choose a directory
   - Language: ArkTS
   - Device type: Phone/Tablet

## Step 2: Understand Project Structure

```
MyFirstApp/
├── entry/
│   ├── src/
│   │   └── main/
│   │       ├── ets/
│   │       │   ├── MainAbility.ts
│   │       │   └── pages/
│   │       │       └── Index.ets
│   │       ├── resources/
│   │       │   ├── base/
│   │       │   │   ├── element/
│   │       │   │   ├── media/
│   │       │   │   └── string/
│   │       │   └── rawfile/
│   │       └── config.json
│   └── build-profile.json5
└── hvigorw
```

## Step 3: Write Your First Component

Open `Index.ets` and replace with:

```typescript
@Entry
@Component
struct Index {
  @State message: string = 'Hello HarmonyOS!';
  
  build() {
    Column() {
      Text(this.message)
        .fontSize(30)
        .fontWeight(FontWeight.Bold)
        .fontColor('#007DFF')
        .margin({ bottom: 20 })
      
      Button('Click Me')
        .width(200)
        .height(48)
        .backgroundColor('#007DFF')
        .fontColor('#FFFFFF')
        .onClick(() => {
          this.message = 'Button Clicked!';
        })
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }
}
```

## Step 4: Run the Application

1. Connect a device or start emulator
2. Click "Run" button
3. Wait for deployment
4. See your app running!

## Step 5: Add More Features

### Add State

```typescript
@State count: number = 0;

Button(`Count: ${this.count}`)
  .onClick(() => this.count++)
```

### Add Navigation

```typescript
import router from '@ohos.router';

Button('Go to Detail')
  .onClick(() => {
    router.push({
      url: 'pages/Detail'
    });
  })
```

### Add List

```typescript
private items: string[] = ['Item 1', 'Item 2', 'Item 3'];

List() {
  ForEach(this.items, (item) => {
    ListItem() {
      Text(item)
        .padding(12)
        .width('100%')
    }
  })
}
```

## Step 6: Test Your App

1. Use DevEco Studio debugger
2. Add breakpoints
3. Inspect component state
4. Test on multiple devices

## Step 7: Package and Publish

1. Generate signing certificate
2. Build release package
3. Test release build
4. Submit to AppGallery

## Resources

- [DevEco Studio Documentation](https://developer.harmonyos.com/cn/docs/documentation/doc-guides/environment-setup-0000001053582387)
- [ArkTS Language Guide](https://developer.harmonyos.com/cn/docs/documentation/doc-guides/arkts-basic-syntax-0000001053602495)
- [Sample Projects](https://gitee.com/openharmony)

## Next Steps

1. Learn more about ArkUI components
2. Explore state management
3. Study data persistence
4. Learn about networking
5. Build more complex applications
