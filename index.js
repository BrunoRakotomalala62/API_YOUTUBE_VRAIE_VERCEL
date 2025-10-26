
const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get('/recherche', async (req, res) => {
  try {
    const { titre } = req.query;
    
    if (!titre) {
      return res.status(400).json({ error: 'Le paramètre "titre" est requis' });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'YOUTUBE_API_KEY non configurée' });
    }

    const maxResults = 50;
    const youtubeUrl = `https://www.googleapis.com/youtube/v3/search`;
    
    const params = {
      part: 'snippet',
      q: titre,
      type: 'video',
      maxResults: maxResults,
      key: apiKey
    };

    const response = await axios.get(youtubeUrl, { params });

    const videos = response.data.items.map(item => ({
      title: item.snippet.title,
      url: `https://www.youtube.com/watch?v=${item.videoId.videoId}`,
      videoId: item.videoId.videoId
    }));

    const result = {
      nextPageToken: response.data.nextPageToken || null,
      prevPageToken: response.data.prevPageToken || null,
      videos: videos
    };

    res.json(result);
  } catch (error) {
    console.error('Erreur:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Erreur lors de la recherche',
      details: error.response?.data?.error?.message || error.message
    });
  }
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'API YouTube Search',
    usage: '/recherche?titre=YOUR_SEARCH_TERM'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
