import React, { useState, useEffect } from "react";
import "../App.css";
import axios from "axios";

const VacationRequest = () => {
  const [form, setForm] = useState({
    name: "",
    reason: "",
    replacement: "",
    replacementName: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [allUsers, setAllUsers] = useState([]);

  // ✅ Get session and set current user's name
  useEffect(() => {
    axios.get("http://localhost:8801/api/users/check-session", { withCredentials: true })
      .then(res => {
        const username = res.data.user.name;
        setForm(prev => ({ ...prev, name: username }));
      })
      .catch(() => {
        setMessage({ text: "⚠️ Please login first.", type: "error" });
      });

    // ✅ Fetch all user names
    axios.get("http://localhost:8801/api/users/names", { withCredentials: true })
      .then(res => setAllUsers(res.data))
      .catch(err => console.error("❌ Could not load user names:", err));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const resetForm = () => {
    setForm({
      name: form.name, // keep user name
      reason: "",
      replacement: "",
      replacementName: ""
    });
    setImage(null);
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.reason || !form.replacement) {
      setMessage({ text: "❗ Please complete all required fields.", type: "error" });
      return;
    }

    if (form.replacement === "yes" && form.replacementName === form.name) {
      setMessage({ text: "❌ You can't select yourself as replacement.", type: "error" });
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });
    if (image) {
      formData.append("image", image);
    }

    try {
      const response = await fetch("http://localhost:8801/api/vacation", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to submit");

      setMessage({ text: "✅ Vacation request submitted successfully!", type: "success" });
      resetForm();

      setTimeout(() => {
        setMessage({ text: "", type: "" });
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error("❌ Submit error:", error);
      setMessage({ text: "❌ Something went wrong. Please try again.", type: "error" });
    }
  };

  return (
    <form className="vacation-form" onSubmit={handleSubmit}>
      <h2>Vacation Request</h2>

      <p><strong>Name:</strong> {form.name || "Loading..."}</p>

      <label htmlFor="reason">Reason for Vacation:</label>
      <input
        type="text"
        id="reason"
        name="reason"
        value={form.reason}
        onChange={handleChange}
      />

      <label>Will someone cover your shift?</label>
      <select name="replacement" value={form.replacement} onChange={handleChange}>
        <option value="">-- Select --</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>

      {form.replacement === "yes" && (
        <>
          <label htmlFor="replacementName">Replacement Name:</label>
          <select
            name="replacementName"
            value={form.replacementName}
            onChange={handleChange}
          >
            <option value="">-- Choose a person --</option>
            {allUsers
              .filter(name => name !== form.name) // exclude current user
              .map((name, idx) => (
                <option key={idx} value={name}>{name}</option>
              ))}
          </select>
        </>
      )}

      <label htmlFor="image">Upload Image (optional):</label>
      <input type="file" id="image" accept="image/*" onChange={handleImageChange} />

      {preview && <img src={preview} alt="Preview" className="vacation-preview" />}

      <button type="submit" className="submit-button">Submit Request</button>

      {message.text && (
        <p className={`feedback-message ${message.type}`}>{message.text}</p>
      )}
    </form>
  );
};

export default VacationRequest;
