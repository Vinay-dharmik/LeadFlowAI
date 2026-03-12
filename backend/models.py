"""
LeadFlow AI — Database Models, AI Scoring Engine & CRUD
SQLite-based backend with AI lead scoring and auto-assignment.
"""

import sqlite3
import os
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), 'leadflow.db')

KANBAN_STAGES = ["New Lead", "Contacted", "Interested", "Test Drive", "Negotiation", "Converted", "Lost"]
SOURCES = ["Website", "Walk-in", "Phone Inquiry", "Referral", "Social Media", "OLX/CarDekho", "Auto Expo", "Campaign"]
PRIORITIES = ["High", "Medium", "Low"]
CALL_OUTCOMES = ["Interested", "Not Interested", "Call Later", "Book Test Drive", "Wrong Number", "No Answer"]
FUELS = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG"]
TRANSMISSIONS = ["Manual", "Automatic", "CVT", "iMT"]


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            role TEXT DEFAULT 'Sales Rep',
            color TEXT DEFAULT '#5B6CFF',
            is_active INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT,
            city TEXT,
            source TEXT DEFAULT 'Website',
            status TEXT DEFAULT 'New Lead',
            priority TEXT DEFAULT 'Medium',
            car_interest TEXT,
            budget_min REAL,
            budget_max REAL,
            preferred_fuel TEXT,
            preferred_transmission TEXT,
            assigned_to TEXT,
            lead_score INTEGER DEFAULT 0,
            lead_temperature TEXT DEFAULT 'Cold',
            call_outcome TEXT,
            call_summary TEXT,
            test_drive_date TEXT,
            follow_up_date TEXT,
            follow_up_time TEXT,
            lost_reason TEXT,
            notes TEXT,
            contacted_at TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS activities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            lead_id INTEGER NOT NULL,
            activity_type TEXT NOT NULL,
            description TEXT NOT NULL,
            performed_by TEXT DEFAULT 'System',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            type TEXT DEFAULT 'info',
            is_read INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    conn.commit()
    conn.close()


# ─── AI LEAD SCORING ─────────────────────────────────────────────────
def calculate_lead_score(lead):
    score = 0
    source_scores = {'Walk-in': 25, 'Referral': 22, 'Phone Inquiry': 20, 'Website': 18,
                     'Auto Expo': 15, 'Campaign': 12, 'Social Media': 10, 'OLX/CarDekho': 8}
    score += source_scores.get(lead.get('source', ''), 5)

    if lead.get('budget_min') and lead.get('budget_max'):
        budget = (float(lead['budget_min']) + float(lead['budget_max'])) / 2
        if budget >= 2000000: score += 20
        elif budget >= 1000000: score += 15
        elif budget >= 500000: score += 10
        else: score += 5

    if lead.get('car_interest'): score += 10
    if lead.get('email'): score += 5
    if lead.get('phone'): score += 5
    if lead.get('city'): score += 3
    if lead.get('preferred_fuel'): score += 4
    if lead.get('preferred_transmission'): score += 3

    status_boost = {'Interested': 8, 'Test Drive': 12, 'Negotiation': 15, 'Contacted': 3}
    score += status_boost.get(lead.get('status', ''), 0)

    if lead.get('call_outcome') == 'Interested': score += 5
    if lead.get('call_outcome') == 'Book Test Drive': score += 8

    return min(score, 100)


def get_temperature(score):
    if score >= 70: return 'Hot'
    if score >= 40: return 'Warm'
    return 'Cold'


# ─── AUTO ASSIGNMENT ─────────────────────────────────────────────────
def auto_assign_lead(conn):
    users = conn.execute("SELECT name FROM users WHERE role='Sales Rep' AND is_active=1").fetchall()
    if not users:
        return None
    counts = {}
    for u in users:
        c = conn.execute("SELECT COUNT(*) as cnt FROM leads WHERE assigned_to=? AND status NOT IN ('Converted','Lost')",
                         (u['name'],)).fetchone()
        counts[u['name']] = c['cnt']
    return min(counts, key=counts.get)


# ─── CRUD OPERATIONS ─────────────────────────────────────────────────
def get_all_leads(filters=None):
    conn = get_db()
    query = "SELECT * FROM leads WHERE 1=1"
    params = []
    if filters:
        if filters.get('search'):
            query += " AND (first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR car_interest LIKE ?)"
            s = f"%{filters['search']}%"
            params.extend([s, s, s, s])
        if filters.get('status'):
            query += " AND status=?"
            params.append(filters['status'])
        if filters.get('source'):
            query += " AND source=?"
            params.append(filters['source'])
        if filters.get('temperature'):
            query += " AND lead_temperature=?"
            params.append(filters['temperature'])
        if filters.get('priority'):
            query += " AND priority=?"
            params.append(filters['priority'])
        if filters.get('assigned_to'):
            query += " AND assigned_to=?"
            params.append(filters['assigned_to'])
    query += " ORDER BY created_at DESC"
    leads = [dict(r) for r in conn.execute(query, params).fetchall()]
    conn.close()
    return leads


def get_lead_by_id(lead_id):
    conn = get_db()
    lead = conn.execute("SELECT * FROM leads WHERE id=?", (lead_id,)).fetchone()
    conn.close()
    return dict(lead) if lead else None


def create_lead(data):
    conn = get_db()
    score = calculate_lead_score(data)
    temp = get_temperature(score)
    assigned = data.get('assigned_to') or auto_assign_lead(conn)

    conn.execute("""
        INSERT INTO leads (first_name, last_name, phone, email, city, source, status, priority,
            car_interest, budget_min, budget_max, preferred_fuel, preferred_transmission,
            assigned_to, lead_score, lead_temperature, follow_up_date, follow_up_time, notes)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    """, (data.get('first_name'), data.get('last_name'), data.get('phone'), data.get('email'),
          data.get('city'), data.get('source', 'Website'), data.get('status', 'New Lead'),
          data.get('priority', 'Medium'), data.get('car_interest'),
          data.get('budget_min') or None, data.get('budget_max') or None,
          data.get('preferred_fuel'), data.get('preferred_transmission'),
          assigned, score, temp,
          data.get('follow_up_date'), data.get('follow_up_time'), data.get('notes')))

    lead_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
    conn.execute("INSERT INTO activities (lead_id, activity_type, description, performed_by) VALUES (?,?,?,?)",
                 (lead_id, 'System', f"Lead created via {data.get('source', 'Website')} — AI Score: {score}/100 ({temp})", 'LeadFlow AI'))
    conn.commit()
    conn.close()
    return lead_id


def update_lead(lead_id, data):
    conn = get_db()
    score = calculate_lead_score(data)
    temp = get_temperature(score)
    assigned = data.get('assigned_to') or auto_assign_lead(conn)

    conn.execute("""
        UPDATE leads SET first_name=?, last_name=?, phone=?, email=?, city=?, source=?, status=?,
            priority=?, car_interest=?, budget_min=?, budget_max=?, preferred_fuel=?,
            preferred_transmission=?, assigned_to=?, lead_score=?, lead_temperature=?,
            call_outcome=?, call_summary=?, test_drive_date=?, follow_up_date=?, follow_up_time=?,
            lost_reason=?, notes=?, updated_at=CURRENT_TIMESTAMP
        WHERE id=?
    """, (data.get('first_name'), data.get('last_name'), data.get('phone'), data.get('email'),
          data.get('city'), data.get('source'), data.get('status'), data.get('priority'),
          data.get('car_interest'), data.get('budget_min') or None, data.get('budget_max') or None,
          data.get('preferred_fuel'), data.get('preferred_transmission'),
          assigned, score, temp,
          data.get('call_outcome'), data.get('call_summary'), data.get('test_drive_date'),
          data.get('follow_up_date'), data.get('follow_up_time'),
          data.get('lost_reason'), data.get('notes'), lead_id))
    conn.commit()
    conn.close()
    return True


def delete_lead(lead_id):
    conn = get_db()
    conn.execute("DELETE FROM leads WHERE id=?", (lead_id,))
    conn.commit()
    conn.close()
    return True


def update_lead_stage(lead_id, new_stage):
    conn = get_db()
    old = conn.execute("SELECT status FROM leads WHERE id=?", (lead_id,)).fetchone()
    old_stage = old['status'] if old else 'Unknown'
    conn.execute("UPDATE leads SET status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?", (new_stage, lead_id))
    if new_stage == 'Contacted' and old_stage == 'New Lead':
        conn.execute("UPDATE leads SET contacted_at=CURRENT_TIMESTAMP WHERE id=?", (lead_id,))
    conn.execute("INSERT INTO activities (lead_id, activity_type, description, performed_by) VALUES (?,?,?,?)",
                 (lead_id, 'Pipeline Move', f"Moved from '{old_stage}' → '{new_stage}'", 'Vinay Dharmik'))
    conn.commit()
    conn.close()
    return True


def add_activity(lead_id, data):
    conn = get_db()
    conn.execute("INSERT INTO activities (lead_id, activity_type, description, performed_by) VALUES (?,?,?,?)",
                 (lead_id, data.get('activity_type', 'Note'), data.get('description', ''),
                  data.get('performed_by', 'Vinay Dharmik')))
    conn.execute("UPDATE leads SET updated_at=CURRENT_TIMESTAMP WHERE id=?", (lead_id,))
    conn.commit()
    conn.close()
    return True


def get_activities(lead_id):
    conn = get_db()
    acts = [dict(r) for r in conn.execute(
        "SELECT * FROM activities WHERE lead_id=? ORDER BY created_at DESC", (lead_id,)).fetchall()]
    conn.close()
    return acts


def get_all_users():
    conn = get_db()
    users = [dict(r) for r in conn.execute("SELECT * FROM users WHERE is_active=1 ORDER BY name").fetchall()]
    conn.close()
    return users


def get_leads_by_stage():
    conn = get_db()
    pipeline = {}
    for stage in KANBAN_STAGES:
        leads = [dict(r) for r in conn.execute(
            "SELECT * FROM leads WHERE status=? ORDER BY lead_score DESC", (stage,)).fetchall()]
        pipeline[stage] = leads
    conn.close()
    return pipeline


def get_dashboard_stats():
    conn = get_db()
    total = conn.execute("SELECT COUNT(*) as c FROM leads").fetchone()['c']
    hot = conn.execute("SELECT COUNT(*) as c FROM leads WHERE lead_temperature='Hot'").fetchone()['c']
    warm = conn.execute("SELECT COUNT(*) as c FROM leads WHERE lead_temperature='Warm'").fetchone()['c']
    cold = conn.execute("SELECT COUNT(*) as c FROM leads WHERE lead_temperature='Cold'").fetchone()['c']
    converted = conn.execute("SELECT COUNT(*) as c FROM leads WHERE status='Converted'").fetchone()['c']
    conversion_rate = round((converted / total * 100), 1) if total > 0 else 0
    new_today = conn.execute("SELECT COUNT(*) as c FROM leads WHERE date(created_at)=date('now')").fetchone()['c']

    # Stage counts
    stage_counts = {}
    for stage in KANBAN_STAGES:
        stage_counts[stage] = conn.execute("SELECT COUNT(*) as c FROM leads WHERE status=?", (stage,)).fetchone()['c']

    # Source distribution
    sources_data = [dict(r) for r in conn.execute(
        "SELECT source, COUNT(*) as count FROM leads GROUP BY source ORDER BY count DESC").fetchall()]

    # Temperature distribution
    temp_data = {'Hot': hot, 'Warm': warm, 'Cold': cold}

    # Monthly trend (last 6 months)
    monthly = [dict(r) for r in conn.execute("""
        SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count
        FROM leads GROUP BY month ORDER BY month DESC LIMIT 6
    """).fetchall()]
    monthly.reverse()

    # Team performance
    team = [dict(r) for r in conn.execute("""
        SELECT assigned_to as name, COUNT(*) as total,
            SUM(CASE WHEN status='Converted' THEN 1 ELSE 0 END) as converted,
            ROUND(AVG(lead_score), 1) as avg_score
        FROM leads WHERE assigned_to IS NOT NULL
        GROUP BY assigned_to ORDER BY converted DESC
    """).fetchall()]

    # Recent leads
    recent = [dict(r) for r in conn.execute(
        "SELECT * FROM leads ORDER BY created_at DESC LIMIT 8").fetchall()]

    # Notifications
    notifs = [dict(r) for r in conn.execute(
        "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10").fetchall()]
    unread = conn.execute("SELECT COUNT(*) as c FROM notifications WHERE is_read=0").fetchone()['c']

    # Top source
    top_source = sources_data[0]['source'] if sources_data else 'N/A'

    # Follow-ups today
    followups_today = conn.execute(
        "SELECT COUNT(*) as c FROM leads WHERE follow_up_date=date('now')").fetchone()['c']

    conn.close()

    return {
        'total_leads': total,
        'hot_leads': hot,
        'warm_leads': warm,
        'cold_leads': cold,
        'converted': converted,
        'conversion_rate': conversion_rate,
        'new_today': new_today,
        'stage_counts': stage_counts,
        'sources': sources_data,
        'temperature': temp_data,
        'monthly': monthly,
        'team': team,
        'recent_leads': recent,
        'notifications': notifs,
        'unread_count': unread,
        'top_source': top_source,
        'followups_today': followups_today
    }
