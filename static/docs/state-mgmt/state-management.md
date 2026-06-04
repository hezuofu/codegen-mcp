# State Management in ArkUI

## Overview

Effective state management is crucial for building maintainable HarmonyOS applications. ArkUI provides several decorators to manage component state.

## State Decorators

### @State
Local state for a component:
```typescript
@Component
struct Counter {
  @State count: number = 0;
  
  build() {
    Button(`Count: ${this.count}`)
      .onClick(() => this.count++)
  }
}
```

### @Prop
One-way data flow from parent to child:
```typescript
@Component
struct Child {
  @Prop value: number;
  
  build() {
    Text(`Value: ${this.value}`)
  }
}

@Entry
@Component
struct Parent {
  @State parentValue: number = 42;
  
  build() {
    Column() {
      Child({ value: this.parentValue })
      Button('Change')
        .onClick(() => this.parentValue++)
    }
  }
}
```

### @Link
Two-way data binding:
```typescript
@Component
struct Child {
  @Link value: number;
  
  build() {
    Button(`Child: ${this.value}`)
      .onClick(() => this.value++)
  }
}

@Entry
@Component
struct Parent {
  @State parentValue: number = 42;
  
  build() {
    Column() {
      Child({ value: $parentValue })
      Text(`Parent: ${this.parentValue}`)
    }
  }
}
```

### @Provide/@Consume
Ancestor-descendant data flow:
```typescript
@Entry
@Component
struct Grandparent {
  @Provide themeColor: string = '#007DFF';
  
  build() {
    Parent()
  }
}

@Component
struct Parent {
  build() {
    Child()
  }
}

@Component
struct Child {
  @Consume themeColor: string;
  
  build() {
    Text('Themed Text')
      .fontColor(this.themeColor)
  }
}
```

## ViewModel Pattern

For complex state management, use the ViewModel pattern:

```typescript
class CounterViewModel {
  @Observed
  count: number = 0;
  
  increment() {
    this.count++;
  }
  
  decrement() {
    this.count--;
  }
}

@Entry
@Component
struct Counter {
  private viewModel: CounterViewModel = new CounterViewModel();
  
  build() {
    Column() {
      Text(`Count: ${this.viewModel.count}`)
      Button('+')
        .onClick(() => this.viewModel.increment())
      Button('-')
        .onClick(() => this.viewModel.decrement())
    }
  }
}
```

## State Best Practices

1. Keep state minimal and close to where it's used
2. Use appropriate decorators for data flow
3. Use ViewModel for complex state logic
4. Avoid unnecessary state updates
5. Use immutable data patterns when appropriate

## Performance Tips

1. Use `@Watch` for side effects
2. Debounce rapid state changes
3. Use lazy loading for large data sets
4. Avoid nested state updates
5. Use `memo` for expensive computations
