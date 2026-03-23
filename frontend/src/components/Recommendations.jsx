import { useState, useEffect } from 'react';
import api from '../api/axios';
import BookCard from './BookCard';

function Recommendations({ userId }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    api.get(`/recommendations/${userId}?limit=10`)
      .then(res => {
        setRecommendations(res.data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [userId]);

  if (!userId) {
    return <div className="loading">Выберите пользователя, чтобы увидеть рекомендации</div>;
  }
  if (loading) return <div className="loading">Загрузка рекомендаций...</div>;
  if (recommendations.length === 0) return <div className="loading">Нет рекомендаций для этого пользователя</div>;

  return (
    <>
      <h2 className="recommendations-title">Рекомендации для вас</h2>
      <div className="books-grid">
        {recommendations.map(book => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );
}

export default Recommendations;