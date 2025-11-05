import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import gamesRouter from './routes/games';
import playersRouter from './routes/players';
import reportsRouter from './routes/reports';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/games', gamesRouter);
app.use('/api/players', playersRouter);
app.use('/api/reports', reportsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Poker Tracker API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

