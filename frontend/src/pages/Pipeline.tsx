import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { UserPlus, List, Car, IndianRupee, Calendar, GripVertical } from 'lucide-react'
import {
  fetchPipeline, updateStage, formatINR, scoreClass, STAGE_COLORS, STAGE_ICONS, TEMP_CONFIG
} from '../api'

const STAGES = ['New Lead', 'Contacted', 'Interested', 'Test Drive', 'Negotiation', 'Converted', 'Lost']

export default function Pipeline() {
  const [pipeline, setPipeline] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetchPipeline().then(d => { setPipeline(d); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const totalLeads = Object.values(pipeline).flat().length

  const onDragEnd = async (result: any) => {
    if (!result.destination) return
    const leadId = parseInt(result.draggableId)
    const newStage = result.destination.droppableId
    const oldStage = result.source.droppableId
    if (newStage === oldStage) return

    // Optimistic update
    const newPipeline = { ...pipeline }
    const lead = newPipeline[oldStage].find((l: any) => l.id === leadId)
    if (!lead) return
    newPipeline[oldStage] = newPipeline[oldStage].filter((l: any) => l.id !== leadId)
    lead.status = newStage
    newPipeline[newStage] = [lead, ...(newPipeline[newStage] || [])]
    setPipeline(newPipeline)

    await updateStage(leadId, newStage)
  }

  if (loading) return <div className="loading-state"><div className="spinner" /><p>Loading pipeline...</p></div>

  return (
    <div className="pipeline-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Pipeline Board</h1>
          <p className="page-subtitle">Drag leads across stages · {totalLeads} total leads</p>
        </div>
        <div className="header-actions">
          <Link to="/leads" className="btn btn-outline"><List size={16} /> List View</Link>
          <Link to="/leads/new" className="btn btn-primary"><UserPlus size={16} /> New Lead</Link>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {STAGES.map(stage => {
            const leads = pipeline[stage] || []
            const color = STAGE_COLORS[stage]
            return (
              <div key={stage} className="kanban-col">
                <div className="kanban-header">
                  <span className="kanban-dot" style={{ background: color }} />
                  <span className="kanban-title">{stage}</span>
                  <span className="kanban-count">{leads.length}</span>
                </div>
                <Droppable droppableId={stage}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`kanban-cards ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
                    >
                      {leads.map((l: any, i: number) => {
                        const tcfg = TEMP_CONFIG[l.lead_temperature] || TEMP_CONFIG.Cold
                        return (
                          <Draggable key={l.id} draggableId={String(l.id)} index={i}>
                            {(prov, snap) => (
                              <div
                                ref={prov.innerRef}
                                {...prov.draggableProps}
                                className={`kanban-card ${snap.isDragging ? 'dragging' : ''}`}
                              >
                                <div className="kc-top">
                                  <Link to={`/leads/${l.id}`} className="kc-name">
                                    <span className={`temp-dot ${l.lead_temperature?.toLowerCase()}`} />
                                    {l.first_name} {l.last_name}
                                  </Link>
                                  <div className="d-flex gap-4 align-center">
                                    <span className={`score-pill sm ${scoreClass(l.lead_score)}`}>{l.lead_score}</span>
                                    <span {...prov.dragHandleProps} className="drag-handle"><GripVertical size={14} /></span>
                                  </div>
                                </div>
                                {l.car_interest && (
                                  <div className="kc-detail"><Car size={12} /> {l.car_interest}</div>
                                )}
                                {l.budget_min && (
                                  <div className="kc-detail"><IndianRupee size={12} /> {formatINR(l.budget_min)} — {formatINR(l.budget_max)}</div>
                                )}
                                <div className="kc-bottom">
                                  <span className="kc-source">{l.source}</span>
                                  {l.assigned_to && (
                                    <span className="kc-assignee" title={l.assigned_to}>
                                      {l.assigned_to.split(' ').map((w: string) => w[0]).join('')}
                                    </span>
                                  )}
                                </div>
                                {l.follow_up_date && (
                                  <div className="kc-followup"><Calendar size={11} /> {l.follow_up_date}</div>
                                )}
                              </div>
                            )}
                          </Draggable>
                        )
                      })}
                      {provided.placeholder}
                      {leads.length === 0 && (
                        <div className="kanban-empty">
                          <span>No leads</span>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            )
          })}
        </div>
      </DragDropContext>
    </div>
  )
}
