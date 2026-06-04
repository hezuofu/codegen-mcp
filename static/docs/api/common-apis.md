# Common ArkTS APIs

## Overview

HarmonyOS provides a rich set of APIs for application development. This document covers commonly used APIs.

## Console API

### Basic Logging
```typescript
console.log('Hello World');
console.info('Informational message');
console.warn('Warning message');
console.error('Error message');
console.debug('Debug message');
```

### Formatting
```typescript
console.log('User: %s, Age: %d', name, age);
console.log('Object:', obj);
```

## Timer API

### setTimeout
```typescript
const timerId = setTimeout(() => {
  console.info('Delayed execution');
}, 1000);
```

### clearTimeout
```typescript
clearTimeout(timerId);
```

### setInterval
```typescript
const intervalId = setInterval(() => {
  console.info('Repeating');
}, 1000);
```

### clearInterval
```typescript
clearInterval(intervalId);
```

## Math API

### Basic Operations
```typescript
Math.abs(-5); // 5
Math.ceil(1.2); // 2
Math.floor(1.8); // 1
Math.round(1.5); // 2
Math.max(1, 2, 3); // 3
Math.min(1, 2, 3); // 1
```

### Trigonometry
```typescript
Math.sin(Math.PI / 2); // 1
Math.cos(Math.PI); // -1
Math.tan(0); // 0
```

### Random
```typescript
Math.random(); // 0-1
Math.floor(Math.random() * 100); // 0-99
```

## Date API

### Creating Dates
```typescript
const now = new Date();
const specificDate = new Date('2024-01-15');
const timestampDate = new Date(1705315200000);
```

### Getting Components
```typescript
const date = new Date();
date.getFullYear(); // Year
date.getMonth(); // Month (0-11)
date.getDate(); // Day (1-31)
date.getDay(); // Weekday (0-6)
date.getHours(); // Hours (0-23)
date.getMinutes(); // Minutes (0-59)
date.getSeconds(); // Seconds (0-59)
```

## JSON API

### Stringify
```typescript
const obj = { name: 'ArkTS', version: 5.0 };
const jsonString = JSON.stringify(obj);
```

### Parse
```typescript
const jsonString = '{"name":"ArkTS","version":5.0}';
const obj = JSON.parse(jsonString);
```

## Array API

### Common Methods
```typescript
const arr = [1, 2, 3, 4, 5];

arr.push(6); // Add to end
arr.pop(); // Remove from end
arr.unshift(0); // Add to beginning
arr.shift(); // Remove from beginning

arr.map(x => x * 2); // Transform
arr.filter(x => x > 2); // Filter
arr.reduce((a, b) => a + b, 0); // Reduce
arr.find(x => x === 3); // Find element
arr.includes(3); // Check existence
```

## String API

### Common Methods
```typescript
const str = 'Hello World';

str.length; // Length
str.toUpperCase(); // Uppercase
str.toLowerCase(); // Lowercase
str.trim(); // Trim whitespace
str.split(' '); // Split into array
str.indexOf('World'); // Find index
str.substring(0, 5); // Substring
str.replace('World', 'ArkTS'); // Replace
```

## Error Handling

### Try-Catch
```typescript
try {
  // Risky operation
  throw new Error('Something went wrong');
} catch (error) {
  console.error('Caught error:', error);
} finally {
  console.info('Cleanup');
}
```

## Promise API

### Creating Promises
```typescript
const promise = new Promise((resolve, reject) => {
  // Async operation
  if (success) {
    resolve(result);
  } else {
    reject(error);
  }
});
```

### Using Promises
```typescript
promise
  .then(result => console.info(result))
  .catch(error => console.error(error));
```

### Async-Await
```typescript
async function fetchData() {
  try {
    const result = await someAsyncOperation();
    return result;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
```

## Resource Management

### Accessing Resources
```typescript
// String resource
const appName = $r('app.string.app_name');

// Color resource
const primaryColor = $r('app.color.primary_color');

// Image resource
const icon = $r('app.media.icon');
```
