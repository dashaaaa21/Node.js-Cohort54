import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from "jsonwebtoken";
import newDatabase from './database.js';

let app = express();

app.use(express.json());
const isPersistent = true;
const database = newDatabase({ isPersistent });
const SECRET_KEY = 'key-daria-2003';
const SALT_ROUNDS = 10;

const users = new Map();

async function findUser(username) {
  return users.get(username);
}

app.post('/auth/register', async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({
      message: 'Give me name and password!'
    });
  }

  if (username.trim() === '') {
    return res.status(400).json({
      message: 'name can not be empty!'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: 'password must be at least 6 characters long!'
    });
  }

  const existingUser = await findUser(username.trim());
  if (existingUser) {
    return res.status(400).json({
      message: 'name is already taken!'
    });
  }

  const encryptedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const newUser = await database.create({
    username: username.trim(),
    password: encryptedPassword
  });

  users.set(username.trim(), newUser);

  return res.status(201).json({
    id: newUser.id,
    username: newUser.username
  });
});

app.post('/auth/login', async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({
      message: 'Give me name and password!'
    });
  }

  const user = await findUser(username.trim());

  if (!user) {
    return res.status(401).json({
      message: 'not correct name or password'
    });
  }

  const isCorrect = await bcrypt.compare(password, user.password);

  if (!isCorrect) {
    return res.status(401).json({
      message: 'not correct name or password'
    });
  }

  const token = jwt.sign(
      { userId: user.id },
      SECRET_KEY,
      { expiresIn: '24h' }
  );

  return res.status(200).json({ token: token });
});

app.get('/auth/profile', async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: 'Where is the token?'
    });
  }

  const tokenParts = authHeader.split(' ');

  if (tokenParts[0] !== 'Bearer' || !tokenParts[1]) {
    return res.status(401).json({
      message: 'Token is not valid!'
    });
  }

  const token = tokenParts[1];

  let decoded;
  try {
    decoded = jwt.verify(token, SECRET_KEY);
  } catch (error) {
    return res.status(401).json({
      message: 'token is not correct!'
    });
  }

  const user = await database.getById(decoded.userId);

  if (!user) {
    return res.status(401).json({
      message: 'user is not found!'
    });
  }

  return res.status(200).json({
    id: user.id,
    username: user.username
  });
});

app.post('/auth/logout', (req, res) => {
  return res.status(204).send();
});

app.use(express.static('client'));

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
