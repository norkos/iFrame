# Input Validation Demonstration - Security Issue #3

## The Vulnerability

In `js/iframe.js`, the `renderNumber()` function accepts any input without validation:

```javascript
function renderNumber(number) {
    // No validation - accepts any value!
    numberContainer.innerHTML = `...${number}...`;
}
```

**The Problem**: The iframe accepts any number without validation:
- No range checking
- No type validation
- No sanitization
- Could accept: `Infinity`, `NaN`, very large numbers, negative numbers, non-numeric values

## The Exploit

When input validation is missing, malicious or malformed data can cause issues:

```javascript
// Malicious payloads that could break the application:
- Infinity
- NaN
- -1
- 999999999999999999999999999
- "not a number"
- null
- undefined
```

These payloads can:
1. Cause rendering issues (Infinity, NaN)
2. Break the UI (negative numbers, very large numbers)
3. Cause performance problems (extremely large numbers)
4. Crash the application (null, undefined, non-numeric values)

## How to Test

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Open browser console** on any page with the iframe

3. **Send invalid data**:
   ```javascript
   // In browser console
   const iframe = document.querySelector('iframe');
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: Infinity
   }, window.location.origin);
   
   // Try other invalid values:
   // number: NaN
   // number: -1
   // number: 999999999999999999999999999
   // number: "not a number"
   ```

4. **Result**: The iframe attempts to render invalid data, potentially causing errors or breaking the UI

## Why This Works

The `renderNumber()` function doesn't validate input before using it:

1. It accepts any value passed in the `number` parameter
2. It directly inserts the value into HTML using template literals
3. Invalid values can break the SVG structure or cause JavaScript errors
4. No error handling means the application can crash

## The Fix

Add comprehensive input validation:

```javascript
function renderNumber(number) {
    // Validate input type
    if (typeof number !== 'number') {
        console.error('Invalid number type received:', typeof number);
        return;
    }
    
    // Validate for NaN
    if (isNaN(number)) {
        console.error('NaN received');
        return;
    }
    
    // Validate for Infinity
    if (!isFinite(number)) {
        console.error('Non-finite number received:', number);
        return;
    }
    
    // Optional: Limit range
    if (number < 0 || number > 999999) {
        console.error('Number out of valid range:', number);
        return;
    }
    
    // Optional: Ensure integer
    if (!Number.isInteger(number)) {
        console.warn('Non-integer number received, rounding:', number);
        number = Math.round(number);
    }
    
    // Now safe to render
    // ... rest of function
}
```

**Key Points**:
- Always validate input type before using it
- Check for NaN and Infinity values
- Consider range limits for your use case
- Validate data structure, not just presence
- Log validation failures for debugging

