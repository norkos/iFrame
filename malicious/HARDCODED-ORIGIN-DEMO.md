# Hardcoded Origin Demonstration - Security Issue #9

## The Vulnerability

**Status**: ✅ **FIXED** - This issue has been resolved in the current codebase.

In the previous version of `js/main.js`, the origin was hardcoded:

```javascript
// Previous vulnerable code
const IFRAME_ORIGIN = 'http://localhost:3000'; // Hardcoded!
```

**The Problem**: Hardcoded origins cause:
- Won't work in production with different domains
- Security misconfiguration
- Breaks when deployed to different environments
- Requires code changes for each deployment
- Doesn't adapt to different protocols (HTTP/HTTPS)

## The Exploit

When origins are hardcoded, the application:

1. **Fails in production**:
   - Production domain is different from `localhost:3000`
   - Application breaks when deployed
   - Requires manual code changes

2. **Security misconfiguration**:
   - May use wrong origin in production
   - Could allow unauthorized origins
   - Doesn't adapt to environment

3. **Deployment issues**:
   - Each environment needs code changes
   - Staging, production, development all need different values
   - Error-prone manual configuration

## Current Fix

The issue has been fixed in the current codebase:

```javascript
// Current fixed code in js/main.js
const IFRAME_ORIGIN = window.location.origin; // ✅ Fixed - dynamic origin
```

This fix:
- ✅ Automatically uses the current page's origin
- ✅ Works in any environment (dev, staging, production)
- ✅ Adapts to HTTP/HTTPS automatically
- ✅ No manual configuration needed
- ✅ Secure and maintainable

## How It Was Fixed

The fix uses `window.location.origin` which:
- Returns the protocol, hostname, and port of the current page
- Examples:
  - `http://localhost:3000` (development)
  - `https://example.com` (production)
  - `https://staging.example.com` (staging)
- Automatically adapts to the environment

## Best Practices

When working with origins:

1. **Always use dynamic origins**:
   ```javascript
   const ORIGIN = window.location.origin; // ✅ Good
   const ORIGIN = 'http://localhost:3000'; // ❌ Bad
   ```

2. **For iframe communication**:
   ```javascript
   // In parent page
   const IFRAME_ORIGIN = window.location.origin;
   
   // In iframe
   const PARENT_ORIGIN = window.location.origin;
   ```

3. **For cross-origin scenarios**:
   - Use environment variables for allowed origins
   - Validate against a whitelist
   - Never use `'*'` in production

4. **Configuration management**:
   - Use environment-specific config files
   - Never hardcode origins in source code
   - Use build-time configuration if needed

## Key Points

- ✅ **Fixed**: The codebase now uses `window.location.origin`
- ✅ **Dynamic**: Adapts to any environment automatically
- ✅ **Secure**: Uses the correct origin for the current environment
- ✅ **Maintainable**: No manual configuration needed
- ✅ **Production-ready**: Works in all deployment scenarios

