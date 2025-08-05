import React, { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

const MyVacationStatus = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("http://localhost:8801/api/vacation/user", { withCredentials: true })
      .then((res) => {
        setRequests(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Error fetching my vacation status:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="my-vacation-status">
      <h2>My Vacation Requests</h2>
      {loading ? (
        <p>Loading...</p>
      ) : requests.length === 0 ? (
        <p>No vacation requests submitted yet.</p>
      ) : (
        <table className="status-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Date</th>
              <th>Rejection Reason</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req, idx) => (
              <tr key={req.id}>
                <td>{idx + 1}</td>
                <td>{req.reason}</td>
                <td>
                  {req.status === "pending" && <span style={{ color: "gray" }}>Pending</span>}
                  {req.status === "approved" && <span style={{ color: "green" }}>Approved</span>}
                  {req.status === "rejected" && <span style={{ color: "red" }}>Rejected</span>}
                </td>
                <td>{new Date(req.created_at).toLocaleString()}</td>
                <td>{req.status === "rejected" ? req.rejection_reason || "No reason provided" : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MyVacationStatus;
