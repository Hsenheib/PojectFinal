import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Register = () => {
  const [user, setUser] = useState({ name: "", email: "", password: "", role: "user" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ✅ Password Validation
  const validatePassword = (password) => {
    const minLength = /.{8,}/;
    const hasUppercase = /[A-Z]/;
    const hasLowercase = /[a-z]/;
    const hasNumber = /\d/;
    const hasSpecialChar = /[@$!%*?&]/;

    if (!minLength.test(password)) return "Password must be at least 8 characters long.";
    if (!hasUppercase.test(password)) return "Password must include at least 1 uppercase letter.";
    if (!hasLowercase.test(password)) return "Password must include at least 1 lowercase letter.";
    if (!hasNumber.test(password)) return "Password must include at least 1 number.";
    if (!hasSpecialChar.test(password)) return "Password must include at least 1 special character (@$!%*?&).";
    
    return "";
  };

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });

    if (e.target.name === "password") {
      setError(validatePassword(e.target.value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // ✅ Check password before submitting
    const passwordValidation = validatePassword(user.password);
    if (passwordValidation) {
      setError(passwordValidation);
      return;
    }

    try {
      await axios.post("http://localhost:8801/api/users/register", user, { withCredentials: true });
      alert("User registered successfully!");
      navigate("/Home");
    } catch (err) {
      setError(err.response?.data?.message || "❌ Registration failed");
    }
  };

  return (
    <div className="register-container">
      <h2>Register</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Name:</label>
        <input type="text" name="name" placeholder="Name" onChange={handleChange} required />

        <label>Email:</label>
        <input type="email" name="email" placeholder="Email" onChange={handleChange} required />

        <label>Password:</label>
        <input type="password" name="password" placeholder="Password" onChange={handleChange} required />

        <button type="submit">Register new user</button>
      </form>
    </div>
  );
};

export default Register;