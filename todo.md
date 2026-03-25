# Moped — Project TODO

## Database & Backend
- [x] Extend Drizzle schema: portfolio_companies, team_members, news_articles, notifications, media_files tables
- [x] Create tRPC routers for portfolio, team, news, notifications, and file storage
- [x] Seed database with initial content (portfolio companies, team members, news articles)
- [x] Wire file storage (S3) upload/download endpoints via tRPC

## Frontend Sections
- [x] Navbar component
- [x] Hero section
- [x] About section
- [x] Portfolio section (static data)
- [x] Team section (static data)
- [x] News section (wired to DB)
- [x] Contact section (wired to DB + notifications)
- [x] Footer component

## File Storage
- [x] File upload tRPC mutation (server-side S3 via storagePut)
- [x] File listing/retrieval tRPC query
- [x] Media manager UI component (upload, list, delete)

## Custom Notifications
- [x] Notifications DB table (title, content, type, read status, createdAt)
- [x] tRPC router: create, list, mark-as-read notifications
- [x] Notification bell UI in Navbar with unread badge
- [x] Notification dropdown/panel component
- [x] Contact form triggers owner notification via notifyOwner

## Data Persistence
- [x] Portfolio companies wired to DB (CRUD via tRPC)
- [x] Team members wired to DB (CRUD via tRPC)
- [x] News articles wired to DB (CRUD via tRPC)

## Polish & Delivery
- [x] Run pnpm db:push to apply schema migrations
- [x] Seed script execution
- [x] Final UI polish and responsive checks
- [x] Checkpoint and delivery
