"""
LeadFlow AI — Flask REST API
Serves JSON endpoints for the React frontend.
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from models import (
    init_db, get_all_leads, get_lead_by_id, create_lead, update_lead,
    delete_lead, update_lead_stage, add_activity, get_activities,
    get_all_users, get_leads_by_stage, get_dashboard_stats,
    KANBAN_STAGES, SOURCES, PRIORITIES, CALL_OUTCOMES, FUELS, TRANSMISSIONS
)

app = Flask(__name__)
CORS(app)

init_db()


# ─── DASHBOARD ────────────────────────────────────────────────
@app.route('/api/dashboard')
def api_dashboard():
    return jsonify(get_dashboard_stats())


# ─── LEADS ────────────────────────────────────────────────────
@app.route('/api/leads')
def api_leads():
    filters = {
        'search': request.args.get('search'),
        'status': request.args.get('status'),
        'source': request.args.get('source'),
        'temperature': request.args.get('temperature'),
        'priority': request.args.get('priority'),
        'assigned_to': request.args.get('assigned_to'),
    }
    return jsonify(get_all_leads(filters))


@app.route('/api/leads/<int:lead_id>')
def api_lead_detail(lead_id):
    lead = get_lead_by_id(lead_id)
    if not lead:
        return jsonify({'error': 'Not found'}), 404
    activities = get_activities(lead_id)
    return jsonify({'lead': lead, 'activities': activities})


@app.route('/api/leads', methods=['POST'])
def api_create_lead():
    data = request.json
    lead_id = create_lead(data)
    return jsonify({'success': True, 'id': lead_id}), 201


@app.route('/api/leads/<int:lead_id>', methods=['PUT'])
def api_update_lead(lead_id):
    data = request.json
    update_lead(lead_id, data)
    return jsonify({'success': True})


@app.route('/api/leads/<int:lead_id>', methods=['DELETE'])
def api_delete_lead(lead_id):
    delete_lead(lead_id)
    return jsonify({'success': True})


@app.route('/api/leads/<int:lead_id>/stage', methods=['POST'])
def api_update_stage(lead_id):
    data = request.json
    new_stage = data.get('status')
    if new_stage not in KANBAN_STAGES:
        return jsonify({'error': 'Invalid stage'}), 400
    update_lead_stage(lead_id, new_stage)
    return jsonify({'success': True})


@app.route('/api/leads/<int:lead_id>/activity', methods=['POST'])
def api_add_activity(lead_id):
    data = request.json
    add_activity(lead_id, data)
    return jsonify({'success': True})


# ─── PIPELINE (Kanban) ───────────────────────────────────────
@app.route('/api/pipeline')
def api_pipeline():
    return jsonify(get_leads_by_stage())


# ─── REFERENCE DATA ──────────────────────────────────────────
@app.route('/api/users')
def api_users():
    return jsonify(get_all_users())


@app.route('/api/meta')
def api_meta():
    return jsonify({
        'stages': KANBAN_STAGES,
        'sources': SOURCES,
        'priorities': PRIORITIES,
        'call_outcomes': CALL_OUTCOMES,
        'fuels': FUELS,
        'transmissions': TRANSMISSIONS,
    })


if __name__ == '__main__':
    print("🚀 LeadFlow AI API running at http://localhost:5001")
    app.run(debug=True, port=5001)
