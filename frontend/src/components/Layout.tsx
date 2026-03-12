import { useState } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, Kanban, UserPlus, Bell, Search, Menu, X,
  Sparkles, Zap, ChevronRight
} from 'lucide-react'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads', icon: Users, label: 'All Leads' },
  { to: '/pipeline', icon: Kanban, label: 'Pipeline' },
  { to: '/leads/new', icon: UserPlus, label: 'New Lead' },
]

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-icon"><Zap size={20} /></div>
            <div>
              <h1 className="brand-name">LeadFlow AI</h1>
              <span className="brand-sub">HSR Motors CRM</span>
            </div>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}><X size={20} /></button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <n.icon size={18} />
              <span>{n.label}</span>
              {(n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to)) && (
                <ChevronRight size={14} className="nav-arrow" />
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="ai-badges">
            <div className="ai-badge">
              <Sparkles size={14} />
              <span>AI Lead Scoring</span>
              <span className="badge-dot active" />
            </div>
            <div className="ai-badge">
              <Zap size={14} />
              <span>Auto-Assignment</span>
              <span className="badge-dot active" />
            </div>
          </div>
          <div className="sidebar-user">
            <div className="user-avatar">VD</div>
            <div>
              <div className="user-name">Vinay Dharmik</div>
              <div className="user-role">Business Manager</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="main-area">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="topbar-search">
            <Search size={16} />
            <input type="text" placeholder="Search leads, models, contacts..." />
          </div>
          <div className="topbar-actions">
            <button className="notif-btn">
              <Bell size={18} />
              <span className="notif-dot" />
            </button>
            <div className="topbar-user">
              <div className="user-avatar-sm">VD</div>
            </div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
