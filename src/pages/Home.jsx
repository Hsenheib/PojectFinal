import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import '../App.css'; // Assuming this path is correct

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:8801/api/users/check-session", { withCredentials: true })
      .then((response) => setUser(response.data.user))
      .catch(() => setUser(null));
  }, []);

  return (
    <div className="home-container">
      <h1>Welcome to the System</h1>
      <p>Please use the buttons below to access different sections:</p>

      <div className="home-buttons">
        {user?.role === "admin" && <button className="home-btn" onClick={() => navigate("/register")}>Register</button>}
        {user?.role === "user"  && <button className="home-btn" onClick={() => navigate("/requestShift")}>Request Shift</button>}
        {user?.role === "user" && <button className="home-btn" onClick={() => navigate("/VacationRequest")}>Vacation Request</button>}
        {user?.role === "user" && <button className="home-btn" onClick={() => navigate("/MyVacationStatus")}>My Vacation Status</button>}
        {user?.role === "admin" && <button className="home-btn" onClick={() => navigate("/logs")}>Logs</button>}
        {user?.role === "admin" && <button className="home-btn" onClick={() => navigate("/admin/vacations")}>Vacation Admin</button>}
        {user?.role === "user" && <button className="home-btn" onClick={() => navigate("/MySchedule")}>Weekly Schedule</button>}
      </div>
    </div>
  );
};

export default Home;