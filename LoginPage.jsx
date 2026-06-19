import { useState } from 'react';

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      console.log('1️⃣ Sending login request for:', username);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      console.log('2️⃣ Response status:', res.status);
      const data = await res.json();
      console.log('3️⃣ Response data:', data);
      
      if (!res.ok) {
        throw new Error(data.message || 'نام کاربری یا رمز عبور اشتباه است');
      }
      
      console.log('4️⃣ Saving token to localStorage...');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      
      console.log('5️⃣ Token saved. Verifying:', localStorage.getItem('token'));
      console.log('6️⃣ Calling onLogin...');
      onLogin(data);
    } catch (err) {
      console.error('❌ Login error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>ورود به سیستم</h2>
        <p>مدیریت انبار</p>
        
        <form onSubmit={handleSubmit}>
          <div>
            <label className="login-label">نام کاربری</label>
            <input
              type="text"
              className="login-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              required
            />
          </div>
          
          <div style={{ marginTop: '16px' }}>
            <label className="login-label">رمز عبور</label>
            <input
              type="password"
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
            />
          </div>
          
          {error && (
            <div className="login-error" style={{ marginTop: '16px' }}>
              {error}
            </div>
          )}
          
          <button 
            type="submit" 
            className="login-btn"
            disabled={loading}
            style={{ marginTop: '24px' }}
          >
            {loading ? 'در حال ورود...' : 'ورود به سیستم'}
          </button>
        </form>
        
        <div className="login-footer">
          <div>👤 admin / 123456</div>
          <div>👤 staff / 123456</div>
        </div>
      </div>
    </div>
  );
}