const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 7777;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_FILE = path.join(__dirname, 'scores.json');

function initializeDataFile() {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify([]));
    }
}

initializeDataFile();

app.get('/api/scores', (req, res) => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        const scores = JSON.parse(data);
        scores.sort((a, b) => b.score - a.score);
        res.json(scores.slice(0, 10));
    } catch (error) {
        res.status(500).json({ error: 'Failed to read scores' });
    }
});

app.post('/api/scores', (req, res) => {
    try {
        const { playerName, score, level } = req.body;
        
        if (!playerName || typeof score !== 'number') {
            return res.status(400).json({ error: 'Invalid data' });
        }
        
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        const scores = JSON.parse(data);
        
        scores.push({
            playerName,
            score,
            level,
            date: new Date().toISOString()
        });
        
        fs.writeFileSync(DATA_FILE, JSON.stringify(scores, null, 2));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to save score' });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
