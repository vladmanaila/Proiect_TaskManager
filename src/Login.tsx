import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import logo from './assets/logo.png';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = () => {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(
      (user: any) => user.username === username && user.password === password
    );
    if (user) {
      setError("");
      localStorage.setItem("currentUser", user.username);
      alert("Connected");
      navigate("/dashboard");
    } else {
      setError("Incorrect username or password");
    }
  };

  return (
    <div className="login-page"> {}
      <div className="signup-button">
        <button onClick={() => navigate('/signup')}>Sign Up</button>
      </div>
      <div className="login-container">
        <h2>Authentification</h2>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleLogin}>Log in</button>
        {error && <p>{error}</p>}
      </div>

      <img src={logo} alt="Logo" className="corner-logo" /> {}
    </div>
  );
}

export default Login;
