# Rate Limiting Demonstration - Security Issue #6

## The Vulnerability

In `js/iframe.js`, the message event listener has no protection against message flooding:

```javascript
window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        renderNumber(number); // Called for every message, no throttling!
    }
});
```

**The Problem**: There's no rate limiting or throttling mechanism:
- An attacker could send thousands of messages per second
- Each message triggers `renderNumber()`, which manipulates the DOM
- Could cause performance issues or crash the iframe
- Could be used for DoS (Denial of Service) attacks

## The Exploit

When rate limiting is missing, an attacker can flood the iframe with messages:

```javascript
// Malicious script that floods the iframe
const iframe = document.querySelector('iframe');
for (let i = 0; i < 10000; i++) {
    iframe.contentWindow.postMessage({
        type: 'numberSelected',
        number: Math.floor(Math.random() * 1000)
    }, window.location.origin);
}
```

This attack:
1. Sends thousands of messages rapidly
2. Each message triggers DOM manipulation
3. Browser becomes unresponsive
4. Iframe may crash or freeze
5. User experience is severely degraded

## How to Test

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Open browser console** on any page with the iframe

3. **Flood the iframe with messages**:
   ```javascript
   // In browser console
   const iframe = document.querySelector('iframe');
   
   // Send 1000 messages rapidly
   for (let i = 0; i < 1000; i++) {
       iframe.contentWindow.postMessage({
           type: 'numberSelected',
           number: i
       }, window.location.origin);
   }
   ```

4. **Observe**:
   - Browser may become unresponsive
   - Console may show performance warnings
   - Iframe may freeze or crash
   - High CPU usage

5. **Result**: The iframe is overwhelmed by the message flood, demonstrating the vulnerability

## Why This Works

The message handler processes every message immediately:

1. No throttling mechanism exists
2. Each message triggers expensive DOM operations
3. Rapid message sending overwhelms the browser
4. No protection against DoS attacks
5. Performance degrades significantly

## The Fix

Implement rate limiting/throttling:

```javascript
let lastMessageTime = 0;
const MESSAGE_THROTTLE = 100; // ms - minimum time between messages

window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    
    // Rate limiting: ignore messages too close together
    const now = Date.now();
    if (now - lastMessageTime < MESSAGE_THROTTLE) {
        console.warn('Message throttled - too frequent');
        return;
    }
    lastMessageTime = now;
    
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        renderNumber(number);
    }
});
```

Or use debouncing for better UX:

```javascript
let messageTimeout = null;
const MESSAGE_DEBOUNCE = 100; // ms

window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    
    if (event.data && event.data.type === 'numberSelected') {
        // Clear previous timeout
        if (messageTimeout) {
            clearTimeout(messageTimeout);
        }
        
        // Debounce: only process the last message after delay
        messageTimeout = setTimeout(() => {
            const number = event.data.number;
            renderNumber(number);
        }, MESSAGE_DEBOUNCE);
    }
});
```

Or implement a more sophisticated rate limiter:

```javascript
class RateLimiter {
    constructor(maxMessages, timeWindow) {
        this.maxMessages = maxMessages;
        this.timeWindow = timeWindow;
        this.messages = [];
    }
    
    isAllowed() {
        const now = Date.now();
        // Remove messages outside time window
        this.messages = this.messages.filter(time => now - time < this.timeWindow);
        
        if (this.messages.length >= this.maxMessages) {
            return false;
        }
        
        this.messages.push(now);
        return true;
    }
}

const rateLimiter = new RateLimiter(10, 1000); // 10 messages per second

window.addEventListener('message', (event) => {
    if (event.origin !== PARENT_ORIGIN) return;
    
    if (!rateLimiter.isAllowed()) {
        console.warn('Rate limit exceeded - message rejected');
        return;
    }
    
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        renderNumber(number);
    }
});
```

**Key Points**:
- Implement throttling to limit message frequency
- Use debouncing for better user experience
- Consider rate limiting per time window
- Log rate limit violations for monitoring
- Balance security with usability

