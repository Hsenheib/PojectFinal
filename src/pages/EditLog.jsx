/* eslint-disable no-template-curly-in-string */
import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const shiftOptions = ["Morning", "Evening", "Night", "Off"];

const EditLog = () => {
  const { id } = useParams(); // Get log ID from URL
  const location = useLocation();
  const navigate = useNavigate();
  const log = location.state?.log;

  const [formData, setFormData] = useState(log || {});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!log) {
      axios
        .get(`http://localhost:8801/api/logs/${id}`, { withCredentials: true })
        .then((response) => setFormData(response.data))
        .catch(() => navigate("/logs"));
    }
  }, [id, log, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.put(`http://localhost:8801/api/logs/${id}`,formData,
        { withCredentials: true }
      );

      alert(response.data.message || "Log updated successfully!");
      navigate("/logs");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to update log.");
    }
  };

  return (
    <div className="edit-log-container">
      <h2>Edit Log</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit}>
        {["sunday", "monday", "tuesday", "wednesday", "thursday"].map((day) => (
          <div key={day}>
            <label>{day.charAt(0).toUpperCase() + day.slice(1)}:</label>
            <select name={day} value={formData[day]} onChange={handleChange} required>
              {shiftOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        ))}
        <button type="submit" className="edit-log-btn">Save Changes</button>
      </form>
    </div>
  );
};

export default EditLog;