// VidStream Backend - Simplified for Free Hosting
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Simple in-memory storage (for free tier demo)
let videos = [
  {
    id: 1,
    title: "Welcome to VidStream!",
    channel: "VidStream Official",
    channelId: 1,
    thumbnail: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=450&fit=crop",
    duration: "2:30",
    views: 1000,
    likes: 100,
    uploadTime: "1 day ago",
    subscribers: "10K",
    description: "Welcome to VidStream - your video streaming platform!",
    comments: []
  }
];

let users = [];
let comments = [];

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Get all videos
app.get('/api/videos', (req, res) => {
  res.json(videos);
});

// Get video by ID
app.get('/api/videos/:id', (req, res) => {
  const video = videos.find(v => v.id === parseInt(req.params.id));
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }
  res.json(video);
});

// Search videos
app.get('/api/videos/search', (req, res) => {
  const { q } = req.query;
  const results = videos.filter(v => 
    v.title.toLowerCase().includes(q.toLowerCase()) ||
    v.channel.toLowerCase().includes(q.toLowerCase())
  );
  res.json(results);
});

// Upload video (simplified - stores metadata only)
app.post('/api/videos/upload', (req, res) => {
  const { title, description, thumbnail, duration } = req.body;
  
  const newVideo = {
    id: videos.length + 1,
    title,
    description,
    thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800&h=450&fit=crop',
    duration: duration || '0:00',
    channel: 'User Channel',
    channelId: 999,
    views: 0,
    likes: 0,
    uploadTime: 'Just now',
    subscribers: '0',
    comments: []
  };
  
  videos.push(newVideo);
  res.status(201).json(newVideo);
});

// Like video
app.post('/api/videos/:id/like', (req, res) => {
  const video = videos.find(v => v.id === parseInt(req.params.id));
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }
  
  video.likes += 1;
  res.json({ likes: video.likes });
});

// Get comments
app.get('/api/videos/:id/comments', (req, res) => {
  const videoComments = comments.filter(c => c.videoId === parseInt(req.params.id));
  res.json(videoComments);
});

// Add comment
app.post('/api/videos/:id/comments', (req, res) => {
  const { text, user } = req.body;
  
  const newComment = {
    id: comments.length + 1,
    videoId: parseInt(req.params.id),
    user: user || 'Anonymous',
    text,
    time: 'Just now',
    likes: 0
  };
  
  comments.push(newComment);
  
  // Update video comment count
  const video = videos.find(v => v.id === parseInt(req.params.id));
  if (video && video.comments) {
    video.comments.push(newComment);
  }
  
  res.status(201).json(newComment);
});

// Increment view count
app.post('/api/videos/:id/view', (req, res) => {
  const video = videos.find(v => v.id === parseInt(req.params.id));
  if (video) {
    video.views += 1;
    res.json({ views: video.views });
  } else {
    res.status(404).json({ error: 'Video not found' });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>VidStream API</title>
  <style>
    body {
      font-family: system-ui;
      max-width: 800px;
      margin: 50px auto;
      padding: 20px;
      background: #0a0a0a;
      color: #fff;
    }
    h1 { color: #ff0050; }
    .endpoint {
      background: #1a1a1a;
      padding: 15px;
      margin: 10px 0;
      border-radius: 8px;
      border-left: 3px solid #ff0050;
    }
    code {
      background: #2a2a2a;
      padding: 2px 6px;
      border-radius: 4px;
    }
    a {
      color: #ff0050;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <h1>🎥 VidStream API</h1>
  <p>Backend is running! Use the frontend HTML file to interact with the API.</p>
  
  <h2>Available Endpoints:</h2>
  
  <div class="endpoint">
    <strong>GET /api/videos</strong><br>
    Get all videos
  </div>
  
  <div class="endpoint">
    <strong>GET /api/videos/:id</strong><br>
    Get specific video
  </div>
  
  <div class="endpoint">
    <strong>POST /api/videos/upload</strong><br>
    Upload new video
  </div>
  
  <div class="endpoint">
    <strong>POST /api/videos/:id/like</strong><br>
    Like a video
  </div>
  
  <div class="endpoint">
    <strong>GET /api/videos/:id/comments</strong><br>
    Get video comments
  </div>
  
  <div class="endpoint">
    <strong>POST /api/videos/:id/comments</strong><br>
    Add comment
  </div>
  
  <h2>Quick Start:</h2>
  <ol>
    <li>Download the <code>vidstream-frontend.html</code> file</li>
    <li>Update the API URL to: <code>${req.protocol}://${req.get('host')}</code></li>
    <li>Open the HTML file in your browser</li>
  </ol>
  
  <p><a href="/health">Check API Health</a></p>
</body>
</html>
  `);
});

app.listen(PORT, () => {
  console.log(`🚀 VidStream API running on port ${PORT}`);
});

module.exports = app;
