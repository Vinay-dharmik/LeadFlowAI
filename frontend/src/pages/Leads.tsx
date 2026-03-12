import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, Filter, UserPlus, ExternalLink, Kanban, ChevronDown, Eye, Pencil, Trash2
} from 'lucide-react'
import {
  fetchLeads, fetchUsers, fetchMeta, formatINR, timeAgo, scoreClass,
  STAGE_COLORS, TEMP_CONFIG, updateStage
} from '../api'

export default function Leads() {
  const [leads, setLeads] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [meta, setMeta] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [search, setSearch] = useState('')

  const load = (f?: Record<string, string>) => {
    setLoading(true)
    fetchLeads(f || filters).then(d => { setLeads(d); setLoading(false) })
  }

  useEffect(() => {
    Promise.all([fetchLeads(), fetchUsers(), fetchMeta()]).then(([l, u, m]) => {
      setLeads(l); setUsers(u); setMeta(m); setLoading(false)
    })
  }, [])

  const applyFilter = (key: string, value: string) => {
    const next = { ...filters, [key]: value }
    if (!value) delete next[key]
    setFilters(next)
    load(next)
  }

  const handleSearch = () => {
    const next = { ...filters, search }
    if (!search) delete next.search
    setFilters(next)
    load(next)
  }

  const handleStageChange = async (id: number, stage: string) => {
    await updateStage(id, stage)
    load()
  }

  return (
    <div className="leads-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">All Leads</h1>
          <p className="page-subtitle">{leads.length} leads in database</p>
        </div>
        <div className="header-actions">
          <Link to="/pipeline" className="btn btn-outline"><Kanban size={16} /> Pipeline</Link>
          <Link to="/leads/new" className="btn btn-primary"><UserPlus size={16} /> New Lead</Link>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="filter-search">
          <Search size={16} />
          <input
            type="text" placeholder="Search name, phone, model..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <select className="filter-select" onChange={e => applyFilter('status', e.target.value)} value={filters.status || ''}>
          <option value="">All Stages</option>
          {(meta.stages || []).map((s: string) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="filter-select" onChange={e => applyFilter('source', e.target.value)} value={filters.source || ''}>
          <option value="">All Sources</option>
          {(meta.sources || []).map((s: string) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="filter-select" onChange={e => applyFilter('temperature', e.target.value)} value={filters.temperature || ''}>
          <option value="">All Temps</option>
          <option value="Hot">🔥 Hot</option>
          <option value="Warm">☀️ Warm</option>
          <option value="Cold">❄️ Cold</option>
        </select>
        <select className="filter-select" onChange={e => applyFilter('priority', e.target.value)} value={filters.priority || ''}>
          <option value="">All Priorities</option>
          {(meta.priorities || []).map((p: string) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="filter-select" onChange={e => applyFilter('assigned_to', e.target.value)} value={filters.assigned_to || ''}>
          <option value="">All Reps</option>
          {users.map((u: any) => <option key={u.id} value={u.name}>{u.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <div className="loading-state"><div className="spinner" /><p>Loading leads...</p></div>
          ) : leads.length === 0 ? (
            <div className="empty-state">
              <Filter size={40} />
              <h3>No leads found</h3>
              <p>Try adjusting your filters or <Link to="/leads/new">create a new lead</Link></p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Phone</th>
                  <th>Source</th>
                  <th>Interest</th>
                  <th>Assigned</th>
                  <th>Stage</th>
                  <th>Score</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map(l => {
                  const tcfg = TEMP_CONFIG[l.lead_temperature] || TEMP_CONFIG.Cold
                  return (
                    <tr key={l.id}>
                      <td>
                        <Link to={`/leads/${l.id}`} className="lead-link">
                          <span className={`temp-dot ${l.lead_temperature?.toLowerCase()}`} />
                          <div>
                            <div className="lead-name">{l.first_name} {l.last_name}</div>
                            <div className="lead-city">{l.city || ''}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="text-muted">{l.phone}</td>
                      <td className="text-muted">{l.source}</td>
                      <td className="fw-500">{l.car_interest || '—'}</td>
                      <td className="text-muted">{l.assigned_to || 'Unassigned'}</td>
                      <td>
                        <select
                          className="stage-select"
                          style={{ '--sc': STAGE_COLORS[l.status] } as any}
                          value={l.status}
                          onChange={e => handleStageChange(l.id, e.target.value)}
                        >
                          {(meta.stages || []).map((s: string) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td><span className={`score-pill ${scoreClass(l.lead_score)}`}>{l.lead_score}</span></td>
                      <td className="text-muted">{timeAgo(l.updated_at)}</td>
                      <td>
                        <div className="action-btns">
                          <Link to={`/leads/${l.id}`} className="action-btn" title="View"><Eye size={14} /></Link>
                          <Link to={`/leads/${l.id}/edit`} className="action-btn" title="Edit"><Pencil size={14} /></Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
