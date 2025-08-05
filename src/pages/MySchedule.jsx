import React, { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
const shifts = ["Morning", "Evening", "Night"];

const MySchedule = () => {
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    axios.get("http://localhost:8801/api/logs", { withCredentials: true })
      .then((res) => {
        if (res.data.length > 0) {
          setLogs(res.data);
          setMessage("");
        } else {
          setMessage("No schedule data available.");
        }
      })
      .catch(() => setMessage("Error loading your schedule."));
  }, []);

  const getUsersForShift = (day, shift) => {
    const filtered = logs.filter(log => log[day.toLowerCase()] === shift);
    return filtered.length > 0 ? filtered.map(log => log.user_name).join(", ") : "-";
  };

  return (
    <div className="my-schedule-container">
      <h2>📅 Weekly Schedule</h2>
      {message && <p>{message}</p>}

      {logs.length > 0 && (
        <table className="logs-table">
          <thead>
            <tr>
              <th>Shift \ Day</th>
              {days.map(day => (
                <th key={day}>{day}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shifts.map(shift => (
              <tr key={shift}>
                <td><strong>{shift}</strong></td>
                {days.map(day => (
                  <td key={day}>{getUsersForShift(day, shift)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MySchedule;
