import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Save, X } from 'lucide-react'
import { fetchLead, createLead, updateLead, fetchUsers, fetchMeta } from '../api'

export default function LeadForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const isEdit = !!id
  const [users, setUsers] = useState<any[]>([])
  const [meta, setMeta] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Record<string, any>>({
    first_name: '', last_name: '', phone: '', email: '', city: '',
    source: 'Website', status: 'New Lead', priority: 'Medium',
    car_interest: '', budget_min: '', budget_max: '',
    preferred_fuel: '', preferred_transmission: '', assigned_to: '',
    follow_up_date: '', follow_up_time: '', notes: '',
    call_outcome: '', call_summary: '', test_drive_date: '', lost_reason: '',
  })

  useEffect(() => {
    Promise.all([
      fetchUsers(),
      fetchMeta(),
      isEdit ? fetchLead(Number(id)) : Promise.resolve(null),
    ]).then(([u, m, d]) => {
      setUsers(u)
      setMeta(m)
      if (d?.lead) {
        const lead = d.lead
        setForm({
          first_name: lead.first_name || '', last_name: lead.last_name || '',
          phone: lead.phone || '', email: lead.email || '', city: lead.city || '',
          source: lead.source || 'Website', status: lead.status || 'New Lead',
          priority: lead.priority || 'Medium', car_interest: lead.car_interest || '',
          budget_min: lead.budget_min || '', budget_max: lead.budget_max || '',
          preferred_fuel: lead.preferred_fuel || '', preferred_transmission: lead.preferred_transmission || '',
          assigned_to: lead.assigned_to || '', follow_up_date: lead.follow_up_date || '',
          follow_up_time: lead.follow_up_time || '', notes: lead.notes || '',
          call_outcome: lead.call_outcome || '', call_summary: lead.call_summary || '',
          test_drive_date: lead.test_drive_date || '', lost_reason: lead.lost_reason || '',
        })
      }
      setLoading(false)
    })
  }, [id])

  const set = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.first_name || !form.last_name || !form.phone) return alert('Fill required fields')
    setSaving(true)
    if (isEdit) {
      await updateLead(Number(id), form)
      nav(`/leads/${id}`)
    } else {
      const res = await createLead(form)
      nav(`/leads/${res.id}`)
    }
  }

  if (loading) return <div className="loading-state"><div className="spinner" /><p>Loading...</p></div>

  return (
    <div className="form-page">
      <div className="page-header-row">
        <div className="d-flex gap-12 align-center">
          <Link to={isEdit ? `/leads/${id}` : '/leads'} className="back-btn"><ArrowLeft size={18} /></Link>
          <div>
            <h1 className="page-title">{isEdit ? `Edit: ${form.first_name} ${form.last_name}` : '✨ Create New Lead'}</h1>
            <p className="page-subtitle">{isEdit ? 'Update lead details' : 'AI will auto-score after creation'}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-main">
          {/* Personal Info */}
          <div className="card">
            <div className="card-header"><h3>👤 Personal Information</h3></div>
            <div className="card-body">
              <div className="field-grid">
                <div className="field">
                  <label>First Name <span className="req">*</span></label>
                  <input value={form.first_name} onChange={e => set('first_name', e.target.value)} required />
                </div>
                <div className="field">
                  <label>Last Name <span className="req">*</span></label>
                  <input value={form.last_name} onChange={e => set('last_name', e.target.value)} required />
                </div>
                <div className="field">
                  <label>Phone <span className="req">*</span></label>
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} required placeholder="+91 98765 43210" />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="name@example.com" />
                </div>
                <div className="field">
                  <label>City</label>
                  <input value={form.city} onChange={e => set('city', e.target.value)} placeholder="Mumbai, Delhi..." />
                </div>
              </div>
            </div>
          </div>

          {/* Car Interest */}
          <div className="card">
            <div className="card-header"><h3>🚗 Car Interest</h3></div>
            <div className="card-body">
              <div className="field-grid">
                <div className="field full">
                  <label>Interested Model</label>
                  <input value={form.car_interest} onChange={e => set('car_interest', e.target.value)}
                         placeholder="e.g., Hyundai Creta, Honda City" />
                </div>
                <div className="field">
                  <label>Budget Min (₹)</label>
                  <input type="number" value={form.budget_min} onChange={e => set('budget_min', e.target.value)} placeholder="500000" />
                </div>
                <div className="field">
                  <label>Budget Max (₹)</label>
                  <input type="number" value={form.budget_max} onChange={e => set('budget_max', e.target.value)} placeholder="1500000" />
                </div>
                <div className="field">
                  <label>Preferred Fuel</label>
                  <select value={form.preferred_fuel} onChange={e => set('preferred_fuel', e.target.value)}>
                    <option value="">— Select —</option>
                    {(meta.fuels || []).map((f: string) => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Preferred Transmission</label>
                  <select value={form.preferred_transmission} onChange={e => set('preferred_transmission', e.target.value)}>
                    <option value="">— Select —</option>
                    {(meta.transmissions || []).map((t: string) => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Call Tracking (edit only) */}
          {isEdit && (
            <div className="card">
              <div className="card-header"><h3>📞 Call Tracking</h3></div>
              <div className="card-body">
                <div className="field-grid">
                  <div className="field">
                    <label>Call Outcome</label>
                    <select value={form.call_outcome} onChange={e => set('call_outcome', e.target.value)}>
                      <option value="">— Select —</option>
                      {(meta.call_outcomes || []).map((c: string) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Test Drive Date</label>
                    <input type="date" value={form.test_drive_date} onChange={e => set('test_drive_date', e.target.value)} />
                  </div>
                  <div className="field full">
                    <label>AI Call Summary</label>
                    <textarea rows={3} value={form.call_summary} onChange={e => set('call_summary', e.target.value)}
                              placeholder="Summarize the call..." />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="card">
            <div className="card-header"><h3>📝 Notes</h3></div>
            <div className="card-body">
              <textarea rows={3} className="full-textarea" value={form.notes}
                        onChange={e => set('notes', e.target.value)} placeholder="Any additional notes..." />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="form-sidebar">
          <div className="card">
            <div className="card-header"><h3>⚙️ Classification</h3></div>
            <div className="card-body">
              <div className="field">
                <label>Source <span className="req">*</span></label>
                <select value={form.source} onChange={e => set('source', e.target.value)}>
                  {(meta.sources || []).map((s: string) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Pipeline Stage</label>
                <select value={form.status} onChange={e => set('status', e.target.value)}>
                  {(meta.stages || []).map((s: string) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Priority</label>
                <select value={form.priority} onChange={e => set('priority', e.target.value)}>
                  {(meta.priorities || []).map((p: string) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Assigned To</label>
                <select value={form.assigned_to} onChange={e => set('assigned_to', e.target.value)}>
                  <option value="">Auto-Assign (AI)</option>
                  {users.map((u: any) => <option key={u.id} value={u.name}>{u.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3>📅 Follow-Up</h3></div>
            <div className="card-body">
              <div className="field">
                <label>Follow-up Date</label>
                <input type="date" value={form.follow_up_date} onChange={e => set('follow_up_date', e.target.value)} />
              </div>
              <div className="field">
                <label>Follow-up Time</label>
                <input type="time" value={form.follow_up_time} onChange={e => set('follow_up_time', e.target.value)} />
              </div>
            </div>
          </div>

          {isEdit && form.status === 'Lost' && (
            <div className="card card-danger">
              <div className="card-header danger"><h3>❌ Lost Reason</h3></div>
              <div className="card-body">
                <textarea rows={2} value={form.lost_reason} onChange={e => set('lost_reason', e.target.value)} />
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary full" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : isEdit ? 'Update Lead' : 'Create Lead'}
            </button>
            <Link to={isEdit ? `/leads/${id}` : '/leads'} className="btn btn-outline full"><X size={16} /> Cancel</Link>
          </div>
        </div>
      </form>
    </div>
  )
}
