# Message Structure Validation Demonstration - Security Issue #5

## The Vulnerability

In `js/iframe.js`, the message event listener checks for message type but doesn't validate the data structure:

```javascript
window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number; // No validation of number property!
        renderNumber(number);
    }
});
```

**The Problem**: The code assumes `event.data.number` exists and is a number, but doesn't validate:
- Whether `number` property exists
- Whether `number` is the correct type
- Whether `number` has the expected structure
- Whether other required properties are present

## The Exploit

When message structure validation is missing, malformed messages can cause errors:

```javascript
// Malicious or malformed payloads:
{
    type: 'numberSelected',
    number: undefined  // Missing value
}

{
    type: 'numberSelected',
    number: "not a number"  // Wrong type
}

{
    type: 'numberSelected'
    // Missing number property entirely
}

{
    type: 'numberSelected',
    number: null  // Null value
}

{
    type: 'numberSelected',
    number: {value: 5}  // Wrong structure
}
```

These payloads can:
1. Cause `TypeError` when trying to use undefined/null values
2. Break the rendering function with wrong data types
3. Cause application crashes
4. Lead to unexpected behavior

## How to Test

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Open browser console** on any page with the iframe

3. **Send malformed messages**:
   ```javascript
   // In browser console
   const iframe = document.querySelector('iframe');
   
   // Missing number property
   iframe.contentWindow.postMessage({
       type: 'numberSelected'
   }, window.location.origin);
   
   // Wrong type
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: "not a number"
   }, window.location.origin);
   
   // Null value
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: null
   }, window.location.origin);
   
   // Undefined value
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: undefined
   }, window.location.origin);
   ```

4. **Result**: The iframe attempts to process invalid data, potentially causing errors in the console or breaking the UI

## Why This Works

The message handler doesn't validate the structure before using it:

1. It checks for `event.data.type` but not `event.data.number`
2. It assumes `number` exists and is a number
3. It passes the value directly to `renderNumber()` without validation
4. Invalid data types or missing properties cause runtime errors

## The Fix

Add strict message structure validation:

```javascript
window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    
    if (event.data && event.data.type === 'numberSelected') {
        // Validate message structure
        if (!event.data.hasOwnProperty('number')) {
            console.error('Invalid message structure: missing number property');
            return;
        }
        
        // Validate number type
        if (typeof event.data.number !== 'number') {
            console.error('Invalid message structure: number is not a number type');
            return;
        }
        
        // Validate number is not null or undefined
        if (event.data.number === null || event.data.number === undefined) {
            console.error('Invalid message structure: number is null or undefined');
            return;
        }
        
        // Additional validation can be done here
        const number = event.data.number;
        renderNumber(number);
    }
});
```

Or use a more robust validation function:

```javascript
function validateMessage(message) {
    if (!message || typeof message !== 'object') {
        return false;
    }
    
    if (message.type !== 'numberSelected') {
        return false;
    }
    
    if (!message.hasOwnProperty('number')) {
        return false;
    }
    
    if (typeof message.number !== 'number') {
        return false;
    }
    
    if (!isFinite(message.number)) {
        return false;
    }
    
    return true;
}

window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    
    if (event.data && event.data.type === 'numberSelected') {
        if (!validateMessage(event.data)) {
            console.error('Invalid message structure:', event.data);
            return;
        }
        
        renderNumber(event.data.number);
    }
});
```

**Key Points**:
- Always validate message structure before processing
- Check for required properties
- Validate data types
- Handle null/undefined values
- Log validation failures for debugging
- Consider using a schema validation library for complex messages

