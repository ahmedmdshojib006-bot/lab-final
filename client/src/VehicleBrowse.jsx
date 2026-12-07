import React, { useEffect, useState } from "react";
import api from "./api";

export default function VehicleBrowse() {
  const [filters, setFilters] = useState({ type: "", maxRate: "", startDate: "", endDate: "" });
  const [vehicles, setVehicles] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function search(e) {
    e?.preventDefault();
    setMessage("");
    if (!!filters.startDate !== !!filters.endDate) {
      setMessage("For date filtering, select both start date and end date.");
      return;
    }
    if (filters.startDate && filters.endDate < filters.startDate) {
      setMessage("End date cannot be before start date.");
      return;
    }
    try {
      setLoading(true);
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ""));
      const { data } = await api.get("/vehicles", { params });
      setVehicles(data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not load vehicles");
    } finally { setLoading(false); }
  }
  useEffect(() => { search(); }, []);

  return <section>
    <h2>Browse and Filter Vehicles</h2>
    <form className="filters" onSubmit={search}>
      <label>Vehicle type<select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
        <option value="">All types</option><option>Bike</option><option>Car</option>
      </select></label>
      <label>Maximum daily rate<input type="number" min="1" value={filters.maxRate} onChange={e => setFilters({ ...filters, maxRate: e.target.value })} placeholder="e.g. 1000" /></label>
      <label>Start date<input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} /></label>
      <label>End date<input type="date" min={filters.startDate || undefined} value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} /></label>
      <button type="submit">Search</button><button type="button" className="secondary" onClick={() => { setFilters({ type: "", maxRate: "", startDate: "", endDate: "" }); setTimeout(() => search(), 0); }}>Clear</button>
    </form>
    {message && <p className="error">{message}</p>}
    <h3>{loading ? "Loading..." : `${vehicles.length} vehicle(s) found`}</h3>
    <div className="cards">{vehicles.map(v => <article className="vehicle" key={v._id}>
      <h3>{v.name}</h3><p>Type: {v.type}</p><p>Daily rate: {v.daily_rate}</p><span className="available">Available</span>
    </article>)}</div>
    {!loading && vehicles.length === 0 && <p>No available vehicles match your filters.</p>}
  </section>;
}
