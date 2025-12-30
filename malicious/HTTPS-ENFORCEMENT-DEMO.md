# HTTPS Enforcement Demonstration - Security Issue #10

## The Vulnerability

The application doesn't enforce HTTPS:

- No HTTPS redirect
- No HSTS (HTTP Strict Transport Security) headers
- No secure cookie flags
- Messages could be intercepted (MITM attacks)

**The Problem**: Without HTTPS enforcement:
- Messages could be intercepted in transit
- Sensitive data could be exposed
- PostMessage communication could be compromised
- Man-in-the-middle (MITM) attacks are possible
- User data is transmitted in plain text

## The Exploit

When HTTPS is not enforced, attackers can:

1. **Intercept communication**:
   - Messages sent via HTTP are unencrypted
   - Attacker on the same network can see all data
   - PostMessage content is visible in plain text

2. **Man-in-the-Middle (MITM) attacks**:
   - Attacker positions between client and server
   - Intercepts and potentially modifies messages
   - Can inject malicious content

3. **Data exposure**:
   - All communication is visible to network observers
   - Sensitive data transmitted in clear text
   - No protection against eavesdropping

## How to Test

1. **Check current setup**:
   ```bash
   # Application runs on HTTP (not HTTPS)
   npm start  # Runs on http://localhost:3000
   ```

2. **Observe unencrypted communication**:
   - Open browser DevTools → Network tab
   - All requests are over HTTP (not HTTPS)
   - Messages are visible in plain text

3. **Test MITM scenario** (requires network setup):
   - Use a proxy tool (e.g., Burp Suite, OWASP ZAP)
   - Intercept HTTP traffic
   - Observe that messages are unencrypted

4. **Result**: All communication is unencrypted, demonstrating the vulnerability

## Why This Matters

HTTPS provides:
1. **Encryption**: Data is encrypted in transit
2. **Authentication**: Verifies server identity
3. **Integrity**: Detects tampering with data
4. **Privacy**: Protects user data from eavesdroppers
5. **Trust**: Users see secure connection indicators

## The Fix

### 1. Use HTTPS in Production

Set up SSL/TLS certificates and run the server over HTTPS:

```javascript
// server.js with HTTPS
const https = require('https');
const fs = require('fs');
const express = require('express');

const app = express();
const PORT = 3000;

// SSL certificate options (use real certificates in production)
const options = {
    key: fs.readFileSync('path/to/private-key.pem'),
    cert: fs.readFileSync('path/to/certificate.pem')
};

// ... app setup ...

https.createServer(options, app).listen(PORT, () => {
    console.log(`HTTPS server running at https://localhost:${PORT}`);
});
```

### 2. Redirect HTTP to HTTPS

```javascript
// Redirect all HTTP to HTTPS
app.use((req, res, next) => {
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
        return next();
    }
    res.redirect(`https://${req.headers.host}${req.url}`);
});
```

### 3. Add HSTS Headers

```javascript
// Add HSTS (HTTP Strict Transport Security) header
app.use((req, res, next) => {
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
});
```

### 4. Complete Example

```javascript
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const FORCE_HTTPS = process.env.FORCE_HTTPS === 'true';

// Force HTTPS in production
if (FORCE_HTTPS) {
    app.use((req, res, next) => {
        // Check if request is secure (HTTPS)
        const isSecure = req.secure || 
                        req.headers['x-forwarded-proto'] === 'https' ||
                        req.headers['x-forwarded-ssl'] === 'on';
        
        if (!isSecure) {
            // Redirect to HTTPS
            return res.redirect(301, `https://${req.headers.host}${req.url}`);
        }
        
        // Add HSTS header
        res.setHeader('Strict-Transport-Security', 
            'max-age=31536000; includeSubDomains; preload');
        
        next();
    });
}

// ... rest of app setup ...

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    if (FORCE_HTTPS) {
        console.log('⚠️  HTTPS enforcement enabled');
    }
});
```

### 5. Using a Reverse Proxy (Recommended for Production)

Use nginx or similar to handle HTTPS:

```nginx
# nginx configuration
server {
    listen 80;
    server_name example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name example.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Key Points

- ✅ **Use HTTPS in production**: Always use SSL/TLS certificates
- ✅ **Redirect HTTP to HTTPS**: Force secure connections
- ✅ **Add HSTS headers**: Prevent protocol downgrade attacks
- ✅ **Use secure cookies**: Set `Secure` flag on cookies
- ✅ **Validate certificates**: Ensure certificates are valid and trusted
- ✅ **Use reverse proxy**: Consider nginx/cloudflare for HTTPS termination
- ✅ **Test HTTPS setup**: Verify HTTPS works correctly before deployment

## Development vs Production

- **Development**: HTTP is acceptable for local development
- **Production**: HTTPS is mandatory for security
- **Staging**: Should mirror production (use HTTPS)
- **Testing**: Test HTTPS configuration thoroughly

