const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Получить оценки пользователя
router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const ratings = await pool.query(
      'SELECT book_id, rating FROM ratings WHERE user_id = $1',
      [userId]
    );
    res.json(ratings.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Поставить/обновить оценку
router.post('/', async (req, res) => {
  const { userId, bookId, rating } = req.body;
  if (!userId || !bookId || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Invalid data' });
  }
  try {
    await pool.query(
      `INSERT INTO ratings (user_id, book_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, book_id)
       DO UPDATE SET rating = $3`,
      [userId, bookId, rating]
    );
    res.json({ message: 'Rating saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;