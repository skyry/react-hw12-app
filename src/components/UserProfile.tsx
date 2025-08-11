import React, {useState} from 'react';
import axios from 'axios';
import './UserProfile.css';

interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  phone: string;
  website: string;
}

interface UserProfileState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

interface UserProfileProps {
  loadingDelay?: number;
}

const UserProfile: React.FC<UserProfileProps> = ({loadingDelay = 2000}) => {
  const [state, setState] = useState<UserProfileState>({
    user: null,
    loading: false,
    error: null,
  });

  const fetchUser = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, loadingDelay));
      const response = await axios.get<User>('https://jsonplaceholder.typicode.com/users/1');
      setState({
        user: response.data,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState({
        user: null,
        loading: false,
        error: error instanceof Error ? error.message : 'При завантаженні даних виникла помилка:',
      });
    }
  };

  if (!state.user && !state.loading && !state.error) {
    return (
      <div className="user-profile">
        <h2>Профіль користувача</h2>
        <div className="initial-state" data-testid="initial-state">
          <p>Натисніть кнопку нижче, щоб завантажити інформацію про користувача:</p>
          <button onClick={fetchUser} data-testid="load-profile-button" className="load-button">
            Завантажити профіль
          </button>
        </div>
      </div>
    );
  }

  if (state.loading) {
    return (
      <div className="user-profile">
        <div className="loading" data-testid="loading">
          Завантаження...
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="user-profile">
        <div className="error" data-testid="error">
          При завантаженні даних виникла помилка: {state.error}
        </div>
        <button onClick={fetchUser} data-testid="retry-button">
          Спробувати ще раз
        </button>
      </div>
    );
  }

  if (state.user) {
    return (
      <div className="user-profile" data-testid="user-profile">
        <h2>Профіль користувача</h2>
        <div className="user-info">
          <p data-testid="user-name">
            <strong>Ім'я:</strong> {state.user.name}
          </p>
          <p data-testid="user-email">
            <strong>Email:</strong> {state.user.email}
          </p>
          <p data-testid="user-username">
            <strong>Логін:</strong> {state.user.username}
          </p>
          <p data-testid="user-phone">
            <strong>Телефон:</strong> {state.user.phone}
          </p>
          <p data-testid="user-website">
            <strong>Веб-сайт:</strong> {state.user.website}
          </p>
        </div>
        <button onClick={fetchUser} data-testid="refresh-button">
          Оновити дані
        </button>
      </div>
    );
  }
  return null;
};

export default UserProfile;