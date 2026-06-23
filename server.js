const express = require("express");
const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");

const app = express();
app.use(express.json());

// DATABASE
const adapter = new JSONFile("db.json");
const db = new Low(adapter, { posts: [], users: [] });

// START FUNCTION
async function start() {
  await db.read();
  db.data ||= { posts: [], users: [] };

  // HOME
  app.get("/", (req, res) => {
    res.send("Helix API is running 🚀");
  });

  // 📄 GET ALL POSTS
  app.get("/posts", (req, res) => {
    res.json(db.data.posts);
  });

  // 📝 CREATE POST
  app.post("/posts", async (req, res) => {
    const { text, username } = req.body;

    const user = db.data.users.find(u => u.username === username);
    if (!user) {
      return res.json({ message: "User not found" });
    }

    const newPost = {
      id: Date.now(),
      text,
      username,
      likes: 0,
      comments: [], // 💬 NEW
      createdAt: new Date()
    };

    db.data.posts.push(newPost);
    await db.write();

    res.json(newPost);
  });

  // ❤️ LIKE POST
  app.post("/like/:id", async (req, res) => {
    const postId = parseInt(req.params.id);

    const post = db.data.posts.find(p => p.id === postId);
    if (!post) {
      return res.json({ message: "Post not found" });
    }

    post.likes += 1;
    await db.write();

    res.json(post);
  });

  // 💬 ADD COMMENT
  app.post("/comment/:id", async (req, res) => {
    const postId = parseInt(req.params.id);
    const { text, username } = req.body;

    const post = db.data.posts.find(p => p.id === postId);
    if (!post) {
      return res.json({ message: "Post not found" });
    }

    const comment = {
      id: Date.now(),
      text,
      username,
      createdAt: new Date()
    };

    post.comments.push(comment);
    await db.write();

    res.json(post);
  });

  // 📥 GET COMMENTS FOR A POST
  app.get("/comments/:id", (req, res) => {
    const postId = parseInt(req.params.id);

    const post = db.data.posts.find(p => p.id === postId);
    if (!post) {
      return res.json({ message: "Post not found" });
    }

    res.json(post.comments);
  });

  // 👤 SIGNUP
  app.post("/signup", async (req, res) => {
    const { username, password } = req.body;

    const exists = db.data.users.find(u => u.username === username);
    if (exists) {
      return res.json({ message: "User already exists" });
    }

    const newUser = { username, password };
    db.data.users.push(newUser);
    await db.write();

    res.json({ message: "User created", user: newUser });
  });

  // 🔐 LOGIN
  app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const user = db.data.users.find(
      u => u.username === username && u.password === password
    );

    if (!user) {
      return res.json({ message: "Invalid credentials" });
    }

    res.json({ message: "Login successful", user });
  });

  // 🚀 START SERVER
  app.listen(5000, () => {
    console.log("Helix server running on port 5000");
  });
}

start();
