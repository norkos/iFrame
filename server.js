const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Serve static files
app.use(express.static('public'));

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve large numbers page
app.get('/large', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index-large.html'));
});

// Serve iframe page
app.get('/iframe', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'iframe.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

