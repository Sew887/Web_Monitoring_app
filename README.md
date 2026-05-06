# UptimeGuard - Premium Website Monitoring Platform

A production-ready SaaS monitoring dashboard prototype that demonstrates enterprise-level UI/UX and architecture patterns.

![Tech Stack](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-4-blue)

## Overview

UptimeGuard is a high-fidelity frontend prototype for a website monitoring platform, designed with the same attention to detail as products like Stripe, Linear, and Vercel. This prototype demonstrates the complete user experience with realistic mock data and simulated realtime updates.

## Features

### Core Functionality
- **Dashboard Overview** - Real-time stats, uptime trends, and incident tracking
- **Monitor Management** - Add, view, and manage monitored endpoints
- **Detailed Analytics** - 24-hour response time graphs and uptime percentages
- **Incident History** - Complete timeline of downtime events
- **Realtime Updates** - Simulated WebSocket-like notifications
- **Search & Filter** - Find monitors quickly

### UX Excellence
- Clean, modern dark mode interface
- Loading skeletons for perceived performance
- Toast notifications for status updates
- Empty states with helpful guidance
- Animated status indicators
- Responsive design
- Accessible components

## Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **React Router v7** - Navigation
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Sonner** - Toast notifications

### Design System
- Custom ShadCN-inspired components
- Radix UI primitives (available)
- Consistent design tokens
- Dark mode optimized

## Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (or npm/yarn)

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

### Development
The app runs on `http://localhost:5173` (Vite default)

## Project Structure

```
src/app/
├── components/       # Reusable UI components
│   ├── layouts/     # Layout components (Sidebar, DashboardLayout)
│   └── ui/          # Primitive components (Button, Card, Badge, etc.)
├── pages/           # Route pages (Overview, Monitors, MonitorDetails)
├── hooks/           # Custom React hooks
├── lib/             # Utilities and mock data
└── routes.tsx       # React Router configuration
```

## Pages

### 1. Overview (`/`)
Dashboard with:
- Total monitors count
- Average uptime percentage (24h)
- Average response time
- Active incidents count
- 7-day uptime trend chart
- Monitor status overview
- Recent incidents timeline

### 2. Monitors (`/monitors`)
Grid view of all monitors featuring:
- Search functionality
- Status indicators (Up, Degraded, Down)
- Uptime percentages
- Response times
- Last checked timestamps
- Hover overlay with quick actions

### 3. Monitor Details (`/monitors/:id`)
Detailed view showing:
- Status badge
- Uptime stats (24h, 7d, 30d)
- 24-hour response time area chart
- Incident history with duration
- Recent checks log with HTTP codes
- Edit and delete actions

## Mock Data

The application uses realistic mock data that simulates:
- 5 monitored endpoints
- 288 check logs per monitor (24 hours at 5-min intervals)
- Historical incidents (resolved and ongoing)
- Response times between 89-1234ms
- 2% failure rate for realistic uptime %

## Realtime Updates

Simulated WebSocket-like updates that show:
- Check completion notifications
- Response time updates
- Degradation warnings
- Status change alerts

Updates appear as toast notifications every 30-60 seconds.

## Design System

### Colors
```css
--background: oklch(0.145 0 0)     /* Dark background */
--foreground: oklch(0.985 0 0)     /* Light text */
--primary: oklch(0.985 0 0)        /* Primary accent */
--border: oklch(0.269 0 0)         /* Subtle borders */
```

### Status Colors
- **Up**: Emerald 500 (`#10b981`)
- **Degraded**: Amber 500 (`#f59e0b`)
- **Down**: Red 500 (`#ef4444`)

### Components
All components follow consistent patterns:
- Variants for different states/styles
- Size options (sm, md, lg)
- Accessible by default
- Customizable via className

## API Integration (Future)

### Suggested Endpoints
```typescript
// Monitors
GET    /api/monitors
POST   /api/monitors
GET    /api/monitors/:id
PUT    /api/monitors/:id
DELETE /api/monitors/:id

// Data
GET    /api/monitors/:id/checks
GET    /api/monitors/:id/incidents
GET    /api/stats

// Auth
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout
```

### WebSocket Events
```typescript
monitor:check      // New check completed
monitor:up         // Status changed to up
monitor:down       // Status changed to down
monitor:degraded   // Performance degraded
incident:created   // New incident
incident:resolved  // Incident resolved
```

## Backend Architecture (Suggested)

When building the full stack:

### Tech Stack
- **API**: Node.js + TypeScript (Express/Fastify)
- **Database**: PostgreSQL + Prisma ORM
- **Queue**: Redis + BullMQ
- **Auth**: JWT-based authentication
- **Realtime**: Socket.IO or native WebSockets

### Worker System
```typescript
// BullMQ jobs
check-monitor      // Execute HTTP check
send-alert         // Dispatch notifications
calculate-uptime   // Update statistics
```

### Integrations
- Email (SMTP)
- Discord webhooks
- Slack webhooks
- Twilio SMS (optional)

See [ARCHITECTURE.md](./ARCHITECTURE.md) for complete technical details.

## Deployment

### Frontend (Current)
1. Build: `pnpm build`
2. Deploy to: Vercel, Netlify, Cloudflare Pages
3. Environment: Node.js 18+

### Full Stack (Future)
- Frontend: Vercel/Netlify
- API: Railway, Render, or AWS ECS
- Database: Supabase, Railway, or AWS RDS
- Redis: Upstash or AWS ElastiCache
- Monitoring: Sentry, DataDog

## Performance

- Code splitting via React Router
- Optimized Recharts rendering
- Minimal bundle size
- Fast initial load
- Smooth animations

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- WCAG AA color contrast
- Focus indicators

## Browser Support

- Chrome/Edge (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)

## Contributing

This is a prototype/demo project. For production use:
1. Implement backend API
2. Add authentication
3. Set up monitoring workers
4. Configure alerts
5. Add comprehensive testing
6. Set up CI/CD

## License

Proprietary - UptimeGuard Platform

## Contact

For questions about this implementation or to hire the developer, contact via GitHub.

---

**Built with ❤️ using React, TypeScript, and Tailwind CSS**
