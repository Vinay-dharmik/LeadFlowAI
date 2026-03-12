import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Pencil, Trash2, Phone, Mail, MessageCircle, StickyNote,
  MapPin, Car, Fuel, Settings, IndianRupee, Calendar, Clock, Sparkles,
  Zap, Target, Trophy, FileText, AlertCircle, Flame, Snowflake, Sun
} from 'lucide-react'
import {
  fetchLead, deleteLead, updateStage, addActivity, fetchUsers,
  formatINR, timeAgo, scoreClass, STAGE_COLORS, STAGE_ICONS, TEMP_CONFIG
} from '../api'

const STAGES = ['New Lead', 'Contacted', 'Interested', 'Test Drive', 'Negotiation', 'Converted', 'Lost']

export default function LeadDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const [lead, setLead] = useState<any>(null)
  const [activities, setActivities] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [actForm, setActForm] = useState({ activity_type: 'Note', description: '', performed_by: 'Vinay Dharmik' })

  const load = () => {
    fetchLead(Number(id)).then(d => {
      setLead(d.lead); setActivities(d.activities); setLoading(false)
    })
  }

  useEffect(() => {
    load()
    fetchUsers().then(setUsers)
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this lead permanently?')) return
    await deleteLead(Number(id))
    nav('/leads')
  }

  const handleStageChange = async (stage: string) => {
    await updateStage(Number(id), stage)
    load()
  }

  const handleActivity = async () => {
    if (!actForm.description.trim()) return alert('Enter description')
    await addActivity(Number(id), actForm)
    setShowModal(false)
    setActForm({ activity_type: 'Note', description: '', performed_by: 'Vinay Dharmik' })
    load()
  }

  if (loading) return <div className="loading-state"><div className="spinner" /><p>Loading lead...</p></div>
  if (!lead) return <div className="empty-state"><h3>Lead not found</h3></div>

  const tcfg = TEMP_CONFIG[lead.lead_temperature] || TEMP_CONFIG.Cold

  // AI suggestions
  const suggestions: { icon: any; text: string; type: string }[] = []
  if (lead.status === 'New Lead')
    suggestions.push({ icon: Phone, text: 'Call within 24 hours. New leads contacted quickly have 7× higher conversion.', type: 'info' })
  if (lead.status === 'Contacted' && !lead.follow_up_date)
    suggestions.push({ icon: Calendar, text: "Schedule a follow-up. Don't let this lead go cold.", type: 'warning' })
  if (lead.status === 'Interested')
    suggestions.push({ icon: Car, text: 'Book a test drive! Interested leads who test drive convert 60% of the time.', type: 'success' })
  if (lead.lead_temperature === 'Hot')
    suggestions.push({ icon: Flame, text: '🔥 Hot Lead! Prioritize — high score indicates strong buying intent.', type: 'danger' })
  if (lead.status === 'Negotiation')
    suggestions.push({ icon: Trophy, text: 'Close the deal! Offer exchange bonus or special financing.', type: 'info' })

  const actIcons: Record<string, string> = {
    Call: '📞', Email: '📧', WhatsApp: '💬', SMS: '📱', Meeting: '🤝',
    'Test Drive': '🚗', Note: '📝', 'Follow-up': '📅', System: '🤖',
    'Status Change': '🔄', 'Pipeline Move': '➡️'
  }

  return (
    <div className="detail-page">
      {/* Header */}
      <div className="page-header-row">
        <div className="d-flex gap-12 align-center">
          <Link to="/leads" className="back-btn"><ArrowLeft size={18} /></Link>
          <div>
            <div className="d-flex gap-8 align-center">
              <h1 className="page-title">{lead.first_name} {lead.last_name}</h1>
              <span className={`score-pill ${scoreClass(lead.lead_score)}`}>{lead.lead_score}/100</span>
              <span className="temp-tag" style={{ '--tc': tcfg.color, '--tbg': tcfg.bg } as any}>
                {tcfg.icon} {lead.lead_temperature}
              </span>
            </div>
            <p className="page-subtitle">Lead #{lead.id} · {lead.source} · {lead.city || 'No city'} · Created {timeAgo(lead.created_at)}</p>
          </div>
        </div>
        <div className="header-actions">
          <Link to={`/leads/${lead.id}/edit`} className="btn btn-outline"><Pencil size={14} /> Edit</Link>
          <button onClick={handleDelete} className="btn btn-danger"><Trash2 size={14} /> Delete</button>
        </div>
      </div>

      <div className="detail-grid">
        {/* Left */}
        <div className="detail-main">
          {/* Status bar */}
          <div className="card status-bar">
            <div className="status-items">
              <div className="status-item">
                <span className="status-label">Pipeline Stage</span>
                <select className="stage-select lg" style={{ '--sc': STAGE_COLORS[lead.status] } as any}
                        value={lead.status} onChange={e => handleStageChange(e.target.value)}>
                  {STAGES.map(s => <option key={s} value={s}>{STAGE_ICONS[s]} {s}</option>)}
                </select>
              </div>
              <div className="status-divider" />
              <div className="status-item">
                <span className="status-label">Priority</span>
                <span className={`priority-badge ${lead.priority?.toLowerCase()}`}>{lead.priority}</span>
              </div>
              <div className="status-divider" />
              <div className="status-item">
                <span className="status-label">Assigned</span>
                <span className="fw-500">{lead.assigned_to || 'Unassigned'}</span>
              </div>
              {lead.follow_up_date && (
                <>
                  <div className="status-divider" />
                  <div className="status-item">
                    <span className="status-label">Follow-up</span>
                    <span className="follow-badge">
                      <Calendar size={12} /> {lead.follow_up_date}{lead.follow_up_time ? ` at ${lead.follow_up_time}` : ''}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Customer Info */}
          <div className="card">
            <div className="card-header"><h3><FileText size={18} /> Customer Information</h3></div>
            <div className="card-body">
              <div className="info-grid">
                <div className="info-item">
                  <Phone size={14} className="info-icon" /><span className="info-label">Phone</span>
                  <a href={`tel:${lead.phone}`} className="info-value link">{lead.phone}</a>
                </div>
                <div className="info-item">
                  <Mail size={14} className="info-icon" /><span className="info-label">Email</span>
                  <a href={`mailto:${lead.email}`} className="info-value link">{lead.email || '—'}</a>
                </div>
                <div className="info-item">
                  <MapPin size={14} className="info-icon" /><span className="info-label">City</span>
                  <span className="info-value">{lead.city || '—'}</span>
                </div>
                <div className="info-item">
                  <IndianRupee size={14} className="info-icon" /><span className="info-label">Budget</span>
                  <span className="info-value fw-600">
                    {lead.budget_min ? `${formatINR(lead.budget_min)} — ${formatINR(lead.budget_max)}` : 'Not specified'}
                  </span>
                </div>
                <div className="info-item">
                  <Car size={14} className="info-icon" /><span className="info-label">Interest</span>
                  <span className="info-value fw-600">{lead.car_interest || '—'}</span>
                </div>
                <div className="info-item">
                  <Fuel size={14} className="info-icon" /><span className="info-label">Fuel</span>
                  <span className="info-value">{lead.preferred_fuel || '—'}</span>
                </div>
                <div className="info-item">
                  <Settings size={14} className="info-icon" /><span className="info-label">Transmission</span>
                  <span className="info-value">{lead.preferred_transmission || '—'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Call Outcome */}
          {lead.call_outcome && (
            <div className="card card-accent">
              <div className="card-header accent"><h3><Phone size={18} /> Call Outcome & AI Summary</h3></div>
              <div className="card-body">
                <div className="d-flex gap-8 align-center mb-12">
                  <span className="call-badge">{lead.call_outcome}</span>
                  {lead.call_outcome === 'Interested' && <span className="text-success fw-600">✓ Positive signal</span>}
                  {lead.call_outcome === 'Book Test Drive' && <span className="text-accent fw-600">🚗 Test drive requested</span>}
                </div>
                {lead.call_summary && (
                  <div className="ai-summary">
                    <div className="ai-summary-header"><Sparkles size={14} /> AI Call Summary</div>
                    <p>{lead.call_summary}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {lead.notes && (
            <div className="card">
              <div className="card-header"><h3><StickyNote size={18} /> Notes</h3></div>
              <div className="card-body"><p className="notes-text">{lead.notes}</p></div>
            </div>
          )}

          {/* Activity Timeline */}
          <div className="card">
            <div className="card-header">
              <h3><Clock size={18} /> Activity Timeline</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Log Activity</button>
            </div>
            <div className="card-body">
              {activities.length ? (
                <div className="timeline">
                  {activities.map((a, i) => (
                    <div key={a.id} className="tl-item">
                      <div className="tl-dot">{actIcons[a.activity_type] || '📌'}</div>
                      <div className="tl-content">
                        <div className="tl-header">
                          <span className="tl-type">{a.activity_type}</span>
                          <span className="tl-by">{a.performed_by}</span>
                          <span className="tl-time">{timeAgo(a.created_at)}</span>
                        </div>
                        <p className="tl-desc">{a.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state-sm">No activity yet.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="detail-sidebar">
          {/* Quick Actions */}
          <div className="card">
            <div className="card-header"><h3><Zap size={18} /> Quick Actions</h3></div>
            <div className="card-body action-stack">
              <a href={`tel:${lead.phone}`} className="btn btn-success"><Phone size={14} /> Call Lead</a>
              <a href={`mailto:${lead.email}`} className="btn btn-primary"><Mail size={14} /> Send Email</a>
              <a href={`https://wa.me/${lead.phone?.replace(/\s/g, '').replace('+', '')}`} target="_blank" rel="noreferrer"
                 className="btn btn-whatsapp"><MessageCircle size={14} /> WhatsApp</a>
              <button className="btn btn-outline" onClick={() => setShowModal(true)}>
                <StickyNote size={14} /> Log Activity
              </button>
            </div>
          </div>

          {/* AI Suggestions */}
          {suggestions.length > 0 && (
            <div className="card card-accent">
              <div className="card-header accent"><h3><Sparkles size={18} /> AI Suggestions</h3></div>
              <div className="card-body">
                {suggestions.map((s, i) => (
                  <div key={i} className={`suggestion ${s.type}`}>
                    <s.icon size={16} />
                    <span>{s.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lead Score */}
          <div className="card">
            <div className="card-header"><h3><Target size={18} /> AI Lead Score</h3></div>
            <div className="card-body text-center">
              <div className={`score-ring ${scoreClass(lead.lead_score)}`}>
                <span className="score-number">{lead.lead_score}</span>
                <span className="score-max">/100</span>
              </div>
              <div className="mt-8">
                <span className="temp-tag" style={{ '--tc': tcfg.color, '--tbg': tcfg.bg } as any}>
                  {tcfg.icon} {lead.lead_temperature} Lead
                </span>
              </div>
              <p className="text-muted mt-8" style={{ fontSize: '0.75rem' }}>
                Score based on source, budget, engagement & profile completeness.
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="card">
            <div className="card-header"><h3><AlertCircle size={18} /> Summary</h3></div>
            <div className="card-body summary-list">
              <div className="summary-row"><span>Created</span><span>{timeAgo(lead.created_at)}</span></div>
              <div className="summary-row"><span>Updated</span><span>{timeAgo(lead.updated_at)}</span></div>
              <div className="summary-row"><span>First Contact</span><span>{lead.contacted_at ? timeAgo(lead.contacted_at) : 'Not yet'}</span></div>
              <div className="summary-row"><span>Activities</span><span className="fw-600">{activities.length}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Log Activity</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <label>Type</label>
              <select value={actForm.activity_type} onChange={e => setActForm({ ...actForm, activity_type: e.target.value })}>
                {['Call', 'Email', 'WhatsApp', 'SMS', 'Meeting', 'Test Drive', 'Note', 'Follow-up'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <label>Description</label>
              <textarea rows={3} value={actForm.description} onChange={e => setActForm({ ...actForm, description: e.target.value })}
                        placeholder="What happened?" />
              <label>By</label>
              <select value={actForm.performed_by} onChange={e => setActForm({ ...actForm, performed_by: e.target.value })}>
                {users.map(u => <option key={u.id} value={u.name}>{u.name}</option>)}
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleActivity}>Log Activity</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
