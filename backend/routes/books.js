const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Получить все книги (с пагинацией)
router.get('/', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  try {
    const books = await pool.query(
      'SELECT * FROM books ORDER BY id LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    const total = await pool.query('SELECT COUNT(*) FROM books');
    res.json({
      books: books.rows,
      total: parseInt(total.rows[0].count),
      page,
      limit
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Получить одну книгу по id
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const book = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
    if (book.rows.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;