const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.json());

app.delete('/blogs/:title', (req, res) => {
  const title = req.params.title;
  const filePath = `${title}.txt`;

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    res.send('ok');
  } else {
    res.status(404).send('This post does not exist!');
  }
});

app.put('/blogs/:title', (req, res) => {
  const title = req.params.title;
  const { content } = req.body;

  if (!content) {
    return res.status(400).send('Missing content');
  }

  const filePath = `${title}.txt`;

  if (fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content);
    res.send('ok');
  } else {
    res.status(404).send('This post does not exist!');
  }
});


app.post('/blogs', (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).send('Missing title or content');
  }

  fs.writeFileSync(`${title}.txt`, content);

  res.end('ok');
});



app.get('/blogs/:title', (req, res) => {
  const title = req.params.title;
  const filePath = `${title}.txt`;

  if (fs.existsSync(filePath)) {
    const post = fs.readFileSync(filePath, 'utf-8');
    res.send(post);
  } else {
    res.status(404).send('This post does not exist!');
  }
});

app.get('/', function (req, res) {
  res.send('Hello World')
})


app.listen(3000, () => console.log('Server running on http://localhost:3000'));