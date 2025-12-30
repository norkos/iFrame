const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Serve production pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/large', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index-large.html'));
});

app.get('/iframe', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'iframe.html'));
});

// Serve malicious demo pages
app.get('/xss-exploit', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'malicious', 'xss-exploit.html'));
});

// Serve static files
app.use('/css', express.static(path.join(__dirname, 'public', 'css')));
app.use('/js', express.static(path.join(__dirname, 'public', 'js')));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

