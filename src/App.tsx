import React from 'react';
import UserProfile from './components/UserProfile';

const App: React.FC = () => {
  return (
    <div className="App">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <div className="navbar-brand">
            React App Testing on Vitest
          </div>
        </div>
      </nav>

      <div className="container mt-4">
        <h1 className="mb-4 text-center">Тестування асинхронної логіки React-компонентів</h1>
        <UserProfile />
      </div>
    </div>
  );
};

export default App;