import React from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import './styles/header.css'; // Assuming this path is correct

function Header({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:8801/api/users/logout", {}, { withCredentials: true });
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="header">
      <div className="logo-container">
        <h1 className="project-name">Worked Constraints</h1>
      </div>
      
      <nav className="nav">
        <ul>
          
          {user &&<li><Link to="/home">Home</Link></li>}
          <li><Link to="/about">About</Link></li>
          <li><Link to="/contact">Contact</Link></li>
          {!user ? (
            <li><Link to="/login">Login</Link></li>
            
          ) : (
            <li><Link onClick={handleLogout}>Logout</Link></li>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default Header;