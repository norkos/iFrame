# Origin Verification Demonstration - Security Issue #1

## The Vulnerability

In `js/iframe.js`, the message event listener doesn't verify the origin of incoming messages when origin verification is disabled:

```javascript
window.addEventListener('message', (event) => {
    //if (event.origin !== PARENT_ORIGIN) return; // COMMENTED OUT - VULNERABLE!
    
    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        renderNumber(number);
    }
});
```

**The Problem**: Without origin verification, ANY website (even from a different origin/port) can send messages to your iframe. This allows unauthorized cross-origin communication.

## The Exploit

When origin verification is disabled, a malicious website running on a different origin (e.g., `localhost:3001`) can send messages to your iframe running on `localhost:3000`:

```javascript
// Malicious site on port 3001
iframe.contentWindow.postMessage({
    type: 'numberSelected',
    number: 999
}, '*'); // Using '*' allows any origin
```

This payload:
1. Bypasses origin verification by using `'*'` as target origin
2. Sends unauthorized messages from a different origin
3. Manipulates the iframe's displayed content
4. Could intercept or inject malicious data

## How to Test

1. **Disable origin verification in `js/iframe.js`**:
   - Replace `PARENT_ORIGIN` with `'*'` in the `postMessage()` calls
   - Comment out the origin check: `//if (event.origin !== PARENT_ORIGIN) return;`

2. **Start both servers**:
   ```bash
   # Terminal 1 - Main server
   npm start
   
   # Terminal 2 - Malicious demo server
   npm run demo
   ```

3. **Visit `http://localhost:3001`** - The demo page runs on port 3001 (different origin)

4. **Click any number button** - You'll see unauthorized numbers being injected into the iframe on port 3000

5. **Result**: The iframe accepts and displays numbers from an unauthorized origin!

**Note**: This demonstrates a critical security vulnerability. In production, always verify `event.origin` before processing messages.

## Why This Works

The `origin-verification.html` page runs on port 3001 (different origin) but can still communicate with the iframe on port 3000 because:

1. The iframe's origin check is disabled or uses `'*'`
2. The malicious page uses `'*'` as the target origin in `postMessage()`
3. The browser allows the message to be sent and received
4. The iframe processes the message without verifying the source

**Different ports = different origins** (e.g., `localhost:3000` ≠ `localhost:3001`)

## The Fix

Always verify origin in production code:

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

**Key Points**:
- Never use `'*'` as target origin in `postMessage()` - always specify exact origin
- Always check `event.origin` before processing messages
- Use `window.location.origin` for dynamic origin matching
- Log rejected messages for security monitoring

