import React, { useState } from 'react';

interface User {
  username: string;
  password: string;
  name: string;
  gender: string;
  age: string;
  phone: string;
  address: string;
}

interface LoginProps {
  onLogin: (username: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState('');

  // 从localStorage获取用户列表
  const getUsers = (): User[] => {
    try {
      const users = localStorage.getItem('users');
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('获取用户列表失败:', error);
      return [];
    }
  };

  // 保存用户列表到localStorage
  const saveUsers = (users: User[]) => {
    try {
      localStorage.setItem('users', JSON.stringify(users));
    } catch (error) {
      console.error('保存用户列表失败:', error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getUsers();

    if (isRegister) {
      // 注册逻辑
      if (users.some(user => user.username === username)) {
        setMessage('用户名已存在');
        return;
      }

      const newUser: User = { 
        username, 
        password,
        name: name || username, // 如果姓名为空，使用用户名作为默认值
        gender,
        age,
        phone,
        address
      };
      users.push(newUser);
      saveUsers(users);
      setMessage('注册成功，请登录');
      setIsRegister(false);
    } else {
      // 登录逻辑
      const user = users.find(user => user.username === username && user.password === password);
      if (user) {
        localStorage.setItem('currentUser', username);
        // 保存用户信息到localStorage，以便在其他组件中使用
        localStorage.setItem('currentUserInfo', JSON.stringify(user));
        onLogin(username);
      } else {
        setMessage('用户名或密码错误');
      }
    }
  };

  return (
    <div className="login-container">
      <h2>{isRegister ? '注册账号' : '用户登录'}</h2>
      <form onSubmit={handleSubmit} className="login-form">
        <div className="form-group">
          <label>用户名:</label>
          <input
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              // 如果姓名为空，自动填充用户名作为姓名
              if (!name) {
                setName(e.target.value);
              }
            }}
            required
            placeholder="请输入用户名"
          />
        </div>
        <div className="form-group">
          <label>密码:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="请输入密码"
          />
        </div>
        
        {/* 注册时显示额外的个人信息字段 */}
        {isRegister && (
          <>
            <div className="form-group">
              <label>姓名:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入姓名"
              />
            </div>
            
            <div className="form-group">
              <label>性别:</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">请选择性别</option>
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>年龄:</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min="1"
                max="120"
                placeholder="请输入年龄"
              />
            </div>
            
            <div className="form-group">
              <label>电话:</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="请输入电话"
              />
            </div>
            
            <div className="form-group">
              <label>住址:</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="请输入住址"
              />
            </div>
          </>
        )}
        
        {message && <div className="message">{message}</div>}
        <button type="submit" className="login-btn">
          {isRegister ? '注册' : '登录'}
        </button>
        <div className="toggle-mode">
          {isRegister ? '已有账号？' : '没有账号？'}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="toggle-btn"
          >
            {isRegister ? '立即登录' : '立即注册'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;