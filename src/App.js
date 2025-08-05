import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

import Header from "./components/Header";
import Footer from "./components/Footer";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Logs from "./pages/Logs";
import RequestShift from "./pages/RequestShift";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import EditLog from "./pages/EditLog";
import VacationRequest from "./pages/VacationRequest";
import AdminVacations from "./pages/AdminVacations";
import MyVacationStatus from"./pages/MyVacationStatus";
import MySchedule from"./pages/MySchedule";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch session on mount
  useEffect(() => {
    axios
      .get("http://localhost:8801/api/users/check-session", { withCredentials: true })
      .then((response) => {
        setUser(response.data.user);
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // ✅ Show loading screen until session check is complete
  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <Router>
      <Header user={user} setUser={setUser} />
      <Routes>
        <Route path="/" element={user ? <Navigate to="/" /> : <Login setUser={setUser} />} />

        <Route path="/edit-log/:id" element={<EditLog/>}/>
        <Route path="/login" element={ <Login setUser={setUser} />} />
        <Route path="/register" element={user && user.role === "admin" ?<Register />:"you need to took with Admin to register"} />
        <Route path="/home" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* ✅ Logs page (Only Admins can access) */}
        <Route path="/logs" element={user && user.role === "admin" ? <Logs /> : <Navigate to="/" />} />

        {/* ✅ Shift Request page (Only Users can access) */}
        <Route path="/requestShift" element={user ? <RequestShift /> : <Navigate to="/" />} />

        <Route path="/VacationRequest" element={user ? <VacationRequest /> : <Navigate to="/" />} />
        <Route path="/MyVacationStatus" element={user ? <MyVacationStatus /> : <Navigate to="/" />} />
        <Route path="/admin/vacations" element={<AdminVacations />} />
        <Route path="/myschedule" element={<MySchedule />} />


        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer/>
    </Router>
  );
}

export default App;