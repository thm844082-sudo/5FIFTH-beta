const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 1019;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('storageposts/cache'));

const STORAGE_DIR = path.join(__dirname, '../storageposts');
const UPLOADS_DIR = path.join(STORAGE_DIR, 'cache');

if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});

const upload = multer({ storage });

// Helper Functions
const getData = (filename) => {
  const filePath = path.join(STORAGE_DIR, filename);
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '[]');
      return [];
    }
    const content = fs.readFileSync(filePath, 'utf8').trim();
    return content ? JSON.parse(content) : [];
  } catch (e) {
    return [];
  }
};

const saveData = (filename, data) => {
  fs.writeFileSync(path.join(STORAGE_DIR, filename), JSON.stringify(data, null, 2));
};

// Routes
app.get('/posts', (req, res) => {
  res.json(getData('posts.json'));
});

app.post('/posts', upload.single('image'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No image uploaded" });

    const posts = getData('posts.json');

    const newPost = {
      id: Date.now(),
      username: req.body.username || "demo_user",
      avatar: req.body.avatar || "https://picsum.photos/id/64/128/128",
      image: `/uploads/${req.file.filename}`,
      caption: req.body.caption || "",
      likes: 0,
      time: "Just now"
    };

    posts.push(newPost);
    saveData('posts.json', posts);

    console.log(`✅ New post uploaded: ${req.file.filename}`);
    res.json({ success: true, post: newPost });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 5FIFTH Server running at http://localhost:${PORT}`);
});