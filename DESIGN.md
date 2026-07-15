# Design System: ResearchOS

## 1. Design Goal

ResearchOS should feel like a calm, premium command center for research execution.

The user should open the app in the morning and immediately know:

- what matters today
- what is overdue
- what is slipping
- what progress has been made
- what to read or work on next

## 2. Visual Inspiration

Inspired by:

- Linear
- Raycast
- Vercel dashboard
- Notion
- Cron calendar
- Apple Human Interface Guidelines (clarity, deference, depth: translucent
  materials, restrained motion, type-led hierarchy)
- Jira / GitHub Projects boards (status columns, card menus, view switching)

The app should look modern and polished enough to showcase on GitHub.

## 3. Style

Default style:

- dark mode first
- clean typography
- soft gradients
- glass-like cards
- subtle borders
- rounded corners
- muted colors
- clear hierarchy
- subtle animations

Avoid:

- clutter
- excessive bright colors
- heavy animations
- childish gamification
- dense tables on the dashboard

## 4. Color Direction

Suggested palette:

```text
Background: deep navy / near black
Surface: dark slate
Surface elevated: slightly lighter slate
Primary: indigo / violet
Success: emerald
Warning: amber
Danger: rose
Text primary: near white
Text secondary: slate gray
Border: slate gray with low opacity
```

## 5. Typography

Use clean sans-serif typography.

Prioritize:

- readability
- hierarchy
- spacing
- calm visual rhythm

## 6. Layout

Use a sidebar layout on desktop.

Main pages:

- Dashboard
- Goals
- Projects
- Tasks
- Resources
- Sprints
- Analytics (placeholder in the MVP; full page deferred to Phase 7)
- Settings (placeholder in the MVP; real settings deferred)

Dashboard should use responsive cards.

On mobile, sidebar should collapse.

Tasks and Resources lists must support an "Unassigned" grouping for items with no linked project.

The sidebar groups navigation by workflow — Plan (Goals, Projects, Sprints),
Execute (Tasks, Resources, Reminders), Review (Analytics) — with Settings and
sign-out pinned to the footer.

Tasks support two switchable views (preference persisted per browser):

- **List** — grouped by project, as above.
- **Board** — a kanban board with one column per task status. Cards drag
  between columns (pointer or keyboard) to change status; every card also has
  an actions menu (edit / move to / delete) so drag-and-drop is never the only
  path. Each column has a count and a quick-add that pre-fills the status.

## 7. Dashboard Components

The dashboard should include:

1. Greeting header
2. Today’s top tasks
3. Overdue tasks
4. Weekly sprint progress
5. Progress by area
6. Active projects
7. Upcoming deadlines
8. Reading queue
9. Reminder center

(The daily check-in card is deferred — not part of the MVP dashboard.)

## 8. Component Style

Cards:

- rounded corners
- subtle border
- soft background
- good padding
- clear title
- small status badge where needed

Buttons:

- primary button for main action
- secondary button for less important action
- destructive button only when needed

Badges:

- use for status, priority, and area

Progress:

- use progress bars for project/task progress
- use circular progress sparingly for dashboard summary

## 9. Motion

Use subtle animation only:

- page fade-in
- card hover
- progress bar transition
- modal open/close

Do not overuse motion.

## 10. Accessibility

Requirements:

- sufficient color contrast
- keyboard navigable
- visible focus states
- semantic buttons and links
- labels for inputs
- avoid icon-only buttons without labels

## 11. Empty States

Every page should have a helpful empty state.

Example:

```text
No tasks yet.
Create your first task to start building momentum.
```

## 12. Tone

The app should sound encouraging but not cheesy.

Good:

```text
You have 3 priority tasks today.
Your CUA project is slightly behind schedule.
```

Avoid:

```text
You are crushing it, superstar!
```
