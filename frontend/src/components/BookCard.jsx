import { Link } from 'react-router-dom';

function BookCard({ book }) {
  return (
    <div className="book-card">
      <img
        src={book.cover_url || 'https://via.placeholder.com/200x300?text=No+Cover'}
        alt={book.title}
        className="book-cover"
      />
      <div className="book-info">
        <div className="book-title">{book.title}</div>
        <div className="book-author">{book.author}</div>
        <div className="book-genre">{book.genre}</div>
        <Link to={`/book/${book.id}`} className="book-link">
          Подробнее
        </Link>
      </div>
    </div>
  );
}

export default BookCard;