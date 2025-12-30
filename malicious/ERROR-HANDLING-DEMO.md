# Error Handling Demonstration - Security Issue #8

## The Vulnerability

In `js/iframe.js`, there are no try-catch blocks for error handling:

```javascript
function renderNumber(number) {
    // No error handling!
    const svg = `...`;
    numberContainer.innerHTML = `...${svg}...`;
}

window.addEventListener('message', (event) => {
    // No error handling!
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        renderNumber(number); // Could throw an error
    }
});
```

**The Problem**: Without error handling:
- Errors could crash the iframe
- No graceful degradation
- Poor user experience
- Difficult to debug issues
- No recovery mechanism

## The Exploit

When error handling is missing, various scenarios can crash the application:

1. **Invalid data types**:
   ```javascript
   renderNumber(null); // TypeError
   renderNumber(undefined); // TypeError
   ```

2. **DOM manipulation errors**:
   ```javascript
   // If numberContainer doesn't exist
   numberContainer.innerHTML = '...'; // TypeError
   ```

3. **Malformed messages**:
   ```javascript
   // Missing properties
   renderNumber(event.data.number); // Could be undefined
   ```

4. **Network/Resource errors**:
   - Failed resource loading
   - Timeout errors
   - CORS errors

## How to Test

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Open browser console** on any page with the iframe

3. **Trigger errors**:
   ```javascript
   // In browser console
   const iframe = document.querySelector('iframe');
   
   // Send null value
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: null
   }, window.location.origin);
   
   // Send undefined
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: undefined
   }, window.location.origin);
   
   // Send invalid type
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: "not a number"
   }, window.location.origin);
   ```

4. **Observe**:
   - Console shows uncaught errors
   - Iframe may stop responding
   - No error recovery
   - Poor user experience

5. **Result**: Errors crash the iframe or cause it to stop functioning, demonstrating the vulnerability

## Why This Matters

Error handling is crucial for:
1. **Resilience**: Application continues working despite errors
2. **User Experience**: Users see helpful messages instead of crashes
3. **Debugging**: Errors are logged and tracked
4. **Security**: Prevents information leakage through error messages
5. **Reliability**: Application recovers from unexpected situations

## The Fix

Add comprehensive error handling:

```javascript
function renderNumber(number) {
    try {
        // Validate input
        if (typeof number !== 'number' || isNaN(number) || !isFinite(number)) {
            throw new Error('Invalid number received');
        }
        
        // Check if container exists
        if (!numberContainer) {
            throw new Error('Number container not found');
        }
        
        // Render number
        const svg = `...`;
        numberContainer.innerHTML = `...${svg}...`;
        
    } catch (error) {
        console.error('Error rendering number:', error);
        
        // Show user-friendly error message
        if (numberContainer) {
            numberContainer.innerHTML = `
                <div style="padding: 20px; color: #dc3545;">
                    <p>Error displaying number: ${error.message}</p>
                    <p>Please try again.</p>
                </div>
            `;
        }
        
        // Optionally report error to monitoring service
        // reportError(error);
    }
}

window.addEventListener('message', (event) => {
    try {
        if (event.origin !== PARENT_ORIGIN) return;
        
        if (event.data && event.data.type === 'numberSelected') {
            // Validate message structure
            if (typeof event.data.number !== 'number') {
                throw new Error('Invalid message: number is not a number');
            }
            
            const number = event.data.number;
            renderNumber(number);
        }
    } catch (error) {
        console.error('Error processing message:', error);
        
        // Optionally send error back to parent
        if (window.parent && window.parent !== window) {
            window.parent.postMessage({
                type: 'error',
                message: error.message
            }, window.location.origin);
        }
    }
});
```

Or use a more sophisticated error handling system:

```javascript
class ErrorHandler {
    static handle(error, context) {
        console.error(`Error in ${context}:`, error);
        
        // Log to monitoring service
        this.logError(error, context);
        
        // Show user-friendly message
        this.showUserMessage(error);
        
        // Return safe default
        return this.getSafeDefault(context);
    }
    
    static logError(error, context) {
        // Send to error tracking service
        // Example: Sentry, LogRocket, etc.
        console.log('Error logged:', { error, context, timestamp: Date.now() });
    }
    
    static showUserMessage(error) {
        // Show user-friendly error message
        if (numberContainer) {
            numberContainer.innerHTML = `
                <div class="error-message">
                    <p>Something went wrong. Please refresh the page.</p>
                </div>
            `;
        }
    }
    
    static getSafeDefault(context) {
        // Return safe default value based on context
        return null;
    }
}

function renderNumber(number) {
    try {
        // ... rendering logic
    } catch (error) {
        ErrorHandler.handle(error, 'renderNumber');
    }
}
```

**Key Points**:
- Always wrap critical code in try-catch blocks
- Validate input before processing
- Show user-friendly error messages
- Log errors for debugging and monitoring
- Implement graceful degradation
- Consider error reporting services for production
- Don't expose sensitive information in error messages

