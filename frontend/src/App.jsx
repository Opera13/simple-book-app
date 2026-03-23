import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useState } from 'react';
import UserSelector from './components/UserSelector';
import BookList from './components/BookList';
import BookDetail from './components/BookDetail';
import Recommendations from './components/Recommendations';

function App() {
  const [userId, setUserId] = useState(null);

  return (
    <BrowserRouter>
      <div className="header">
        <div className="container">
          <h1>📚 Book Recommendation System</h1>
        </div>
      </div>
      <div className="container">
        <UserSelector selectedUserId={userId} onUserChange={setUserId} />
        <div className="nav">
          <Link to="/">Книги</Link>
          <Link to="/recommendations">Рекомендации</Link>
        </div>
        <Routes>
          <Route path="/" element={<BookList />} />
          <Route path="/book/:id" element={<BookDetail userId={userId} />} />
          <Route path="/recommendations" element={<Recommendations userId={userId} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;