import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

function BookDetail({ userId }) {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [userRating, setUserRating] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);

  useEffect(() => {
    api.get(`/books/${id}`)
      .then(res => setBook(res.data))
      .catch(err => console.error(err));
  }, [id]);

  useEffect(() => {
    if (userId && id) {
      api.get(`/ratings/user/${userId}`)
        .then(res => {
          const ratingObj = res.data.find(r => r.book_id === parseInt(id));
          if (ratingObj) {
            setUserRating(ratingObj.rating);
            setRatingValue(ratingObj.rating);
          } else {
            setUserRating(null);
            setRatingValue(5);
          }
        })
        .catch(err => console.error(err));
    }
  }, [userId, id]);

  const handleRate = async () => {
    if (!userId) return;
    try {
      await api.post('/ratings', {
        userId,
        bookId: id,
        rating: ratingValue
      });
      setUserRating(ratingValue);
      alert('Оценка сохранена!');
    } catch (err) {
      console.error(err);
      alert('Ошибка при сохранении оценки');
    }
  };

  if (!book) return <div>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>{book.title}</h1>
      <p><strong>Автор:</strong> {book.author}</p>
      <p><strong>Жанр:</strong> {book.genre}</p>
      <p>{book.description}</p>
      <img src={book.cover_url} alt={book.title} style={{ maxWidth: '300px' }} />

      <div style={{ marginTop: '20px' }}>
        <h3>Ваша оценка</h3>
        {userRating !== null && <p>Текущая оценка: {userRating} / 5</p>}
        <select value={ratingValue} onChange={e => setRatingValue(Number(e.target.value))}>
          {[1,2,3,4,5].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <button onClick={handleRate} style={{ marginLeft: '10px' }}>Оценить</button>
      </div>
    </div>
  );
}

export default BookDetail;