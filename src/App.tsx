import React, { useState, useEffect } from 'react';
import './App.css';
import PieceworkManager from './components/PieceworkManager';
import Login from './components/Login';

function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  // 检查用户是否已登录
  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const handleLogin = (username: string) => {
    setCurrentUser(username);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentUserInfo');
    setCurrentUser(null);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1 className="app-title">工厂记件管理系统</h1>
        {currentUser && (
          <div className="user-info">
            <span>欢迎, {currentUser}</span>
            <button onClick={handleLogout} className="logout-btn">退出登录</button>
          </div>
        )}
      </header>
      <main>
        {currentUser ? (
          <PieceworkManager username={currentUser} />
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </main>
    </div>
  );
}

export default App;