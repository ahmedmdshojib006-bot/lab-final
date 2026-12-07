import React, { useEffect, useState } from "react";
import api from "./api";

const empty = { name: "", type: "Bike", daily_rate: "", available: true };
export default function VehicleAdmin() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try { const { data } = await api.get("/vehicles/admin"); setVehicles(data); }
    catch (err) { setError(err.response?.data?.message || "Admin access/login required. Add your Member 1 JWT token to localStorage as 'token'."); }
  }
  useEffect(() => { load(); }, []);

  function edit(v) {
    setEditingId(v._id);
    setForm({ name: v.name, type: v.type, daily_rate: v.daily_rate, available: v.available });
    setMessage(""); setError("");
  }
  function reset() { setEditingId(null); setForm(empty); }

  async function submit(e) {
    e.preventDefault(); setMessage(""); setError("");
    if (!form.name.trim() || Number(form.daily_rate) <= 0) { setError("Enter a name and daily rate greater than 0."); return; }
    const payload = { ...form, daily_rate: Number(form.daily_rate) };
    try {
      if (editingId) await api.patch(`/vehicles/${editingId}`, payload);
      else await api.post("/vehicles", payload);
      setMessage(editingId ? "Vehicle updated." : "Vehicle added.");
      reset(); load();
    } catch (err) { setError(err.response?.data?.message || "Save failed"); }
  }

  async function toggle(v) {
    setMessage(""); setError("");
    try { await api.patch(`/vehicles/${v._id}/availability`, { available: !v.available }); load(); }
    catch (err) { setError(err.response?.data?.message || "Could not update availability"); }
  }
  async function remove(v) {
    if (!window.confirm(`Delete ${v.name}?`)) return;
    setMessage(""); setError("");
    try { const { data } = await api.delete(`/vehicles/${v._id}`); setMessage(data.message); load(); }
    catch (err) { setError(err.response?.data?.message || "Delete failed"); }
  }

  return <section>
    <h2>Vehicle Management — Admin (F3)</h2>
    <form className="admin-form" onSubmit={submit}>
      <label>Vehicle name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Yamaha FZ" /></label>
      <label>Type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option>Bike</option><option>Car</option></select></label>
      <label>Daily rate<input required type="number" min="0.01" step="0.01" value={form.daily_rate} onChange={e => setForm({ ...form, daily_rate: e.target.value })} /></label>
      <label className="check"><input type="checkbox" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })} /> Available</label>
      <div><button type="submit">{editingId ? "Update vehicle" : "Add vehicle"}</button> {editingId && <button type="button" className="secondary" onClick={reset}>Cancel edit</button>}</div>
    </form>
    {message && <p className="success">{message}</p>}{error && <p className="error">{error}</p>}
    <h3>All vehicles</h3>
    <div className="table-wrap"><table><thead><tr><th>Name</th><th>Type</th><th>Daily rate</th><th>Available</th><th>Actions</th></tr></thead>
      <tbody>{vehicles.map(v => <tr key={v._id}><td>{v.name}</td><td>{v.type}</td><td>{v.daily_rate}</td><td>{v.available ? "Yes" : "No"}</td>
        <td className="actions"><button onClick={() => edit(v)}>Edit</button><button className="secondary" onClick={() => toggle(v)}>{v.available ? "Disable" : "Enable"}</button><button className="danger" onClick={() => remove(v)}>Delete</button></td>
      </tr>)}</tbody></table></div>
  </section>;
}
