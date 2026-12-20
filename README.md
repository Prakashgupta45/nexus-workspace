# NEXUS Workspace

A polished, responsive multi-app SaaS operations workspace built with **React + Vite**, **React Router**, **Lucide React**, and **vanilla CSS design tokens** for the Frontend Developer Intern assignment.

Designed to feel like a real enterprise command center inspired by **Linear** and **Stripe**, NEXUS Workspace unifies five internal business applications—**Projects**, **Clients**, **Finance**, **Hiring**, and **Sales**—with role-based access control, a light/dark theme system, a dedicated pre-call briefing view, and a living Design System.

---

## Key Features

### 1. Role-Based Navigation (RBAC)
- **Admin Role** (default): Full access to all five applications (**Projects**, **Clients**, **Finance**, **Hiring**, **Sales**) plus **Home**, **Before Client Call**, and **Design System**.
- **Editor Role**: Restricted access to **Projects** and **Clients** only.
  - Restricted navigation items (**Finance**, **Hiring**, **Sales**) are **completely hidden** from the sidebar when Editor is active.
  - Route-level protection (`AccessGuard`) blocks direct URL visits to `/finance`, `/hiring`, or `/sales` with a clear access-restricted screen.
  - Home dashboard KPIs, tasks, activity feed, notifications, and global `Ctrl+K` search all respect the active role so restricted data never leaks.
- Working **Role Switcher** available in both the sidebar footer and the topbar.

### 2. Required Screen 1 — Home (`/`)
Answers *"what needs attention today?"* across the workspace:
- Dynamic greeting header and current date.
- Urgent **Call in 10 minutes** banner linking directly to the Meridian Health call brief.
- Summary KPI cards (Active Projects, Pending Client Approvals, Outstanding Invoices, Open Hiring Positions — adapting cleanly in Editor view).
- Interactive **Today's Priority Tasks** with checkboxes, filter tabs (`All` / `Open` / `Done`), and an **Add Task** modal.
- **Overdue & Blocked Projects** with blocker reasons and progress bars.
- **Client Responses Pending** with working one-click **Nudge** actions.
- **Finance Alerts**, **Hiring Updates**, **Sales Pipeline Summary** (visual stage breakdown bar), and **Recent Activity** feed.

### 3. Required Screen 2 — Before Client Call (`/call-prep`)
Built for the high-stakes scenario: *a client call starts in 10 minutes.*
- **Above-the-fold priority**: On a standard laptop viewport (1280×720 / 1366×768 / 1440×900), without scrolling, the user sees:
  1. Client name, company, title, contact details, timezone, account owner, and a **live ticking countdown timer** (`Call in 09:58`) with Pause/Resume/Reset controls and one-click Copy Link.
  2. **Last Client Message** prominently spotlighted with channel, timestamp, urgency tag, tone, numbered key asks, and a suggested opener.
  3. **WAITING ON CLIENT** vs **WAITING ON US** side-by-side status cards with interactive resolution checkboxes.
- **Below the fold**: Recent conversation history, active projects & blockers, pending client approvals, invoices & outstanding balance (Admin), relevant hiring requirements (Admin), sales opportunities (Admin), and an interactive **Meeting Agenda & Next Steps** builder where users can check off topics or add new agenda items.
- Includes a client switcher to preview briefs for **Meridian Health Systems**, **Northstar Logistics**, and **Brightpath FinTech**.

### 4. Required Screen 3 — Design System (`/design-system`)
Living documentation powered by the exact same CSS variables and React components used across every screen:
- **Foundations**: Brand palette (Indigo), Semantic palette, Neutral palette (live light/dark preview — click any swatch to copy its CSS variable), Typography scale (`Inter` + `JetBrains Mono`), Spacing scale (`4px` grid), Border radius, and Elevation shadows.
- **8 Reusable Components** (`src/components/ui/`):
  1. **Button** (variants, sizes, icons, loading, disabled)
  2. **Input** (text, search icon, error validation, disabled, select, textarea)
  3. **Table Row** (selectable rows, avatars, status tags, tabular numbers)
  4. **Status Tag** (soft & solid semantic variants with dot/icon)
  5. **Card** (default, highlighted/accent, KPI card, header/body/footer)
  6. **Tabs** (underline & pill variants with counts)
  7. **Empty State** (with live toggle to skeleton **Loading** state)
  8. **Alert** (info, success, warning, danger, dismissible with restore control)

### 5. All Five Application Modules
- **Projects (`/projects`)**: Search, status tabs, table/grid view toggle, detail slide-over drawer with milestones & live status updates, and **New Project** modal.
- **Clients (`/clients`)**: Health tabs, search, client cards with direct **Call Brief** links, and account detail drawer.
- **Finance (`/finance`)** *(Admin only)*: Collected/Overdue/Pending/Draft KPIs, 6-month cashflow bar chart, invoice filters, **Mark Paid** & **Remind** actions, and **New Invoice** modal.
- **Hiring (`/hiring`)** *(Admin only)*: Open roles & candidate tabs, department filter, **Open Role** modal, and one-click candidate stage advancement.
- **Sales (`/sales`)** *(Admin only)*: Open pipeline & weighted forecast KPIs, interactive **Kanban Board** and **List** views, deal detail drawer with stage progression, and **New Deal** modal.

### 6. Global Polish
- **Light Theme** default with persistent **Dark Theme** toggle.
- **Collapsible Sidebar** (`248px` ↔ `68px`) persisted in `localStorage`.
- **Responsive Mobile Drawer** navigation for tablet and mobile viewports.
- **Global Quick Search (`Ctrl+K` / `Cmd+K`)** respecting active role permissions.
- **Notification Popover** with unread badge & mark-all-read behavior.
- **Toast Feedback** for user actions.

---

## Project Architecture

```text
nexus-workspace/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                  # Entry point & ordered CSS cascade
    ├── App.jsx                   # Routes & RBAC AccessGuard wiring
    ├── styles/
    │   ├── tokens.css            # Light & Dark CSS custom properties
    │   ├── global.css            # Reset, typography, helpers, animations
    │   ├── layout.css            # Sidebar, topbar, overlays, responsive shell
    │   ├── components.css        # Styles for all 8 reusable UI components
    │   └── pages.css             # Page-specific grids & flagship views
    ├── data/
    │   └── mockData.js           # Realistic interconnected SaaS mock dataset
    ├── utils/
    │   └── formatters.js         # Currency, countdown, date & status helpers
    ├── context/
    │   └── AppContext.jsx        # Theme, RBAC role, search, toasts & CRUD state
    ├── components/
    │   ├── ui/                   # Reusable Design System primitives
    │   │   ├── Button.jsx
    │   │   ├── Input.jsx         # Input, Select, Textarea
    │   │   ├── TableRow.jsx      # DataTable & TableRow
    │   │   ├── StatusTag.jsx
    │   │   ├── Card.jsx          # Card, Header, Body, Footer, KpiCard
    │   │   ├── Tabs.jsx
    │   │   ├── EmptyState.jsx    # EmptyState & SkeletonRows
    │   │   ├── Alert.jsx
    │   │   ├── Avatar.jsx
    │   │   ├── Modal.jsx
    │   │   ├── Drawer.jsx
    │   │   └── index.js
    │   └── layout/
    │       ├── AppLayout.jsx
    │       ├── Sidebar.jsx
    │       ├── Topbar.jsx
    │       ├── SearchModal.jsx
    │       ├── AccessGuard.jsx
    │       └── ToastContainer.jsx
    └── pages/
        ├── HomePage.jsx
        ├── CallPrepPage.jsx
        ├── DesignSystemPage.jsx
        ├── ProjectsPage.jsx
        ├── ClientsPage.jsx
        ├── FinancePage.jsx
        ├── HiringPage.jsx
        └── SalesPage.jsx
```

---

## Setup & Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build
npm run preview
```

---

## Key Design Decisions

1. **CSS Custom Properties Over Utility Frameworks**: Using semantic tokens in `tokens.css` keeps styling predictable, lightweight, zero-dependency, and guarantees seamless Light ↔ Dark theme parity across every component.
2. **Above-the-Fold Discipline on Call Prep**: Rather than burying the latest client message inside a long conversation log, the `/call-prep` layout compresses contact metadata into a single crisp header strip and places the **Last Client Message** card directly beneath it with key asks and a suggested opener, followed immediately by **WAITING ON CLIENT** vs **WAITING ON US**.
3. **True Role Isolation**: Switching from Admin to Editor does more than disable links—it removes restricted nav items, guards routes, swaps restricted Home KPIs, filters tasks/activity/notifications, and restricts global search results.
4. **Cross-Referenced Mock Data**: All five applications share consistent client IDs (`cli-meridian`, `cli-northstar`, `cli-brightpath`, etc.), so the same client seamlessly connects Projects, Approvals, Invoices, Hiring Pods, Sales Deals, and the Call Prep screen.
5. **Interactive State Without a Backend**: React Context stores live mutable copies of mock data so checking tasks, adding agenda items, creating projects/invoices/deals, advancing candidates, marking invoices paid, and moving sales stages all update UI totals and badges in real time.

---

## AI Tools Used

This project was developed with assistance from **Antigravity (Google DeepMind)** powered by **Gemini** to accelerate architecture scaffolding, design token authoring, reusable component implementation, realistic mock data generation, and visual/browser QA verification.
