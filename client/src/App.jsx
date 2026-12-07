import React, { useState } from "react";
import VehicleBrowse from "./VehicleBrowse.jsx";
import VehicleAdmin from "./VehicleAdmin.jsx";
import Login from "./Login.jsx";

export default function App() {
  const [page, setPage] = useState("browse");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); }
    catch { return null; }
  });

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setPage("browse");
  }

  return <main className="container">
    <header><h1>Vehicle Rental</h1><nav>
      <button onClick={() => setPage("browse")}>Browse Vehicles (F4)</button>
      <button onClick={() => setPage("admin")}>Admin Management (F3)</button>
      {!user ? <button onClick={() => setPage("login")}>Admin Login</button> :
        <button className="secondary" onClick={logout}>Logout ({user.role})</button>}
    </nav></header>
    {page === "browse" ? <VehicleBrowse /> :
      page === "login" ? <Login onLogin={u => { setUser(u); setPage("admin"); }} /> :
      <VehicleAdmin />}
  </main>;
}
