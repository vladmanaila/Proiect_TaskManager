import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Signup.css';
import logo from './assets/logo.png';

function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = () => {
    if (!username || !password || !confirmPassword) {
      setError('You must complete all the fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('You must write the same passord');
      return;
    }

  const users = JSON.parse(localStorage.getItem("users") || "[]");
    if (users.find((user: any) => user.username === username)) {
      setError("This username already exists");
      return;
    }

    users.push({ username, password });
    localStorage.setItem("users", JSON.stringify(users));
    setError("");
    alert("Created account");
    navigate("/login");
  };

  return (
    <div className="signup-container">
      <h2>Sign Up</h2>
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
      <input
        type="password"
        placeholder="Confirm password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
      <button onClick={handleSignup}>Create account</button>
      {error && <p className="error">{error}</p>}
      <img src={logo} alt="Logo" className="corner-logo" /> {}
    </div>
  );
}

export default Signup;