# Number Selector with iFrame PostMessage

A Node.js web application that allows users to select a number (1-10) and display it in an iframe using PostMessage communication.

## Features

- Interactive number selector (1-10)
- Real-time communication between parent page and iframe using PostMessage API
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

The application will be available at `http://localhost:3000`

## How It Works

1. The main page (`index.html`) displays 10 clickable number buttons
2. When a number is selected, it's sent to the iframe using `postMessage()`
3. The iframe (`iframe.html`) listens for messages and renders the selected number as an SVG image
4. The number is displayed with a smooth fade-in animation

## Project Structure

```
├── server.js          # Express server
├── package.json       # Dependencies
├── public/
│   ├── index.html     # Main page with number selector
│   └── iframe.html    # iFrame that receives and displays numbers
└── README.md          # This file
```

