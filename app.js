const express = require("express");
const app = express();
app.use(express.json());

let posts = [
  {
    id: 1,
    author: "Admin",
    title: "Welcome to ThoughtSphere",
    content: "Share your thoughts with the world!",
    likes: 0,
    comments: []
  }
];

app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>ThoughtSphere</title>
<style>
body{
font-family:Arial;
background:#f2f2f2;
margin:0;
padding:0;
}
header{
background:#0b57d0;
color:white;
padding:20px;
font-size:28px;
text-align:center;
}
.container{
width:80%;
margin:auto;
padding:20px;
}
.form{
background:white;
padding:20px;
border-radius:10px;
margin-bottom:20px;
}
input,textarea{
width:100%;
padding:12px;
margin:10px 0;
}
button{
padding:10px 15px;
background:#0b57d0;
color:white;
border:none;
cursor:pointer;
}
.post{
background:white;
padding:20px;
margin-bottom:20px;
border-radius:10px;
}
.comment{
margin-left:20px;
font-size:14px;
color:#444;
}
</style>
</head>
<body>
<header>ThoughtSphere</header>

<div class="container">

<div class="form">
<input id="author" placeholder="Your Name">
<input id="title" placeholder="Post Title">
<textarea id="content" placeholder="Write your thoughts"></textarea>
<button onclick="createPost()">Post</button>
</div>

<div id="posts"></div>
</div>

<script>
async function loadPosts(){
let res = await fetch('/posts');
let posts = await res.json();

let html = '';

posts.reverse().forEach(post=>{
html += \`
<div class="post">
<h2>\${post.title}</h2>
<h4>By \${post.author}</h4>
<p>\${post.content}</p>
<button onclick="likePost(\${post.id})">❤️ \${post.likes}</button>

<br><br>

<input id="comment-\${post.id}" placeholder="Write comment">
<button onclick="addComment(\${post.id})">Comment</button>

<div>
\${post.comments.map(c=>'<div class="comment">💬 '+c+'</div>').join('')}
</div>
</div>
\`;
});

document.getElementById('posts').innerHTML = html;
}

async function createPost(){
let author=document.getElementById('author').value;
let title=document.getElementById('title').value;
let content=document.getElementById('content').value;

await fetch('/posts',{
method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify({author,title,content})
});

loadPosts();
}

async function likePost(id){
await fetch('/like/'+id,{method:'POST'});
loadPosts();
}

async function addComment(id){
let comment=document.getElementById('comment-'+id).value;

await fetch('/comment/'+id,{
method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify({comment})
});

loadPosts();
}

loadPosts();
</script>
</body>
</html>
`);
});

app.get("/posts", (req, res) => {
  res.json(posts);
});

app.post("/posts", (req, res) => {
  const newPost = {
    id: Date.now(),
    author: req.body.author,
    title: req.body.title,
    content: req.body.content,
    likes: 0,
    comments: []
  };

  posts.push(newPost);
  res.json(newPost);
});

app.post("/like/:id", (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (post) post.likes++;
  res.json({ success: true });
});

app.post("/comment/:id", (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (post) post.comments.push(req.body.comment);
  res.json({ success: true });
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
