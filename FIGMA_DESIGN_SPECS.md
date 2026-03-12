# 🎨 LeadFlow AI — Figma Design Specification

> This document provides the complete design system, layout specs, and component definitions
> for recreating the LeadFlow AI design in Figma for stakeholder review.

---

## 📐 Layout Grid

### Desktop (≥1024px)
```
┌──────────────────────────────────────────────────┐
│  Sidebar (260px fixed)  │      Content Area       │
│  ┌──────────────────┐   │  ┌──────────────────┐   │
│  │ 🚗 LeadFlow AI   │   │  │ Top Bar (64px)   │   │
│  │                  │   │  │ Search | Notif   │   │
│  │ ─────────────── │   │  └──────────────────┘   │
│  │ 📊 Dashboard     │   │  ┌──────────────────┐   │
│  │ 👥 All Leads     │   │  │                  │   │
│  │ 🗂️ Pipeline      │   │  │   Page Content   │   │
│  │ ➕ New Lead       │   │  │   (scrollable)   │   │
│  │                  │   │  │                  │   │
│  │ ─────────────── │   │  │                  │   │
│  │ AI Status        │   │  └──────────────────┘   │
│  │ User Profile     │   │                         │
│  └──────────────────┘   │                         │
└──────────────────────────────────────────────────┘
```

### Mobile (<768px)
- Sidebar collapses to hamburger overlay
- Content takes full width
- Cards stack vertically

---

## 🎨 Color Palette (Figma Color Styles)

### Brand Colors
| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Primary | `#5B6CFF` | 91, 108, 255 | Buttons, links, active nav |
| Primary Light | `#EEF0FF` | 238, 240, 255 | Hover backgrounds |
| Accent | `#FF7A00` | 255, 122, 0 | CTAs, badges, highlights |
| Accent Light | `#FFF3E6` | 255, 243, 230 | Accent backgrounds |

### Semantic Colors
| Name | Hex | Usage |
|------|-----|-------|
| Success | `#10B981` | Converted, positive metrics |
| Success Light | `#ECFDF5` | Success backgrounds |
| Warning | `#F59E0B` | Warm leads, caution |
| Warning Light | `#FFFBEB` | Warning backgrounds |
| Error | `#EF4444` | Hot leads, lost, errors |
| Error Light | `#FEF2F2` | Error backgrounds |
| Info | `#3B82F6` | Cold leads, informational |

### Neutrals
| Name | Hex | Usage |
|------|-----|-------|
| Sidebar BG | `#0F172A` | Dark sidebar |
| Sidebar Hover | `#1E293B` | Sidebar item hover |
| Page BG | `#F1F5F9` | Content background |
| Card BG | `#FFFFFF` | All cards |
| Text Primary | `#1E293B` | Headings |
| Text Secondary | `#64748B` | Labels, descriptions |
| Text Muted | `#94A3B8` | Placeholders |
| Border | `#E2E8F0` | Card borders, dividers |

---

## 🔤 Typography (Figma Text Styles)

**Font Family:** Inter (Google Fonts)

| Style | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| H1 | 28px | 700 | 1.2 | Page titles |
| H2 | 22px | 600 | 1.3 | Section headers |
| H3 | 18px | 600 | 1.3 | Card titles |
| Body | 14px | 400 | 1.5 | General text |
| Body Bold | 14px | 600 | 1.5 | Emphasis |
| Small | 12px | 500 | 1.4 | Badges, labels |
| Tiny | 11px | 500 | 1.3 | Timestamps |
| KPI Number | 32px | 700 | 1 | Dashboard metrics |
| KPI Label | 13px | 500 | 1.4 | Metric descriptions |

---

## 📦 Component Library

### 1. KPI Card (4 variants)
```
┌─────────────────────────────┐
│ ┌─────┐                    │  Size: 280×120px
│ │ 🔵  │  Total Leads       │  Border Radius: 16px
│ │Icon │  75                │  Shadow: 0 4px 24px rgba(0,0,0,0.06)
│ └─────┘  ↑ 12% from last  │  
│          ▓▓▓▓▓▓▓▓▓░░ 67%  │  Gradient backgrounds:
└─────────────────────────────┘  - Leads: #667EEA → #764BA2
                                  - Revenue: #F093FB → #F5576C
                                  - Converted: #4FACFE → #00F2FE
                                  - Score: #43E97B → #38F9D7
```

### 2. Stage Badge (7 variants)
| Stage | Background | Text Color | Dot Color |
|-------|-----------|------------|-----------|
| New Lead | `#EEF0FF` | `#5B6CFF` | `#5B6CFF` |
| Contacted | `#FFF3E6` | `#FF7A00` | `#FF7A00` |
| Interested | `#FFFBEB` | `#F59E0B` | `#F59E0B` |
| Test Drive | `#EFF6FF` | `#3B82F6` | `#3B82F6` |
| Negotiation | `#F5F3FF` | `#8B5CF6` | `#8B5CF6` |
| Converted | `#ECFDF5` | `#10B981` | `#10B981` |
| Lost | `#FEF2F2` | `#EF4444` | `#EF4444` |

**Badge specs:** Padding 6px 14px, Border Radius 20px, Font 12px/600

### 3. Temperature Indicator
| Temp | Color | Icon |
|------|-------|------|
| 🔴 Hot | `#EF4444` | Filled circle + "Hot" label |
| 🟡 Warm | `#F59E0B` | Filled circle + "Warm" label |
| 🔵 Cold | `#3B82F6` | Filled circle + "Cold" label |

### 4. Score Pill
| Range | Background | Text |
|-------|-----------|------|
| 75–100 (Hot) | `#FEF2F2` | `#EF4444` |
| 40–74 (Warm) | `#FFFBEB` | `#F59E0B` |
| 0–39 (Cold) | `#EFF6FF` | `#3B82F6` |

**Specs:** Min-width 40px, Padding 4px 10px, Border Radius 12px, Font 13px/700

### 5. Button Styles
| Variant | Background | Text | Border | Hover |
|---------|-----------|------|--------|-------|
| Primary | `#5B6CFF` | White | None | `#4A5BEE` |
| Secondary | White | `#5B6CFF` | `#E2E8F0` | `#EEF0FF` bg |
| Danger | `#EF4444` | White | None | `#DC2626` |
| Ghost | Transparent | `#64748B` | None | `#F8FAFC` bg |

**Specs:** Padding 10px 20px, Border Radius 10px, Font 14px/600, Height 40px

### 6. Data Table Row
```
┌────┬──────────────┬──────────┬─────────┬──────────┬─────────┬──────────┬─────────┐
│ #  │ Name         │ Car      │ Score   │ Temp     │ Source  │ Stage    │ Actions │
│    │ email/phone  │ ₹ budget │ [pill]  │ [dot]    │ badge   │ [select] │ 👁️ ✏️    │
├────┼──────────────┼──────────┼─────────┼──────────┼─────────┼──────────┼─────────┤
│ 1  │ Neha Shah    │ Verna    │  56     │ 🟡 Warm  │Campaign │Contacted │ 👁️ ✏️    │
│    │ +91 996...   │ ₹20-23L  │         │          │         │  [▼]     │         │
└────┴──────────────┴──────────┴─────────┴──────────┴─────────┴──────────┴─────────┘

Row height: 64px, Border-bottom: 1px #F1F5F9
Hover: background #F8FAFC
```

### 7. Kanban Card
```
┌──────────────────────────┐
│ 56  🟡 Warm              │  Width: Fill container (~220px)
│ Neha Shah                │  Padding: 16px
│ 🚗 Hyundai Verna         │  Border Radius: 10px
│ 💰 ₹20L – ₹23L          │  Border: 1px #E2E8F0
│ 📡 Campaign              │  Shadow: 0 1px 3px rgba(0,0,0,0.04)
│ 👤 Priya Sharma          │  Hover shadow: 0 4px 12px rgba(0,0,0,0.08)
└──────────────────────────┘  Dragging: shadow + slight rotate
```

### 8. Kanban Column
```
┌────────────────────────────┐
│  ● New Lead          (9)   │  Header: 14px/600, colored dot
│  ─────────────────────────  │  Column BG: #F8FAFC
│  ┌────────────────────┐    │  Gap between cards: 10px
│  │    Lead Card 1     │    │  Border Radius: 12px
│  └────────────────────┘    │  Min-height: 200px
│  ┌────────────────────┐    │  Padding: 12px
│  │    Lead Card 2     │    │
│  └────────────────────┘    │
│         ...                │
└────────────────────────────┘
```

### 9. Score Ring (Detail Page)
- Circular progress ring, 80px diameter
- Track: `#F1F5F9`
- Fill: Score color (Hot/Warm/Cold)
- Center: Score number (24px/700)
- Below: Temperature label

### 10. Activity Timeline
```
│  🟣 ── Call · 2 Mar 2026
│       "Customer picked up, wants callback"
│       by Priya Sharma
│
│  🟢 ── Email · 28 Feb 2026
│       "Sent Verna brochure"
│       by Priya Sharma
```
- Vertical line: 2px, `#E2E8F0`
- Dot: 10px circle, colored by activity type
- Activity types: Call (violet), Email (green), Note (blue), Follow-up (orange), WhatsApp (emerald)

---

## 📄 Page Designs

### Page 1: Dashboard
**Frame:** 1440×900 (desktop)

Layout:
```
┌──────────────────────────────────────────┐
│  KPI Card 1 │ KPI Card 2 │ KPI Card 3 │ KPI Card 4 │  (4 columns)
├──────────────────────────┬───────────────┤
│  Sales Funnel (bar)      │  Source Pie   │  (2 columns, 60/40)
├──────────────────────────┴───────────────┤
│  Lead Trends (area chart, full width)     │
├──────────────────────────┬───────────────┤
│  Temperature Breakdown   │  Team Perf    │  (2 columns, 50/50)
├──────────────────────────┴───────────────┤
│  Recent Leads Table (full width)          │
└──────────────────────────────────────────┘
```

### Page 2: All Leads
```
┌──────────────────────────────────────────┐
│  "All Leads" title    │  🔍 Search bar   │
├──────────────────────────────────────────┤
│  Filter: Stage ▼ │ Source ▼ │ Temp ▼ │ Priority ▼ │ Assigned ▼ │
├──────────────────────────────────────────┤
│  Data Table (full width, alternating)     │
│  Name | Car | Score | Temp | Source | Stage | Actions │
│  ...75 rows...                            │
└──────────────────────────────────────────┘
```

### Page 3: Lead Detail
```
┌──────────────────────────────────────────┐
│ ← Back │ Neha Shah │ Delete              │
├──────────────────────────┬───────────────┤
│  Status Bar              │               │
│  [Stage ▼] High Priority │               │
├──────────────────────────┤  Right Panel  │
│  Customer Info Grid      │  Quick Actions│
│  Name, Phone, Email,     │  AI Suggest   │
│  City, Car, Budget,      │  Score Ring   │
│  Fuel, Transmission      │  Summary      │
├──────────────────────────┤               │
│  Call Tracking            │               │
├──────────────────────────┤               │
│  Notes                    │               │
├──────────────────────────┤               │
│  Activity Timeline        │               │
│  + Log Activity button    │               │
└──────────────────────────┴───────────────┘
```

### Page 4: Kanban Pipeline
```
┌──────────────────────────────────────────────────────────────┐
│  "Pipeline"  │  Total: 75 leads                              │
├──────────┬──────────┬──────────┬──────────┬────────┬────────┤
│ New Lead │Contacted │Interested│Test Drive│Negot.  │Converted│ Lost │
│   (9)    │  (11)    │  (15)    │   (6)    │  (5)   │  (18)  │ (11) │
│ ┌──────┐ │ ┌──────┐ │ ┌──────┐ │          │        │        │      │
│ │Card 1│ │ │Card 1│ │ │Card 1│ │   ...    │  ...   │  ...   │ ...  │
│ └──────┘ │ └──────┘ │ └──────┘ │          │        │        │      │
│ ┌──────┐ │ ┌──────┐ │ ┌──────┐ │          │        │        │      │
│ │Card 2│ │ │Card 2│ │ │Card 2│ │          │        │        │      │
│ └──────┘ │ └──────┘ │ └──────┘ │          │        │        │      │
│   ...    │   ...    │   ...    │          │        │        │      │
└──────────┴──────────┴──────────┴──────────┴────────┴────────┴──────┘
```

### Page 5: New Lead Form
```
┌──────────────────────────────────────────┐
│  "New Lead"  │  [Cancel] [Save Lead]     │
├──────────────────────────┬───────────────┤
│  Personal Information    │ Classification│
│  First Name │ Last Name  │  Source ▼     │
│  Phone      │ Email      │  Stage ▼     │
│  City                    │  Priority ▼  │
│──────────────────────────│  Assigned ▼  │
│  Car Interest            │  Follow-up   │
│  Car Model  │ Budget Min │  Date │ Time │
│  Fuel ▼     │ Budget Max │               │
│  Trans ▼    │ Test Drive │               │
│──────────────────────────│               │
│  Notes                   │               │
│  [textarea]              │               │
└──────────────────────────┴───────────────┘
```

---

## 🖼️ How to Create in Figma

### Step 1: Setup
1. Create new Figma file → "LeadFlow AI Design"
2. Add **Inter** font from Google Fonts
3. Create Color Styles for all colors above
4. Create Text Styles for all typography above

### Step 2: Design Tokens (in Figma)
1. **Local Variables** or **Design Tokens plugin**:
   - Create color tokens matching the palette
   - Create spacing tokens: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64
   - Create radius tokens: 8, 10, 12, 16, 20, 9999 (pill)

### Step 3: Components
1. Build each component from the specs above as Figma components
2. Use Auto Layout for everything
3. Create variants for each state (default, hover, active, disabled)

### Step 4: Pages
1. Create frames: 1440×900 for each page
2. Assemble using component instances
3. Add prototype connections for navigation

### Step 5: Share
1. Click "Share" → Enable "Anyone with link"
2. Present with Figma's Presentation mode
3. Export frames as PNG for stakeholder decks

---

## 🎨 Figma Community Templates (Alternative)

Instead of building from scratch, you can use these Figma community files as starting points:
- **Dashboard UI Kit** — Search "SaaS Dashboard" in Figma Community
- **CRM Design Kit** — Search "CRM Dashboard" in Figma Community
- **Kanban Board Kit** — Search "Kanban Board UI" in Figma Community

Customize colors to match our design system (Primary: #5B6CFF, Accent: #FF7A00).

---

*Generated from LeadFlow AI codebase — matches the live React implementation exactly.*
