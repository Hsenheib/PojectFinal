import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
const shifts = ["Morning", "Evening", "Night"];

const RequestShift = () => {
  const [shiftData, setShiftData] = useState({});
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState("");
  const [error, setError] = useState("");
  const [shiftCounts, setShiftCounts] = useState({});
  const [logs, setLogs] = useState([]);
  const navigate = useNavigate();

  const isFriday = new Date().getDay() === 2; // 5 = Friday

  // ✅ Get logged-in user info
  useEffect(() => {
    axios
      .get("http://localhost:8801/api/users/check-session", { withCredentials: true })
      .then((res) => {
        setUserId(res.data.user.id);
        setUserName(res.data.user.name);
      })
      .catch(() => navigate("/login"));
  }, [navigate]);

  // ✅ Load current user's shifts + all logs
  useEffect(() => {
    if (userId) {
      axios
        .get("http://localhost:8801/api/logs", { withCredentials: true })
        .then((res) => {
          setLogs(res.data);

          // 🧠 Load my shifts
          const userLog = res.data.find((log) => log.user_id === userId);
          if (userLog) {
            setShiftData({
              Sunday: userLog.sunday,
              Monday: userLog.monday,
              Tuesday: userLog.tuesday,
              Wednesday: userLog.wednesday,
              Thursday: userLog.thursday,
            });
          }

          // 🧮 Count shift assignments
          const counts = {};
          for (const log of res.data) {
            for (const day of days) {
              const shift = log[day.toLowerCase()];
              if (!counts[day]) counts[day] = {};
              if (!counts[day][shift]) counts[day][shift] = 0;
              counts[day][shift]++;
            }
          }
          setShiftCounts(counts);
        })
        .catch((err) => console.error("Failed to load shifts", err));
    }
  }, [userId]);

  const handleSelect = async (day, shift) => {
    const newShiftData = { ...shiftData, [day]: shift };
    const selectedCount = Object.values(newShiftData).filter((val) => val !== "").length;

    if (selectedCount > 6) {
      setError("❌ You can only select up to 6 shifts.");
      return;
    }

    setError("");
    setShiftData(newShiftData);

    try {
      const dataToSend = {
        sunday: newShiftData.Sunday || "Off",
        monday: newShiftData.Monday || "Off",
        tuesday: newShiftData.Tuesday || "Off",
        wednesday: newShiftData.Wednesday || "Off",
        thursday: newShiftData.Thursday || "Off",
      };

      await axios.post("http://localhost:8801/api/logs/add-shift", dataToSend, {
        withCredentials: true,
      });
    } catch (err) {
      console.error(err);
      setError("❌ Failed to update shift.");
    }
  };

  return (
    <div className="shift-table-container">
      <h2>Select Your Weekly Shifts</h2>
      {!isFriday && (
        <p className="error-message">
          ⚠️ You can only edit your shifts on <strong>Friday</strong>.
        </p>
      )}
      {error && <p className="error-message">{error}</p>}

      <table className="shift-table">
        <thead>
          <tr>
            <th>Day</th>
            {shifts.map((shift) => (
              <th key={shift}>{shift}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day}>
              <td><strong>{day}</strong></td>
              {shifts.map((shift) => {
                const count = shiftCounts?.[day]?.[shift] || 0;
                const isSelectedByMe = shiftData[day] === shift;
                const isFull = count >= 3 && !isSelectedByMe;

                return (
                  <td key={shift}>
                    <button
                      type="button"
                      className={`shift-btn ${isSelectedByMe ? "selected" : ""}`}
                      disabled={!isFriday || isFull}
                      onClick={() => handleSelect(day, shift)}
                    >
                      {shift} {isFull && !isSelectedByMe ? `(Full)` : ""}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RequestShift;
