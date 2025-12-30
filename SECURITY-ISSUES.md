# Security Issues Analysis for iFrame Implementation

## Security Issues

### 1. ⚠️ Missing Origin Verification in PostMessage Communication

**Location**: `public/js/iframe.js` - message event listener

**Issue**: When origin verification is disabled (using `'*'` or commenting out the check), any website can send messages to the iframe.

**Current Vulnerable Code**:
```javascript
window.addEventListener('message', (event) => {
    //if (event.origin !== PARENT_ORIGIN) return; // COMMENTED OUT - VULNERABLE!
    
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        renderNumber(number);
    }
});
```

**Risk**: 
- **Cross-origin message injection**: Any website (even from different port/origin) can send messages
- **Unauthorized data manipulation**: Malicious sites can inject fake numbers
- **Data interception**: Attackers can listen to messages between parent and iframe
- **Clickjacking**: Malicious sites can embed your iframe and manipulate it

**Demonstration**: 
- See `demo-malicious.html` running on port 3001 (different origin) - demonstrates cross-origin attack
- See `index-malicious.html` running on port 3000 (same origin) - demonstrates XSS vulnerability
- Both can send unauthorized messages when origin check is disabled

**Fix**: Always verify origin:
```javascript
window.addEventListener('message', (event) => {
    // ALWAYS verify origin - never use '*' in production
    if (event.origin !== PARENT_ORIGIN) {
        console.warn('Rejected message from unauthorized origin:', event.origin);
        return;
    }
    
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        renderNumber(number);
    }
});
```

**Best Practices**:
- Never use `'*'` as target origin in `postMessage()` - always specify exact origin
- Always check `event.origin` before processing messages
- Use `window.location.origin` for dynamic origin matching
- Log rejected messages for security monitoring

### 2. ⚠️ XSS (Cross-Site Scripting) Vulnerability - innerHTML Usage

**Location**: `public/js/iframe.js` - `renderNumber()` function

**Issue**: Using `innerHTML` with user-controlled data is dangerous, even if the data is just a number.

```javascript
numberContainer.innerHTML = `...${number}...`;
```

**Risk**: 
- If `number` could be manipulated to include HTML/JavaScript, it could execute malicious code
- While `parseInt()` helps, if the number comes from an untrusted source, it's still risky

**Fix**: Use `textContent` or `createElement` instead:
```javascript
const textNode = document.createTextNode(number);
// Or use textContent for text nodes
```

### 3. ⚠️ No Input Validation

**Location**: `public/js/iframe.js` - `renderNumber()` function

**Issue**: The iframe accepts any number without validation:
- No range checking
- No type validation
- No sanitization
- Could accept: `Infinity`, `NaN`, very large numbers, negative numbers

**Risk**: 
- Could cause rendering issues
- Could break the UI
- Could cause performance problems with extremely large numbers

**Fix**: Add validation:
```javascript
function renderNumber(number) {
    // Validate input
    if (typeof number !== 'number' || isNaN(number) || !isFinite(number)) {
        console.error('Invalid number received');
        return;
    }
    
    // Optional: Limit range
    if (number < 0 || number > 999999) {
        console.error('Number out of valid range');
        return;
    }
    
    // ... rest of function
}
```

### 4. ⚠️ No Content Security Policy (CSP)

**Location**: `public/iframe.html`

**Issue**: No CSP headers to prevent XSS attacks.

**Risk**: 
- Malicious scripts could be injected
- Inline scripts could execute
- External resources could be loaded

**Fix**: Add CSP meta tag:
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self'; style-src 'self';">
```

### 5. ⚠️ No Message Structure Validation

**Location**: `public/js/iframe.js` - message event listener

**Issue**: Code checks for message type but doesn't validate the data structure.

**Risk**: 
- Malformed messages could cause errors
- Missing properties could break the application
- Unexpected data types could cause issues

**Fix**: Add strict validation:
```javascript
if (event.data && event.data.type === 'numberSelected') {
    // Validate structure
    if (typeof event.data.number !== 'number') {
        console.error('Invalid message structure');
        return;
    }
    
    const number = event.data.number;
    // ... rest of code
}
```

### 6. ⚠️ No Rate Limiting

**Location**: `public/js/iframe.js` - message event listener

**Issue**: No protection against message flooding.

**Risk**: 
- Attacker could send thousands of messages per second
- Could cause performance issues
- Could crash the iframe

**Fix**: Implement rate limiting:
```javascript
let lastMessageTime = 0;
const MESSAGE_THROTTLE = 100; // ms

window.addEventListener('message', (event) => {
    const now = Date.now();
    if (now - lastMessageTime < MESSAGE_THROTTLE) {
        return; // Ignore messages too close together
    }
    lastMessageTime = now;
    // ... rest of code
});
```

### 7. ⚠️ SVG Injection Risk

**Location**: `public/js/iframe.js` - `renderNumber()` function

**Issue**: SVG is constructed from template literals with user input.

**Risk**: 
- If number could include special characters, it might break SVG structure
- Could potentially inject SVG elements

**Fix**: Ensure number is properly escaped or use textContent:
```javascript
const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
textElement.textContent = number; // textContent automatically escapes
```

### 8. ⚠️ No Error Handling

**Location**: `public/js/iframe.js` - multiple locations

**Issue**: No try-catch blocks for error handling.

**Risk**: 
- Errors could crash the iframe
- No graceful degradation
- Poor user experience

**Fix**: Add error handling:
```javascript
try {
    renderNumber(number);
} catch (error) {
    console.error('Error rendering number:', error);
    // Show error message to user
}
```

### 9. ⚠️ Hardcoded Origin in main.js

**Location**: `public/js/main.js` - line 4

**Issue**: Hardcoded origin instead of using `window.location.origin`.

```javascript
const IFRAME_ORIGIN = 'http://localhost:3000'; // Hardcoded!
```

**Risk**: 
- Won't work in production with different domains
- Security misconfiguration
- Breaks when deployed to different environments

**Fix**: Use dynamic origin:
```javascript
const IFRAME_ORIGIN = window.location.origin;
```

### 10. ⚠️ No HTTPS Enforcement

**Issue**: Application doesn't enforce HTTPS.

**Risk**: 
- Messages could be intercepted (MITM attacks)
- Sensitive data could be exposed
- PostMessage communication could be compromised

**Fix**: 
- Use HTTPS in production
- Add HSTS headers
- Redirect HTTP to HTTPS

### 11. ⚠️ No Frame Ancestors Protection

**Location**: Missing HTTP headers

**Issue**: No `X-Frame-Options` or CSP `frame-ancestors` to control who can embed the iframe.

**Risk**: 
- Any website could embed your iframe (clickjacking)
- Could be used in phishing attacks
- Brand reputation risk

**Fix**: Add frame protection:
```javascript
// In server.js
app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    // Or use CSP frame-ancestors
    next();
});
```

## Security Best Practices Summary

1. ⚠️ **Always verify origin** - Critical! Never use '*' or disable origin checks (demonstrated in demo-malicious.html)
2. ❌ **Validate all input** - Add input validation
3. ❌ **Use textContent instead of innerHTML** - Safer DOM manipulation
4. ❌ **Implement CSP** - Prevent XSS attacks
5. ❌ **Add rate limiting** - Prevent DoS attacks
6. ❌ **Add error handling** - Graceful degradation
7. ❌ **Use dynamic origins** - Don't hardcode
8. ❌ **Enforce HTTPS** - Encrypt communication
9. ❌ **Protect frame embedding** - Control who can embed
10. ❌ **Validate message structure** - Ensure data integrity

## Priority Fixes

**High Priority:**
1. **Always verify origin** - Never disable origin checks (Issue #1)
2. Fix hardcoded origin in main.js
3. Add input validation
4. Replace innerHTML with safer methods

**Medium Priority:**
4. Add CSP headers
5. Add error handling
6. Add message structure validation

**Low Priority:**
7. Add rate limiting
8. Add frame protection headers
9. Enforce HTTPS

