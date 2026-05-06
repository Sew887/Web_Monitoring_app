# UptimeGuard - Frontend Architecture

## Overview
Production-ready SaaS monitoring dashboard prototype built with React, TypeScript, and Tailwind CSS.

## Tech Stack
- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS v4 + Custom Design System
- **Routing**: React Router v7 (Data Router pattern)
- **Charts**: Recharts
- **UI Components**: Custom ShadCN-inspired primitives
- **Notifications**: Sonner (toast notifications)
- **Icons**: Lucide React

## Project Structure

```
src/app/
├── components/
│   ├── layouts/
│   │   ├── DashboardLayout.tsx    # Main app shell with sidebar
│   │   └── Sidebar.tsx             # Navigation sidebar
│   ├── ui/
│   │   ├── Button.tsx              # Button component (variants: default, outline, ghost, destructive)
│   │   ├── Card.tsx                # Card components with header, content sections
│   │   ├── Badge.tsx               # Status badges (variants: success, warning, destructive)
│   │   ├── Input.tsx               # Form input component
│   │   └── Skeleton.tsx            # Loading skeleton states
│   ├── LoadingWrapper.tsx          # Simulated loading states
│   └── StatusIndicator.tsx         # Animated status indicators with pulse effect
├── pages/
│   ├── OverviewPage.tsx            # Dashboard overview with stats and charts
│   ├── MonitorsPage.tsx            # Monitors list with search and grid view
│   ├── MonitorDetailsPage.tsx      # Detailed monitor view with graphs
│   └── NotFoundPage.tsx            # 404 error page
├── hooks/
│   └── useRealtimeUpdates.ts       # Simulated WebSocket-like updates
├── lib/
│   ├── mockData.ts                 # Mock monitoring data and helpers
│   └── utils.ts                    # Utility functions (cn, formatters)
├── routes.tsx                      # React Router configuration
└── App.tsx                         # Root component with RouterProvider

## Key Features

### 1. Dashboard Overview
- Real-time statistics cards (total monitors, uptime %, response time, incidents)
- 7-day uptime trend chart (Recharts LineChart)
- Monitor status overview
- Recent incidents timeline

### 2. Monitors Management
- Grid view of all monitors with status indicators
- Search/filter functionality
- Hover overlay with quick actions
- Empty states for no results

### 3. Monitor Details
- Comprehensive uptime statistics (24h, 7d, 30d)
- 24-hour response time area chart
- Incident history timeline
- Recent checks log with HTTP status codes
- Edit/Delete actions (placeholder)

### 4. Realtime Updates (Simulated)
- Toast notifications for status changes
- Periodic check updates
- Warning alerts for degraded performance

### 5. UI/UX Excellence
- Dark mode by default
- Loading skeletons for perceived performance
- Empty states with helpful CTAs
- Animated status indicators (pulse effect)
- Consistent spacing and typography
- Soft shadows and rounded corners (2xl)
- Premium color palette

## Design System

### Colors
- Uses CSS custom properties from theme.css
- Sidebar colors: `--sidebar`, `--sidebar-foreground`, etc.
- Status colors: emerald (up), amber (degraded), red (down)
- Chart colors: `--chart-1` through `--chart-5`

### Typography
- Defined in theme.css base layer
- Headings: h1-h4 with medium font weight
- Body: normal font weight
- Font size: 16px base

### Components
All components follow ShadCN design principles:
- Composition over configuration
- Accessible by default (Radix UI primitives available)
- Customizable via className prop
- Consistent variant patterns

## Mock Data Structure

### Monitor
```typescript
{
  id: string;
  name: string;
  url: string;
  status: "up" | "down" | "degraded";
  uptime24h: number;
  uptime7d: number;
  uptime30d: number;
  lastChecked: Date;
  responseTime: number;
  interval: number;
}
```

### CheckLog
```typescript
{
  id: string;
  monitorId: string;
  timestamp: Date;
  statusCode: number;
  responseTime: number;
  status: "success" | "failure";
}
```

### Incident
```typescript
{
  id: string;
  monitorId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  status: "ongoing" | "resolved";
  reason: string;
}
```

## Backend Integration Points (for future implementation)

### API Endpoints (Suggested)
```
GET    /api/monitors              # List all monitors
POST   /api/monitors              # Create monitor
GET    /api/monitors/:id          # Get monitor details
PUT    /api/monitors/:id          # Update monitor
DELETE /api/monitors/:id          # Delete monitor
GET    /api/monitors/:id/checks   # Get check history
GET    /api/monitors/:id/incidents # Get incident history
GET    /api/stats                 # Get dashboard stats
```

### WebSocket Events (Suggested)
```
monitor:check      # New check completed
monitor:up         # Monitor came online
monitor:down       # Monitor went down
monitor:degraded   # Monitor performance degraded
incident:created   # New incident
incident:resolved  # Incident resolved
```

### Worker System (Suggested)
```
BullMQ Queue: monitoring-queue
Job Types:
  - check-monitor: Execute HTTP check
  - send-alert: Dispatch notifications
  - calculate-uptime: Update statistics
```

## Environment Variables (for full stack)
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=...
SMTP_HOST=...
SMTP_USER=...
SMTP_PASS=...
DISCORD_WEBHOOK_URL=...
TWILIO_ACCOUNT_SID=... (optional)
TWILIO_AUTH_TOKEN=... (optional)
```

## Deployment Considerations

### Frontend
- Build: `pnpm build`
- Deploy to: Vercel, Netlify, Cloudflare Pages
- Environment: Node.js 18+

### Backend (when implemented)
- API Server: Docker container (Express/Fastify)
- Worker Service: Separate Docker container
- Database: PostgreSQL with connection pooling
- Redis: For BullMQ queues
- Scaling: Horizontal scaling for workers

## Performance Optimizations

1. **Code Splitting**: Routes are lazy-loaded via React Router
2. **Chart Performance**: Recharts with optimized data points
3. **Mock Data**: Pre-generated check logs for instant rendering
4. **Skeleton Loading**: Perceived performance improvement
5. **Debounced Search**: Search input could use debouncing for live API calls

## Accessibility
- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigation support
- Color contrast meets WCAG AA standards
- Focus indicators on all interactive elements

## Next Steps for Production

### Frontend
- [ ] Add authentication (JWT-based)
- [ ] Implement form validation for monitor creation
- [ ] Add settings page for user preferences
- [ ] Implement dark/light mode toggle
- [ ] Add export functionality (CSV, PDF reports)
- [ ] Implement pagination for large datasets
- [ ] Add date range pickers for custom time windows

### Backend
- [ ] Implement REST API with Express/Fastify
- [ ] Set up PostgreSQL + Prisma ORM
- [ ] Create BullMQ worker service
- [ ] Implement retry logic with exponential backoff
- [ ] Add rate limiting and security headers
- [ ] Set up monitoring and logging (Sentry, DataDog)
- [ ] Implement alert integrations (Email, Discord, SMS)

### DevOps
- [ ] Docker Compose for local development
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Infrastructure as Code (Terraform)
- [ ] Monitoring and alerting setup
- [ ] Backup and disaster recovery
- [ ] Load testing and performance benchmarking

## License
Proprietary - UptimeGuard SaaS Platform
