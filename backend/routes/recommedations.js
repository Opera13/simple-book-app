const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Косинусная схожесть между двумя пользователями
function cosineSimilarity(ratingsA, ratingsB) {
  const commonBooks = Object.keys(ratingsA).filter(bookId => ratingsB[bookId]);
  if (commonBooks.length === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let bookId of commonBooks) {
    const rA = ratingsA[bookId];
    const rB = ratingsB[bookId];
    dot += rA * rB;
    normA += rA * rA;
    normB += rB * rB;
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit) || 10;

  try {
    // 1. Получаем все оценки всех пользователей
    const ratingsQuery = await pool.query(`
      SELECT user_id, book_id, rating FROM ratings
    `);
    const allRatings = ratingsQuery.rows;

    // 2. Преобразуем в структуру: userRatings[userId][bookId] = rating
    const userRatings = {};
    allRatings.forEach(({ user_id, book_id, rating }) => {
      if (!userRatings[user_id]) userRatings[user_id] = {};
      userRatings[user_id][book_id] = rating;
    });

    const currentUserRatings = userRatings[userId] || {};

    // 3. Вычисляем схожесть с каждым другим пользователем
    const similarities = [];
    for (let otherUserId in userRatings) {
      if (otherUserId == userId) continue;
      const sim = cosineSimilarity(currentUserRatings, userRatings[otherUserId]);
      if (sim > 0) {
        similarities.push({ userId: otherUserId, similarity: sim });
      }
    }

    // Сортируем по убыванию схожести
    similarities.sort((a, b) => b.similarity - a.similarity);
    const topSimilarUsers = similarities.slice(0, 10); // берём 10 самых похожих

    // 4. Собираем книги, которые понравились похожим пользователям,
    //    но не оценены текущим пользователем
    const candidateScores = {};

    for (let { userId: similarUserId, similarity } of topSimilarUsers) {
      const similarRatings = userRatings[similarUserId];
      for (let bookId in similarRatings) {
        if (!currentUserRatings[bookId]) {
          // вес = оценка * коэффициент схожести
          const score = similarRatings[bookId] * similarity;
          if (!candidateScores[bookId]) candidateScores[bookId] = 0;
          candidateScores[bookId] += score;
        }
      }
    }

    // Преобразуем в массив и сортируем по убыванию score
    let recommendations = Object.entries(candidateScores)
      .map(([bookId, score]) => ({ bookId: parseInt(bookId), score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    // Получаем полную информацию о книгах
    if (recommendations.length === 0) {
      // Если нет рекомендаций, выдаём самые популярные книги (по количеству оценок)
      const popular = await pool.query(`
        SELECT b.*, COUNT(r.id) as rating_count
        FROM books b
        LEFT JOIN ratings r ON b.id = r.book_id
        GROUP BY b.id
        ORDER BY rating_count DESC, b.id
        LIMIT $1
      `, [limit]);
      return res.json(popular.rows);
    }

    const bookIds = recommendations.map(r => r.bookId);
    const booksQuery = await pool.query(
      `SELECT * FROM books WHERE id = ANY($1::int[])`,
      [bookIds]
    );
    const bookMap = {};
    booksQuery.rows.forEach(book => { bookMap[book.id] = book; });

    const result = recommendations.map(rec => ({
      ...bookMap[rec.bookId],
      recommendation_score: rec.score
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;