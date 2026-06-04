# ArkTS Basic Syntax

## Overview

ArkTS is a statically typed programming language designed for HarmonyOS application development. It extends TypeScript with additional features for UI development.

## Basic Types

### Primitive Types
- `number`: Numeric values (integers and floating-point)
- `string`: Text strings
- `boolean`: true/false values
- `void`: No return value
- `any`: Any type (use sparingly)

### Complex Types
- `Array<T>`: Generic array type
- `object`: Object type
- `enum`: Enumerated values

## Variables

### Declaration
```typescript
let name: string = 'ArkTS';
const version: number = 5.0;
var count: number = 0;
```

### Type Inference
ArkTS supports type inference:
```typescript
let message = 'Hello'; // inferred as string
let count = 42; // inferred as number
```

## Functions

### Basic Function
```typescript
function greet(name: string): string {
  return `Hello, ${name}!`;
}
```

### Arrow Function
```typescript
const greet = (name: string): string => `Hello, ${name}!`;
```

### Optional Parameters
```typescript
function greet(name: string, greeting?: string): string {
  return `${greeting || 'Hello'}, ${name}!`;
}
```

## Classes

```typescript
class Person {
  private name: string;
  public age: number;
  
  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }
  
  greet(): string {
    return `Hello, my name is ${this.name}`;
  }
}
```

## Decorators

ArkTS introduces decorators for UI development:

- `@Entry`: Marks the entry component of an application
- `@Component`: Marks a UI component
- `@State`: Marks a state variable
- `@Prop`: Marks a one-way bound property
- `@Link`: Marks a two-way bound property
- `@Provide/@Consume`: Marks ancestor-descendant data flow

## UI Components

Basic component structure:
```typescript
@Entry
@Component
struct MyComponent {
  @State count: number = 0;
  
  build() {
    Column() {
      Text(`Count: ${this.count}`)
        .fontSize(20)
      
      Button('Increment')
        .onClick(() => this.count++)
    }
  }
}
```

## Best Practices

1. Use TypeScript strict mode for better type safety
2. Prefer `const` over `let` when possible
3. Avoid using `any` type
4. Use descriptive variable and function names
5. Follow PascalCase for class and component names
6. Follow camelCase for variables and functions

## Resources

- Official HarmonyOS Documentation
- ArkTS Language Reference
- Sample Projects and Tutorials
