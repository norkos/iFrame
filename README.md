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

## How It Works

1. Both applications (`index.html` and `index-large.html`) display clickable number buttons
2. When a number is selected, it's sent to the iframe using `postMessage()`
3. The shared iframe (`iframe.html`) listens for messages and renders the selected number as an SVG image
4. The number is displayed with a smooth fade-in animation
5. A handshake mechanism ensures the iframe is ready before communication begins

## iFrame Reusability

This project demonstrates how a single iframe component can be reused across multiple applications:
- Both pages use the same iframe (`/iframe`) and JavaScript (`iframe.js`)
- The iframe doesn't need to know which application is using it
- The PostMessage API allows seamless communication regardless of the source
- The handshake pattern ensures reliable communication from any parent page

## Security Demonstration

The project includes a security demo that demonstrates what happens when origin verification is disabled:

**⚠️ Warning**: The demo shows a security vulnerability. To see it in action:

1. **Disable origin verification in `iframe.js`**:
   - Replace `PARENT_ORIGIN` with `'*'` in the `postMessage()` calls
   - Comment out the origin check: `//if (event.origin !== PARENT_ORIGIN) return;`

2. **Start both servers**:
   ```bash
   # Terminal 1 - Main server
   npm start
   
   # Terminal 2 - Malicious demo server
   npm run demo
   ```

3. **Visit `http://localhost:3001`** - The demo page runs on port 3001 (different origin) but can still inject unauthorized numbers into the iframe on port 3000.

**Why this matters:**
- Without origin verification, ANY website (even from a different origin/port) can send messages to your iframe
- Malicious sites can manipulate your iframe's content from any origin
- Different ports = different origins (e.g., `localhost:3000` ≠ `localhost:3001`)
- Origin verification (`PARENT_ORIGIN` check) is essential for security

**Best Practice**: Always verify `event.origin` in production code to prevent unauthorized cross-origin communication.

## Project Structure

```
├── server.js              # Express server (port 3000)
├── server-malicious.js    # Malicious demo server (port 3001) for security demonstration
├── package.json           # Dependencies
├── public/
│   ├── index.html         # Small numbers page (1-10)
│   ├── index-large.html   # Large numbers page (101-110)
│   ├── demo-malicious.html # Security demo page (shows vulnerability)
│   ├── iframe.html        # Shared iFrame that receives and displays numbers
│   ├── css/
│   │   ├── style.css      # Styles for main pages
│   │   └── iframe.css     # Styles for iframe
│   └── js/
│       ├── main.js        # JavaScript for small numbers page
│       ├── main-large.js  # JavaScript for large numbers page
│       ├── demo-malicious.js # JavaScript for security demo
│       └── iframe.js      # Shared JavaScript for iframe
└── README.md              # This file
```

