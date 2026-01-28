# SnowAngel - Accessibility-First Snow Removal Marketplace

## Overview
SnowAngel connects "Requesters" (elderly, disabled, or people trapped by snow) with "Helpers" (neighbors/students) who can shovel for cash. The unique selling point is Accessibility Priority.

## Key Features
- **User Roles**: Two distinct user types - Requesters and Helpers
- **Job Posting**: Requesters can select services, set priority, and set reward price
- **Job Discovery**: Helpers can view, sort, and filter available jobs
- **Vibe Check Filter**: "Chill" (low urgency) vs "Hustle" (high priority/high pay)
- **Workflow**: Claim a job → View details/Address → Mark as Complete

## Visual Design
- **UI Style**: Glassmorphism with frosted glass effects
- **Primary Color**: Icy Blue (#5D9CB3)
- **Secondary Color**: Priority Orange (#E68A5C)
- **Mascot**: Yeti character with sunglasses
- **Animations**: Snowfall background particles using Framer Motion

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express
- **Database**: In-memory storage (MemStorage)
- **State Management**: TanStack Query (React Query)

## Project Structure
```
client/
  src/
    components/
      yeti-mascot.tsx      - SVG Yeti mascot component
      snowfall-background.tsx - Animated snowfall
      role-selector.tsx    - GET HELP / I CAN SHOVEL toggle
      vibe-check.tsx       - Chill / Hustle filter
      job-card.tsx         - Job listing card
      job-form.tsx         - Job posting form
      job-details-modal.tsx - Full job details modal
      sort-tabs.tsx        - Nearest/Highest Paid/Urgency tabs
    pages/
      home.tsx             - Main application page
server/
  routes.ts              - API endpoints
  storage.ts             - In-memory data storage
shared/
  schema.ts              - Data models and types
```

## API Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/jobs` - List all jobs
- `POST /api/jobs` - Create new job
- `PATCH /api/jobs/:id/claim` - Claim a job
- `PATCH /api/jobs/:id/complete` - Mark job complete

## Running the Application
The application starts with `npm run dev` which runs both the Express backend and Vite frontend on port 5000.

## Services Available
- Driveway
- Sidewalk
- Walkway
- Stairs
- Generator Access

## Urgency Tiers
- **Tier 1 (Priority)**: Accessibility priority jobs - shown in orange with pulse animation
- **Tier 2 (Standard)**: Regular jobs - shown in blue
