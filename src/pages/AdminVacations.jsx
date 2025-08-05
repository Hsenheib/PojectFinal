import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import '../App.css';
import axios from "axios";

const AdminVacations = () => {
  const [vacations, setVacations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    fetchVacations();
  }, []);

  const fetchVacations = () => {
    axios.get("http://localhost:8801/api/vacation", { withCredentials: true })
      .then((res) => {
        setVacations(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Fetch error:", err);
        setLoading(false);
      });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this request?")) return;

    try {
      const res = await axios.delete(`http://localhost:8801/api/vacation/${id}`, { withCredentials: true });

      if (res.status !== 200) throw new Error("Failed to delete");

      setVacations((prev) => prev.filter((v) => v.id !== id));
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert("Failed to delete request.");
    }
  };

  const handleStatusChange = async (id, status) => {
    if (status === "rejected") {
      const reason = prompt("Please enter a reason for rejection:");
      if (!reason) return alert("Rejection reason is required.");

      try {
        await axios.put(
          `http://localhost:8801/api/vacation/${id}/status`,
          { status, rejection_reason: reason },
          { withCredentials: true }
        );
        fetchVacations();
      } catch (err) {
        console.error("❌ Status update error:", err);
      }
    } else {
      try {
        await axios.put(
          `http://localhost:8801/api/vacation/${id}/status`,
          { status },
          { withCredentials: true }
        );
        fetchVacations();
      } catch (err) {
        console.error("❌ Status update error:", err);
      }
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Vacation Requests", 14, 15);

    const tableData = vacations.map((v, index) => [
      index + 1,
      v.name,
      v.reason,
      v.replacement === "yes" ? "Yes" : "No",
      v.replacementName || "-",
      v.status,
      v.rejection_reason || "-",
      v.created_at ? new Date(v.created_at).toLocaleString() : "N/A",
    ]);

    autoTable(doc, {
      head: [["#", "Name", "Reason", "Has Replacement", "Replacement Name", "Status", "Rejection Reason", "Date"]],
      body: tableData,
      startY: 20,
    });

    doc.save("vacation-requests.pdf");
  };

  const filteredVacations = filterStatus === "all"
    ? vacations
    : vacations.filter((v) => v.status === filterStatus);

  return (
    <div className="admin-container">
      <h2 className="admin-title">Admin – Vacation Requests</h2>

      <div style={{ marginBottom: 20 }}>
        <label>Filter by Status: </label>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <button onClick={handleDownloadPDF} className="download-btn">
        Download PDF
      </button>

      {loading ? (
        <p>Loading...</p>
      ) : filteredVacations.length === 0 ? (
        <p>No vacation requests found.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Reason</th>
                <th>Has Replacement</th>
                <th>Replacement Name</th>
                <th>Status</th>
                <th>Rejection Reason</th>
                <th>Image</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredVacations.map((v, idx) => (
                <tr key={v.id}>
                  <td>{idx + 1}</td>
                  <td>{v.name}</td>
                  <td>{v.reason}</td>
                  <td>{v.replacement === "yes" ? "Yes" : "No"}</td>
                  <td>{v.replacementName || "-"}</td>
                  <td>{v.status}</td>
                  <td>{v.rejection_reason || "-"}</td>
                  <td>
                    {v.imageUrl ? (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <img
                          src={`http://localhost:8801${v.imageUrl}`}
                          alt="vacation"
                          style={{ width: 80, borderRadius: 4, marginBottom: 5 }}
                        />
                        <a
                          href={`http://localhost:8801${v.imageUrl}`}
                          download
                          style={{
                            fontSize: "12px",
                            color: "#007bff",
                            textDecoration: "underline",
                            cursor: "pointer"
                          }}
                        >
                          Download
                        </a>
                      </div>
                    ) : (
                      "No Image"
                    )}
                  </td>
                  <td>{v.created_at ? new Date(v.created_at).toLocaleString() : "N/A"}</td>
                  <td>
                    <button
                      className="approve-btn"
                      onClick={() => handleStatusChange(v.id, "approved")}
                      disabled={v.status === "approved"}
                    >
                      Approve
                    </button>
                    <button
                      className="reject-btn"
                      onClick={() => handleStatusChange(v.id, "rejected")}
                      disabled={v.status === "rejected"}
                    >
                      Reject
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(v.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminVacations;
