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

## Stripe Payments
- [x] Enable Stripe feature scaffold
- [x] Add Stripe API keys (publishable + secret + webhook secret)
- [x] Extend DB schema: orders and subscriptions tables
- [x] tRPC router: create checkout session, manage subscriptions
- [x] Stripe webhook handler for payment events
- [x] Pricing page with product/plan cards
- [x] Checkout flow with Stripe redirect (hosted checkout)
- [x] Order/subscription confirmation page (PaymentSuccess)
- [x] Write payment-related unit tests (15 tests passing)

## Bug Fixes
- [x] Fix TRPCClientError "Failed to fetch" on homepage for admin user

## Team Photos
- [x] Upload Darius Smith photo to S3 and update imageUrl in database
- [x] Upload Styls Nelson photo to S3 and update imageUrl in database
- [x] Upload Shawn Davis photo to S3 and update imageUrl in database
- [x] Upload Antwoine Adams photo to S3 and update imageUrl in database
- [x] Upload Rafael Searcy photo to S3 and update imageUrl in database

## Brand Copy & Content Update
- [x] Update Hero section with new Moped holding company mission copy
- [x] Update About section with Transitional Community Connection narrative
- [x] Add MOPED.app product section (lightweight + X-Pro vehicle lines)
- [x] Update database seed: portfolio, news, and about content to match new brand

## Background Images — TCC Trail Walk Theme
- [x] Generate Hero background: Selma-to-Montgomery trail walk, dawn light, community marching
- [x] Generate About background: trail path through Alabama countryside, golden hour
- [x] Generate MOPED.app background: open road trail, community on the move
- [x] Generate Contact/Footer background: Montgomery arrival, community gathering
- [x] Upload all images to S3 CDN and apply as section backgrounds

## TCC Dedicated Page & Distance Tracker
- [x] Extend DB schema: tcc_applications table (name, email, phone, address, income, household, message, status)
- [x] Extend DB schema: distance_tracker table (id, miles_traveled, updated_at, updated_by)
- [x] tRPC router: submit TCC application, list applications (admin), update status
- [x] tRPC router: get distance tracker, increment miles (admin), reset
- [x] /tcc page: Rental Pipeline Services narrative section
- [x] /tcc page: Eligibility criteria section
- [x] /tcc page: Community application form (wired to DB)
- [x] /tcc page: Selma-to-Montgomery 54-mile interactive distance tracker widget
- [x] Add /tcc route to App.tsx
- [x] Add TCC nav link to Navbar
- [x] Admin controls for distance tracker (increment/reset, admin-only)
- [x] Write vitest tests for TCC routers (11 tests passing)
