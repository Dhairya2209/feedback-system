import { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function App() {
  const [form, setForm] = useState({ name: "", email: "", message: "", rating: 5 });
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState({ total: 0, avgRating: 0, positiveCount: 0, negativeCount: 0 });

  async function loadData() {
    const fb = await axios.get(`${API}/feedback`);
    const st = await axios.get(`${API}/stats`);
    setFeedbacks(fb.data.feedbacks);
    setStats(st.data.stats);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    await axios.post(`${API}/feedback`, form);
    setForm({ name: "", email: "", message: "", rating: 5 });
    loadData();
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>Feedback Dashboard</h1>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input placeholder="Name" required value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <br />
        <input placeholder="Email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <br />
        <textarea placeholder="Message" required value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <br />
        <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
          <option value="5">5</option><option value="4">4</option>
          <option value="3">3</option><option value="2">2</option><option value="1">1</option>
        </select>
        <br /><br />
        <button type="submit">Submit</button>
      </form>

      {/* Stats */}
      <h2>Analytics</h2>
      <p>Total: {stats.total}</p>
      <p>Average Rating: {stats.avgRating}</p>
      <p>Positive: {stats.positiveCount}</p>
      <p>Negative: {stats.negativeCount}</p>

      {/* Feedback List */}
      <h2>All Feedbacks</h2>
      <table border="1">
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Rating</th><th>Message</th><th>Created</th>
          </tr>
        </thead>
        <tbody>
          {feedbacks.map(f => (
            <tr key={f._id}>
              <td>{f.name}</td>
              <td>{f.email || "-"}</td>
              <td>{f.rating}</td>
              <td>{f.message}</td>
              <td>{new Date(f.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
