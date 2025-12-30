# Number Selector with iFrame PostMessage

A Node.js web application demonstrating iframe reusability through PostMessage communication. The project includes two separate applications that share the same iframe component, showcasing how a single iframe can be reused across different pages.

## Features

- **Two separate applications** demonstrating iframe reusability:
  - Small numbers selector (1-10)
  - Large numbers selector (101-110)
- **Security demonstration** showing vulnerability when origin verification is disabled
- Real-time communication between parent page and iframe using PostMessage API
- Handshake mechanism for secure and reliable communication
- Beautiful, modern UI with gradient backgrounds
- Number rendered as an image (SVG) in the iframe

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

Start the server:
```bash
npm start
```

The applications will be available at:
- **Small Numbers**: `http://localhost:3000/` (numbers 1-10)
- **Large Numbers**: `http://localhost:3000/large` (numbers 101-110)
- **XSS Demo (Same Origin)**: `http://localhost:3000/xss-exploit` (demonstrates innerHTML vulnerability)

## How It Works

1. Production applications (`index.html` and `index-large.html`) display clickable number buttons
2. When a number is selected, it's sent to the iframe using `postMessage()`
3. The shared iframe (`iframe.html`) listens for messages and renders the selected number as an SVG image
4. The number is displayed with a smooth fade-in animation
5. A handshake mechanism ensures the iframe is ready before communication begins

## iFrame Reusability

This project demonstrates how a single iframe component can be reused across multiple applications:
- Both production pages use the same iframe (`/iframe`) and JavaScript (`js/iframe.js`)
- The iframe doesn't need to know which application is using it
- The PostMessage API allows seamless communication regardless of the source
- The handshake pattern ensures reliable communication from any parent page

## Security Demonstration

The project includes security demos that demonstrate vulnerabilities when security measures are disabled:

### Demo 1: Cross-Origin Attack (Origin Verification)

**⚠️ Warning**: This demo shows what happens when origin verification is disabled.

1. **Disable origin verification in `js/iframe.js`**:
   - Replace `PARENT_ORIGIN` with `'*'` in the `postMessage()` calls
   - Change origin check to: `if (event.origin !== '*') return;` (or comment it out)

2. **Start both servers**:
   ```bash
   # Terminal 1 - Main server
   npm start
   
   # Terminal 2 - Malicious demo server
   npm run demo
   ```

3. **Visit `http://localhost:3001`** - The demo page runs on port 3001 (different origin) but can still inject unauthorized numbers into the iframe on port 3000.

### Demo 2: XSS Attack (innerHTML Vulnerability)

**⚠️ Warning**: This demo shows the XSS vulnerability with innerHTML usage.

1. **Visit `http://localhost:3000/xss-exploit`** - XSS exploit demo (same origin)
2. **Click the red "Inject XSS Payload" button** - Demonstrates how innerHTML can execute malicious scripts
3. You should see an alert popup saying "you failed"

**Why this matters:**
- **Origin Verification**: Without it, ANY website (even from a different origin/port) can send messages to your iframe
- **innerHTML Usage**: Using `innerHTML` with user input allows XSS attacks, even from the same origin
- Malicious sites can manipulate your iframe's content from any origin
- Different ports = different origins (e.g., `localhost:3000` ≠ `localhost:3001`)

**Best Practices**: 
- Always verify `event.origin` in production code to prevent unauthorized cross-origin communication
- Use `textContent` or `createElement` instead of `innerHTML` with user input

## Project Structure

```
├── server.js                  # Express server (port 3000)
├── server-malicious.js        # Malicious demo server (port 3001) for security demonstration
├── package.json               # Dependencies
├── index.html                 # Small numbers page (1-10)
├── index-large.html           # Large numbers page (101-110)
├── iframe.html                # Shared iFrame that receives and displays numbers
├── malicious/                 # Security demonstration files
│   ├── xss-exploit.html              # XSS demo (same origin, port 3000) - JavaScript inline
│   ├── origin-verification.html      # Cross-origin demo (port 3001) - JavaScript inline
│   ├── XSS-EXPLOIT-DEMO.md           # XSS exploit documentation
│   ├── ORIGIN-VERIFICATION-DEMO.md   # Origin verification documentation
│   ├── INPUT-VALIDATION-DEMO.md      # Input validation documentation
│   ├── CSP-DEMO.md                   # Content Security Policy documentation
│   ├── MESSAGE-STRUCTURE-VALIDATION-DEMO.md  # Message structure validation documentation
│   ├── RATE-LIMITING-DEMO.md         # Rate limiting documentation
│   ├── SVG-INJECTION-DEMO.md         # SVG injection documentation
│   ├── ERROR-HANDLING-DEMO.md        # Error handling documentation
│   ├── HARDCODED-ORIGIN-DEMO.md      # Hardcoded origin documentation
│   ├── HTTPS-ENFORCEMENT-DEMO.md     # HTTPS enforcement documentation
│   └── FRAME-ANCESTORS-DEMO.md       # Frame ancestors protection documentation
├── css/                       # Shared stylesheets
│   ├── style.css              # Styles for main pages
│   └── iframe.css             # Styles for iframe
├── js/                        # Production JavaScript files
│   ├── main.js                # JavaScript for production pages
│   └── iframe.js              # JavaScript for iframe
├── SECURITY-ISSUES.md         # Comprehensive security analysis
└── README.md                  # This file
```

## Routes

**Production (port 3000):**
- `/` → `index.html`
- `/large` → `index-large.html`
- `/iframe` → `iframe.html`
- `/xss-exploit` → `malicious/xss-exploit.html`

**Malicious Demo (port 3001):**
- `/` → `malicious/origin-verification.html`

