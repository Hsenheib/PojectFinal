import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Login = ({ setUser }) => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:8801/api/users/login", credentials, {
        withCredentials: true, // ✅ Ensures session is stored
      });

      console.log("✅ Login Response:", res.data); // Debugging

      setUser(res.data.user); // ✅ Store session user data
      navigate("/Home");

    } catch (err) {
      console.error("❌ Login Error:", err.response?.data?.message || "Server error");
      setError(err.response?.data?.message || "❌ Invalid credentials");
    }
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
        <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
        <button type="submit" className="login-btn">Login</button>
      </form>
    </div>
  );
};

export default Login;