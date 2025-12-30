# Frame Ancestors Protection Demonstration - Security Issue #11

## The Vulnerability

The application has no `X-Frame-Options` or CSP `frame-ancestors` headers to control who can embed the iframe:

```javascript
// server.js - No frame protection headers
const app = express();
// ... no X-Frame-Options or CSP frame-ancestors ...
```

**The Problem**: Without frame protection:
- Any website can embed your iframe (clickjacking risk)
- Could be used in phishing attacks
- Brand reputation risk
- Users might not realize they're interacting with your content
- Malicious sites can overlay your iframe with deceptive content

## The Exploit

When frame protection is missing, any website can embed your iframe:

```html
<!-- Malicious website can embed your iframe -->
<iframe src="http://localhost:3000/iframe"></iframe>

<!-- Or overlay it with deceptive content -->
<div style="position: absolute; z-index: 9999;">
    <p>Click here to win a prize!</p>
</div>
<iframe src="http://localhost:3000/iframe" style="opacity: 0.1;"></iframe>
```

This attack:
1. Embeds your iframe on a malicious site
2. Overlays deceptive content
3. Tricks users into interacting with your content
4. Could be used for phishing or clickjacking
5. Damages your brand reputation

## How to Test

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Create a test HTML file** (e.g., `test-embed.html`):
   ```html
   <!DOCTYPE html>
   <html>
   <head>
       <title>Malicious Embed Test</title>
   </head>
   <body>
       <h1>This is a malicious site</h1>
       <p>Notice how we can embed the iframe:</p>
       <iframe src="http://localhost:3000/iframe" width="400" height="400"></iframe>
   </body>
   </html>
   ```

3. **Open the test file** in a browser

4. **Result**: The iframe loads successfully, demonstrating that any site can embed it

5. **Check headers**:
   ```bash
   curl -I http://localhost:3000/iframe
   # Should show no X-Frame-Options header
   ```

## Why This Matters

Frame protection prevents:
1. **Clickjacking**: Malicious sites overlay your content
2. **Phishing**: Your content used in deceptive ways
3. **Brand abuse**: Your content associated with malicious sites
4. **User confusion**: Users don't know they're on your site
5. **Security risks**: Interaction with your content in untrusted context

## The Fix

### 1. Add X-Frame-Options Header

```javascript
// server.js
app.use((req, res, next) => {
    // Prevent embedding in frames (except same origin)
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    // Or use 'DENY' to prevent all embedding
    // res.setHeader('X-Frame-Options', 'DENY');
    next();
});
```

Options:
- `SAMEORIGIN`: Only same origin can embed
- `DENY`: No one can embed (most restrictive)
- `ALLOW-FROM uri`: Allow specific origin (deprecated, use CSP instead)

### 2. Use CSP frame-ancestors (Recommended)

```javascript
// server.js
app.use((req, res, next) => {
    // CSP frame-ancestors (more flexible than X-Frame-Options)
    res.setHeader('Content-Security-Policy', 
        "frame-ancestors 'self';");
    // Or allow specific origins:
    // "frame-ancestors 'self' https://trusted-site.com;"
    next();
});
```

CSP `frame-ancestors` options:
- `'self'`: Only same origin
- `'none'`: No one can embed (equivalent to DENY)
- `https://example.com`: Allow specific origin
- `https://*.example.com`: Allow subdomains

### 3. Complete Example

```javascript
const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Frame protection middleware
app.use((req, res, next) => {
    // Option 1: X-Frame-Options (simpler, widely supported)
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    
    // Option 2: CSP frame-ancestors (more flexible, modern)
    // Uncomment if you want to use CSP instead
    // res.setHeader('Content-Security-Policy', 
    //     "frame-ancestors 'self';");
    
    next();
});

// ... rest of app setup ...

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
```

### 4. For iframe.html Specifically

If you want to allow embedding but only from trusted sources:

```javascript
// Allow embedding only from your main domain
app.get('/iframe', (req, res) => {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    // Or use CSP for more control:
    // res.setHeader('Content-Security-Policy', 
    //     "frame-ancestors 'self' https://yourdomain.com;");
    res.sendFile(path.join(__dirname, 'public', 'iframe.html'));
});
```

### 5. Testing the Fix

After implementing the fix:

1. **Test same-origin embedding** (should work):
   ```html
   <!-- On http://localhost:3000 -->
   <iframe src="http://localhost:3000/iframe"></iframe>
   ```

2. **Test cross-origin embedding** (should be blocked):
   ```html
   <!-- On http://localhost:3001 -->
   <iframe src="http://localhost:3000/iframe"></iframe>
   <!-- Should be blocked by browser -->
   ```

3. **Verify headers**:
   ```bash
   curl -I http://localhost:3000/iframe
   # Should show: X-Frame-Options: SAMEORIGIN
   ```

## Key Points

- ✅ **Use X-Frame-Options or CSP frame-ancestors**: Prevent unauthorized embedding
- ✅ **Choose appropriate policy**: `SAMEORIGIN` for same-origin only, `DENY` for no embedding
- ✅ **Consider use case**: If iframe is meant to be embedded, use CSP with specific origins
- ✅ **Test thoroughly**: Verify embedding works/doesn't work as expected
- ✅ **Document policy**: Make it clear who can embed your iframe
- ✅ **Monitor violations**: Log attempts to embed from unauthorized origins

## When to Allow Embedding

Sometimes you want to allow embedding (e.g., widget iframe):

```javascript
// Allow embedding from specific trusted domains
res.setHeader('Content-Security-Policy', 
    "frame-ancestors 'self' https://trusted-partner.com https://*.trusted-partner.com;");
```

This allows:
- Same origin (`'self'`)
- Specific trusted domain
- Subdomains of trusted domain

