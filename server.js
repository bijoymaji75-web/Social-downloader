const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/info', (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL required' });
    
    exec(`yt-dlp -j --no-playlist "${url}"`, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout) => {
        if (error) return res.status(500).json({ error: 'Failed to fetch' });
        try {
            const info = JSON.parse(stdout);
            res.json({
                success: true,
                title: info.title,
                duration: info.duration,
                thumbnail: info.thumbnail,
                author: info.uploader || info.channel
            });
        } catch (e) {
            res.status(500).json({ error: 'Parse error' });
        }
    });
});

app.post('/api/download', (req, res) => {
    const { url, type = 'video' } = req.body;
    if (!url) return res.status(400).json({ error: 'URL required' });
    
    res.json({ error: 'Download feature requires yt-dlp. Use local version for downloads.' });
});

app.listen(PORT, () => console.log(`Server on ${PORT}`));
