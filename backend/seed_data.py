"""
Seed Data — 75 realistic Indian auto dealership leads
"""
import sqlite3
import random
from datetime import datetime, timedelta
from models import DB_PATH, init_db, calculate_lead_score, get_temperature, KANBAN_STAGES

init_db()
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row

# ─── Team Members ─────────────────────────────────────────────
team = [
    ("Vinay Dharmik", "vinay@hsrmotors.com", "Business Manager", "#5B6CFF"),
    ("Rahul Verma", "rahul@hsrmotors.com", "Sales Rep", "#10B981"),
    ("Priya Sharma", "priya@hsrmotors.com", "Sales Rep", "#F59E0B"),
    ("Amit Patel", "amit@hsrmotors.com", "Sales Rep", "#EF4444"),
    ("Sneha Reddy", "sneha@hsrmotors.com", "Sales Rep", "#8B5CF6"),
    ("Karan Singh", "karan@hsrmotors.com", "Sales Rep", "#EC4899"),
]
for name, email, role, color in team:
    conn.execute("INSERT OR IGNORE INTO users (name, email, role, color) VALUES (?,?,?,?)",
                 (name, email, role, color))

reps = ["Rahul Verma", "Priya Sharma", "Amit Patel", "Sneha Reddy", "Karan Singh"]

# ─── Lead Data ────────────────────────────────────────────────
first_names = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
               "Ananya", "Diya", "Myra", "Sara", "Aanya", "Aadhya", "Isha", "Navya", "Riya", "Pari",
               "Rohan", "Dev", "Kabir", "Ritvik", "Harsh", "Nikhil", "Tanmay", "Yash", "Om", "Shaurya",
               "Meera", "Tara", "Nisha", "Pooja", "Kavya", "Simran", "Neha", "Divya", "Shreya", "Anjali",
               "Rajesh", "Suresh", "Manish", "Vikram", "Deepak", "Ramesh", "Manoj", "Anil", "Sunil", "Gopal",
               "Prachi", "Swati", "Jyoti", "Komal", "Nidhi", "Ankita", "Pallavi", "Rashi", "Sonal", "Megha",
               "Akash", "Dhruv", "Kunal", "Mohit", "Sahil", "Gaurav", "Abhi", "Tushar", "Varun", "Shiv",
               "Kirti", "Rani", "Lata", "Seema", "Geeta"]
last_names = ["Sharma", "Patel", "Singh", "Kumar", "Verma", "Gupta", "Joshi", "Reddy", "Nair", "Iyer",
              "Mishra", "Agarwal", "Bhat", "Rao", "Das", "Sinha", "Malhotra", "Chopra", "Khanna", "Mehta",
              "Pillai", "Desai", "Shah", "Jain", "Banerjee", "Mukherjee", "Ghosh", "Sen", "Roy", "Dutta"]
cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad",
          "Jaipur", "Lucknow", "Nagpur", "Indore", "Bhopal", "Nashik", "Surat"]
cars = ["Hyundai Creta", "Maruti Brezza", "Tata Nexon", "Kia Seltos", "Honda City", "Hyundai Venue",
        "Tata Punch", "Maruti Baleno", "MG Hector", "Mahindra XUV700", "Tata Harrier", "Skoda Slavia",
        "VW Virtus", "Maruti Grand Vitara", "Toyota Fortuner", "Hyundai Verna", "Honda Elevate",
        "Mahindra Scorpio N", "Tata Safari", "Kia Sonet"]
sources = ["Website", "Walk-in", "Phone Inquiry", "Referral", "Social Media", "OLX/CarDekho", "Auto Expo", "Campaign"]
fuels = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG"]
transmissions = ["Manual", "Automatic", "CVT", "iMT"]
call_outcomes = ["Interested", "Not Interested", "Call Later", "Book Test Drive", "Wrong Number", "No Answer"]
summaries = [
    "Customer very interested in top variant. Wants test drive this weekend. Budget flexible.",
    "Compared with Tata Nexon. Prefers petrol automatic. Will visit showroom Saturday.",
    "Looking for exchange — has old Swift. Wants financing options and on-road price.",
    "Called for price inquiry. Budget conscious. Interested in base variant only.",
    "Referred by existing customer. Very warm lead. Wants family SUV with sunroof.",
    "Wants diesel variant for highway commute. Asked about mileage and service costs.",
    "Corporate buyer — interested in 3 units for company fleet. Needs bulk discount.",
    "First-time buyer. Needs guidance on variants. Very interested in safety features.",
    "Saw social media ad. Wants to compare with Kia Seltos. Ready to decide within a week.",
    "Walk-in customer. Test drove top variant. Very impressed. Negotiating price.",
]

stage_weights = {"New Lead": 20, "Contacted": 18, "Interested": 15, "Test Drive": 10,
                 "Negotiation": 7, "Converted": 15, "Lost": 15}
stages_list = []
for s, w in stage_weights.items():
    stages_list.extend([s] * w)

now = datetime.now()

for i in range(75):
    fn = first_names[i]
    ln = random.choice(last_names)
    city = random.choice(cities)
    source = random.choice(sources)
    status = random.choice(stages_list)
    priority = random.choice(["High", "Medium", "Medium", "Low"])
    car = random.choice(cars)
    bmin = random.choice([400000, 500000, 600000, 800000, 1000000, 1200000, 1500000, 2000000])
    bmax = bmin + random.choice([200000, 300000, 500000, 700000])
    fuel = random.choice(fuels) if random.random() > 0.2 else None
    trans = random.choice(transmissions) if random.random() > 0.2 else None
    assigned = random.choice(reps)
    phone = f"+91 {random.randint(70000,99999)} {random.randint(10000,99999)}"
    email = f"{fn.lower()}.{ln.lower()}@{'gmail.com' if random.random() > 0.3 else 'yahoo.com'}" if random.random() > 0.15 else None
    days_ago = random.randint(0, 90)
    created = now - timedelta(days=days_ago, hours=random.randint(0, 23))
    contacted = created + timedelta(hours=random.randint(1, 48)) if status != 'New Lead' else None
    follow_up = (now + timedelta(days=random.randint(1, 14))).strftime('%Y-%m-%d') if random.random() > 0.4 else None
    follow_time = f"{random.randint(9,17)}:{random.choice(['00','30'])}" if follow_up and random.random() > 0.3 else None
    co = random.choice(call_outcomes) if status not in ['New Lead'] and random.random() > 0.3 else None
    cs = random.choice(summaries) if co and co in ['Interested', 'Book Test Drive', 'Call Later'] else None
    td = (now + timedelta(days=random.randint(1, 10))).strftime('%Y-%m-%d') if status in ['Test Drive', 'Negotiation'] else None
    lost_reason = random.choice(["Bought from competitor", "Budget issues", "Not ready to buy", "Chose different model"]) if status == 'Lost' else None
    notes = random.choice(["Follow up next week", "VIP customer", "Exchange deal", "Corporate lead", ""]) if random.random() > 0.5 else None

    lead_data = {'source': source, 'budget_min': bmin, 'budget_max': bmax, 'car_interest': car,
                 'email': email, 'phone': phone, 'city': city, 'preferred_fuel': fuel,
                 'preferred_transmission': trans, 'status': status, 'call_outcome': co}
    score = calculate_lead_score(lead_data)
    temp = get_temperature(score)

    conn.execute("""
        INSERT INTO leads (first_name, last_name, phone, email, city, source, status, priority,
            car_interest, budget_min, budget_max, preferred_fuel, preferred_transmission,
            assigned_to, lead_score, lead_temperature, call_outcome, call_summary,
            test_drive_date, follow_up_date, follow_up_time, lost_reason, notes,
            contacted_at, created_at, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    """, (fn, ln, phone, email, city, source, status, priority, car, bmin, bmax, fuel, trans,
          assigned, score, temp, co, cs, td, follow_up, follow_time, lost_reason, notes,
          contacted.strftime('%Y-%m-%d %H:%M:%S') if contacted else None,
          created.strftime('%Y-%m-%d %H:%M:%S'),
          created.strftime('%Y-%m-%d %H:%M:%S')))

# ─── Activities ───────────────────────────────────────────────
leads = conn.execute("SELECT id, status, assigned_to, source FROM leads").fetchall()
activity_types = ['Call', 'Email', 'WhatsApp', 'Note', 'Meeting', 'Follow-up', 'SMS']
for lead in leads:
    n = random.randint(1, 5)
    for _ in range(n):
        at = random.choice(activity_types)
        desc_map = {
            'Call': ["Called customer — discussed variants", "Follow-up call completed", "Customer picked up, wants callback"],
            'Email': ["Sent brochure and pricing", "Quote email sent", "Sent financing options"],
            'WhatsApp': ["Shared test drive slot options", "Sent location link", "Customer confirmed interest"],
            'Note': ["Customer prefers top variant", "Budget flexible", "Will visit with family"],
            'Meeting': ["Showroom visit scheduled", "Customer visited for test drive"],
            'Follow-up': ["Scheduled callback for next week", "Set reminder for price follow-up"],
            'SMS': ["Sent appointment confirmation", "Sent festival offer details"],
        }
        desc = random.choice(desc_map.get(at, ["Activity logged"]))
        by = lead['assigned_to'] or "Vinay Dharmik"
        days = random.randint(0, 30)
        ts = (now - timedelta(days=days, hours=random.randint(0, 23))).strftime('%Y-%m-%d %H:%M:%S')
        conn.execute("INSERT INTO activities (lead_id, activity_type, description, performed_by, created_at) VALUES (?,?,?,?,?)",
                     (lead['id'], at, desc, by, ts))

# ─── Notifications ────────────────────────────────────────────
notifs = [
    ("🔥 Hot Lead Alert", "Aarav Sharma scored 92/100 — immediate follow-up recommended", "danger"),
    ("📞 Follow-up Due", "5 leads have follow-ups scheduled for today", "warning"),
    ("🚗 Test Drive Booked", "Vivaan Patel confirmed test drive for Hyundai Creta", "success"),
    ("📊 Weekly Report", "Conversion rate improved 3.2% this week", "info"),
    ("✨ New Lead", "Walk-in lead assigned to Priya Sharma via AI", "info"),
    ("🏆 Target Achieved", "Rahul Verma hit 120% of monthly target", "success"),
]
for title, msg, typ in notifs:
    conn.execute("INSERT INTO notifications (title, message, type) VALUES (?,?,?)", (title, msg, typ))

conn.commit()
conn.close()
print(f"✅ Seeded database: 75 leads, {len(team)} team members, activities & notifications")
