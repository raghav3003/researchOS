# PRD: ResearchOS

## 1. Product Summary

ResearchOS is a web-based research productivity operating system for students, researchers, and builders.

It helps users convert ambitious long-term goals into projects, tasks, readings, weekly sprints, and daily action plans.

The app is designed to be checked every morning and used throughout the week to track progress.

## 2. Problem

Ambitious students and researchers often manage many parallel goals:

- research projects
- paper reading
- technical learning
- job preparation
- coding projects
- deadlines
- professor meetings
- weekly deliverables

Generic task managers do not connect these pieces well. They track tasks, but they do not show how tasks contribute to long-term research goals.

ResearchOS solves this by connecting:

Goals → Projects → Tasks → Resources → Weekly Sprints → Progress → Reminders

## 3. Target Users

Primary users:

- graduate students
- AI/ML researchers
- technical builders
- research interns
- job-seeking students
- self-directed learners

Initial example user:

A CMU master’s student working on:

- Computer Use Agents research
- VLM4VLA research
- learning agent systems
- learning reinforcement learning
- preparing for AI/ML jobs

## 4. Core User Questions

Every morning, the app should answer:

1. What should I work on today?
2. What is overdue?
3. Which projects are slipping?
4. What reading/resource should I tackle next?
5. Am I making progress on my weekly sprint?
6. What should I do to stay on track?

## 5. Core Features

### 5.1 Dashboard / Morning Command Center

The dashboard shows:

- greeting
- current date
- today’s top tasks
- overdue tasks
- current weekly sprint
- progress by area
- active projects
- upcoming deadlines
- reading queue
- reminder center

(Daily check-in is deferred — not part of the MVP dashboard. See §9.)

### 5.2 Goals

Users can create high-level goals.

Each goal includes:

- title
- description
- priority
- status
- deadline
- success metric
- linked projects
- progress (derived from linked projects)

### 5.3 Projects

Users can create projects linked to goals.

Each project includes:

- title
- description
- linked goal
- status
- priority
- deadline
- progress (derived from linked tasks)
- linked tasks
- linked resources
- notes
- optional GitHub URL
- optional report URL

### 5.4 Tasks

Users can create tasks linked to projects.

Each task includes:

- title
- description
- area
- status
- priority
- due date
- estimated minutes
- actual minutes
- progress (stored)
- notes

(Recurrence and per-task reminder time are deferred — not part of the MVP. See §9.)

### 5.5 Resources

Users can track papers, courses, lectures, documentation, books, and GitHub repos.

Each resource includes:

- title
- type
- URL
- area
- priority
- depth
- status
- estimated minutes
- linked project
- notes
- summary
- key takeaways
- date started
- date completed

### 5.6 Weekly Sprints

Users can plan weekly sprints.

Each sprint includes:

- title
- start date
- end date
- theme
- objective
- linked tasks
- completion percentage (derived)
- retrospective

(`week number` is omitted in V1.)

### 5.7 Reminder Center

The app shows:

- overdue tasks
- tasks due today
- upcoming deadlines
- slipping projects
- weekly review reminders

MVP reminders are in-app only.

### 5.8 Analytics

Analytics is **not** part of the MVP (deferred to Phase 7). The MVP dashboard may show lightweight summaries and progress bars, but the full analytics page and charts are deferred.

The full analytics page will eventually show:

- task completion over time
- progress by area
- reading progress
- overdue trend
- active project progress
- weekly sprint completion

## 6. MVP Scope

The MVP should include:

- static dashboard with mock data
- task tracking
- resource tracking
- project tracking
- goal tracking
- basic progress calculation
- overdue detection
- slipping project detection
- in-app reminders

The MVP should not include:

- AI features
- the full analytics page and charts (deferred to Phase 7)
- daily check-ins
- recurring tasks
- custom user-defined areas
- email reminders
- Telegram reminders
- calendar integration
- mobile app
- public sharing
- payments

## 7. Success Criteria

The MVP is successful if a user can:

1. Create goals.
2. Create projects under goals.
3. Create tasks under projects.
4. Create reading resources.
5. View today’s work on the dashboard.
6. See overdue tasks.
7. See project progress.
8. See which projects are slipping.
9. Plan a weekly sprint.
10. Use the app every morning to decide what to work on.

## 8. Design Goal

The app should feel:

- calm
- premium
- focused
- motivating
- uncluttered
- research-oriented

It should not feel like a generic to-do list.

## 9. Future AI Features

Deferred (post-MVP), in addition to AI features:

- analytics page and charts (Phase 7)
- daily check-ins
- recurring tasks
- custom user-defined areas
- per-task scheduled reminders (`reminder_time`, `reminder_channel`, `reminder_enabled`)
- email / Telegram reminders and reminder persistence

AI features:

- AI-generated weekly plans
- AI task breakdown
- AI reading plan generation
- AI retrospective summary
- AI project risk detection
- resource-to-task conversion
- public roadmap export
