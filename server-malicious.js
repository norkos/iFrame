const express = require('express');
const path = require('path');

const app = express();
const PORT = 3001;

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'malicious', 'origin-verification.html'));
});

app.use('/css', express.static(path.join(__dirname, 'public', 'css')));
app.use('/malicious/js', express.static(path.join(__dirname, 'public', 'malicious', 'js')));


app.listen(PORT, () => {
  console.log(`Demo server running at http://localhost:${PORT}`);
  console.log('⚠️  This demonstrates security vulnerability when origin verification is disabled');
});

