import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, AreaChart, Area
} from 'recharts'
import {
  Users, Flame, TrendingUp, Clock, ArrowUpRight, ArrowDownRight,
  Phone, UserPlus, Target, Trophy, ExternalLink
} from 'lucide-react'
import { fetchDashboard, formatINR, STAGE_COLORS, TEMP_CONFIG, scoreClass, timeAgo } from '../api'

const KPI_CARDS = [
  { key: 'total_leads', label: 'Total Leads', icon: Users, gradient: 'kpi-blue', prefix: '' },
  { key: 'hot_leads', label: 'Hot Leads', icon: Flame, gradient: 'kpi-red', prefix: '🔥 ' },
  { key: 'conversion_rate', label: 'Conversion Rate', icon: TrendingUp, gradient: 'kpi-green', suffix: '%' },
  { key: 'followups_today', label: 'Follow-ups Today', icon: Clock, gradient: 'kpi-orange', prefix: '' },
]

const PIE_COLORS = ['#5B6CFF', '#FF7A00', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#EF4444']

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard().then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) return <div className="loading-state"><div className="spinner" /><p>Loading dashboard...</p></div>
  if (!data) return null

  const funnelData = Object.entries(data.stage_counts || {})
    .filter(([k]) => k !== 'Lost')
    .map(([name, value]) => ({ name, value: value as number, color: STAGE_COLORS[name] }))

  return (
    <div className="dashboard">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, Vinay 👋 — Here's your sales overview</p>
        </div>
        <div className="header-actions">
          <Link to="/leads/new" className="btn btn-primary"><UserPlus size={16} /> New Lead</Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {KPI_CARDS.map(card => (
          <div key={card.key} className={`kpi-card ${card.gradient}`}>
            <div className="kpi-icon"><card.icon size={22} /></div>
            <div className="kpi-info">
              <span className="kpi-value">
                {card.prefix || ''}{data[card.key]}{card.suffix || ''}
              </span>
              <span className="kpi-label">{card.label}</span>
            </div>
            <div className="kpi-trend up"><ArrowUpRight size={14} /> +12%</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Sales Funnel */}
        <div className="card">
          <div className="card-header">
            <h3><Target size={18} /> Sales Funnel</h3>
          </div>
          <div className="card-body">
            {funnelData.map((item, i) => (
              <div key={item.name} className="funnel-row">
                <div className="funnel-label">
                  <span className="funnel-dot" style={{ background: item.color }} />
                  <span>{item.name}</span>
                </div>
                <div className="funnel-bar-wrap">
                  <div
                    className="funnel-bar"
                    style={{
                      width: `${Math.max(8, (item.value / Math.max(...funnelData.map(f => f.value), 1)) * 100)}%`,
                      background: item.color
                    }}
                  />
                </div>
                <span className="funnel-count">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Source Distribution */}
        <div className="card">
          <div className="card-header"><h3>📊 Lead Sources</h3></div>
          <div className="card-body chart-body">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={data.sources} dataKey="count" nameKey="source" cx="50%" cy="50%"
                     innerRadius={50} outerRadius={85} paddingAngle={3}>
                  {data.sources.map((_: any, i: number) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="chart-legend">
              {data.sources.slice(0, 5).map((s: any, i: number) => (
                <div key={s.source} className="legend-item">
                  <span className="legend-dot" style={{ background: PIE_COLORS[i] }} />
                  <span>{s.source}</span>
                  <span className="legend-count">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Leads Timeline */}
        <div className="card card-wide">
          <div className="card-header"><h3>📈 Leads Over Time</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data.monthly}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B6CFF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#5B6CFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#5B6CFF" fill="url(#colorLeads)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Temperature Breakdown */}
        <div className="card">
          <div className="card-header"><h3>🌡️ Temperature</h3></div>
          <div className="card-body">
            {Object.entries(TEMP_CONFIG).map(([temp, cfg]) => (
              <div key={temp} className="temp-card" style={{ '--tc': cfg.color, '--tbg': cfg.bg } as any}>
                <span className="temp-icon">{cfg.icon}</span>
                <div>
                  <div className="temp-value">{data.temperature[temp] || 0}</div>
                  <div className="temp-label">{temp} Leads</div>
                </div>
                <div className="temp-pct">
                  {data.total_leads ? Math.round(((data.temperature[temp] || 0) / data.total_leads) * 100) : 0}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Team Performance */}
        <div className="card">
          <div className="card-header"><h3><Trophy size={18} /> Team Performance</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.team} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="converted" fill="#10B981" radius={[0, 4, 4, 0]} name="Converted" />
                <Bar dataKey="total" fill="#5B6CFF" radius={[0, 4, 4, 0]} name="Total" opacity={0.3} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Leads */}
        <div className="card card-wide">
          <div className="card-header">
            <h3>🕐 Recent Leads</h3>
            <Link to="/leads" className="card-link">View All <ExternalLink size={14} /></Link>
          </div>
          <div className="card-body p-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lead</th><th>Source</th><th>Interest</th><th>Score</th><th>Stage</th><th>Time</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_leads.map((l: any) => (
                  <tr key={l.id}>
                    <td>
                      <Link to={`/leads/${l.id}`} className="lead-link">
                        <span className={`temp-dot ${l.lead_temperature?.toLowerCase()}`} />
                        {l.first_name} {l.last_name}
                      </Link>
                    </td>
                    <td className="text-muted">{l.source}</td>
                    <td className="fw-500">{l.car_interest || '—'}</td>
                    <td><span className={`score-pill ${scoreClass(l.lead_score)}`}>{l.lead_score}</span></td>
                    <td><span className="stage-badge" style={{ '--sc': STAGE_COLORS[l.status] } as any}>{l.status}</span></td>
                    <td className="text-muted">{timeAgo(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
