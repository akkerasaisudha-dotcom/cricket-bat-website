import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import './App.css'

export default function App() {
  const [shots, setShots] = useState([])
  const [latest, setLatest] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchShots()
    // Auto-refresh every 3 seconds
    const interval = setInterval(fetchShots, 3000)
    return () => clearInterval(interval)
  }, [])

  async function fetchShots() {
    const { data } = await supabase
      .from('sensor_data')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)
    if (data) {
      setShots(data.reverse())
      setLatest(data[data.length - 1])
      setLoading(false)
    }
  }

  const avgForce = shots.length
    ? (shots.reduce((a,b) => a + b.force_n, 0) / shots.length).toFixed(1)
    : 0
  const maxForce = shots.length
    ? Math.max(...shots.map(s => s.force_n)).toFixed(1)
    : 0

  return (
    <div className="app">
      <header>
        <h1>🏏 Smart Cricket Bat Dashboard</h1>
        <p>Live impact force monitoring</p>
      </header>

      <div className="stats">
        <div className="stat-card">
          <span className="label">Latest Force</span>
          <span className="value">{latest ? latest.force_n.toFixed(1) : '--'} N</span>
        </div>
        <div className="stat-card">
          <span className="label">Average Force</span>
          <span className="value">{avgForce} N</span>
        </div>
        <div className="stat-card">
          <span className="label">Peak Force</span>
          <span className="value">{maxForce} N</span>
        </div>
        <div className="stat-card">
          <span className="label">Total Shots</span>
          <span className="value">{shots.length}</span>
        </div>
      </div>

      <div className="chart-box">
        <h2>Force per Shot (N)</h2>
        {loading ? <p className="loading">Waiting for data...</p> : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={shots}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334"/>
              <XAxis dataKey="id" label={{value:'Shot #',position:'bottom'}} stroke="#aaa"/>
              <YAxis stroke="#aaa"/>
              <Tooltip/>
              <Line type="monotone" dataKey="force_n" stroke="#22C55E" strokeWidth={2} dot={{r:4}}/>
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="table-box">
        <h2>Shot History</h2>
        <table>
          <thead><tr><th>#</th><th>Time</th><th>Force (N)</th><th>Score</th><th>Device</th></tr></thead>
          <tbody>
            {[...shots].reverse().map((s,i) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{new Date(s.created_at).toLocaleTimeString()}</td>
                <td><strong>{s.force_n?.toFixed(1)}</strong></td>
                <td>{s.shot_score?.toFixed(0) ?? '--'}</td>
                <td>{s.device_id ?? '--'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}