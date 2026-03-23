import { useState, useEffect } from 'react';
import api from '../api/axios';
import BookCard from './BookCard';

function BookList() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    setLoading(true);
    api.get(`/books?page=${page}&limit=${limit}`)
      .then(res => {
        setBooks(res.data.books);
        setTotal(res.data.total);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <div className="loading">Загрузка книг...</div>;

  const totalPages = Math.ceil(total / limit);

  return (
    <>
      <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Все книги</h2>
      <div className="books-grid">
        {books.map(book => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
      <div className="pagination">
        <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>
          Предыдущая
        </button>
        <span>Страница {page} из {totalPages}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>
          Следующая
        </button>
      </div>
    </>
  );
}

export default BookList;