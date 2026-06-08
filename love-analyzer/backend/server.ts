import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import * as authController from './src/controllers/authController';
import * as contextController from './src/controllers/contextController';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);

// Context/Analysis Routes
app.post('/api/analyze', contextController.analyze);
app.get('/api/history/:member_id', contextController.getHistory);

app.get('/', (req, res) => {
  res.send('Love Signal Analyzer API is running (TypeScript)');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
