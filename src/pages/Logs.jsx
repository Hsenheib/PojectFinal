import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import './styles/logs.css';

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
const shifts = ["Morning", "Evening", "Night"];

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:8801/api/users/check-session", { withCredentials: true })
      .then((response) => setUser(response.data.user))
      .catch(() => navigate("/login"));
  }, [navigate]);

  useEffect(() => {
    if (user) {
      axios
        .get("http://localhost:8801/api/logs", { withCredentials: true })
        .then((res) => setLogs(res.data))
        .catch((err) => console.error("Error fetching logs:", err));
    }
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this log?")) return;

    try {
      await axios.delete(`http://localhost:8801/api/logs/${id}`, { withCredentials: true });
      setLogs((prevLogs) => prevLogs.filter((log) => log.id !== id));
      alert("✅ Log deleted successfully!");
    } catch (error) {
      console.error("Error deleting log:", error.response?.data?.message || "Server error");
      alert(error.response?.data?.message || "Failed to delete log.");
    }
  };

  const handleFinalize = async (id) => {
    if (!window.confirm("Are you sure you want to finalize this schedule?")) return;
    try {
      await axios.put(`http://localhost:8801/api/logs/finalize/${id}`, {}, { withCredentials: true });
      alert("✅ Schedule finalized!");
      // refresh logs
      const res = await axios.get("http://localhost:8801/api/logs", { withCredentials: true });
      setLogs(res.data);
    } catch (err) {
      console.error("❌ Finalize error:", err);
      alert("Failed to finalize schedule.");
    }
  };

  const getUsersForShift = (day, shift) => {
    return logs
      .filter(log => log[day.toLowerCase()] === shift)
      .map(log => log.user_name)
      .join(", ") || "-";
  };

  return (
    <div className="logs-container">
      <h2>Shift Logs</h2>
      {logs.length === 0 ? (
        <p>No logs available.</p>
      ) : (
        <>
          <table className="logs-table">
            <thead>
              <tr>
                <th>User</th>
                {days.map(day => <th key={day}>{day}</th>)}
                <th>Created At</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.user_name}</td>
                  <td>{log.sunday}</td>
                  <td>{log.monday}</td>
                  <td>{log.tuesday}</td>
                  <td>{log.wednesday}</td>
                  <td>{log.thursday}</td>
                  <td>{new Date(log.created_at).toLocaleString()}</td>
                  <td>
                    {log.is_finalized ? (
                      <span style={{ color: "green", fontWeight: "bold" }}>✅ Finalized</span>
                    ) : (
                      <span style={{ color: "red", fontWeight: "bold" }}>❌ Not Finalized</span>
                    )}
                  </td>
                  <td>
                    <button className="log-btn" onClick={() => navigate(`/edit-log/${log.id}`, { state: { log } })}>
                      Edit Log
                    </button>
                    <button className="log-btn" onClick={() => handleDelete(log.id)}>
                      Delete Log
                    </button>
                    {user?.role === "admin" && !log.is_finalized && (
                      <button className="log-btn" onClick={() => handleFinalize(log.id)}>
                        Finalize
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 style={{ marginTop: "40px" }}>Weekly Shift Matrix</h2>
          <table className="shift-matrix-table">
            <thead>
              <tr>
                <th>Shift \ Day</th>
                {days.map(day => <th key={day}>{day}</th>)}
              </tr>
            </thead>
            <tbody>
              {shifts.map(shift => (
                <tr key={shift}>
                  <td><strong>{shift}</strong></td>
                  {days.map(day => (
                    <td key={day}>
                      {getUsersForShift(day, shift)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default Logs;
