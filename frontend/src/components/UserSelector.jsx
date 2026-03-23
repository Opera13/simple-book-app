import { useState, useEffect } from 'react';
import api from '../api/axios';

function UserSelector({ selectedUserId, onUserChange }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users')
      .then(res => {
        setUsers(res.data);
        if (res.data.length > 0 && !selectedUserId) {
          onUserChange(res.data[0].id);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Загрузка пользователей...</div>;

  return (
    <div className="user-selector">
      <label htmlFor="user-select">Выберите пользователя:</label>
      <select
        id="user-select"
        value={selectedUserId || ''}
        onChange={(e) => onUserChange(Number(e.target.value))}
      >
        {users.map(user => (
          <option key={user.id} value={user.id}>
            {user.name} ({user.email})
          </option>
        ))}
      </select>
    </div>
  );
}

export default UserSelector;