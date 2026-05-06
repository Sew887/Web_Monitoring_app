# UptimeGuard - Quick Start Guide

## Run the Application (Current Environment)

The application is already running in Figma Make! Just interact with the preview.

## Features Tour

### 1. Dashboard Overview (Home Page)
- View at: `/` (default page)
- Shows: Stats cards, 7-day uptime trend, monitor status, recent incidents
- Try: Clicking on a monitor card to view details

### 2. Monitors List
- View at: `/monitors`
- Shows: All 5 monitors in grid view
- Try: 
  - Searching for "API" in the search box
  - Hovering over a monitor card
  - Clicking "View Details"
  - Clicking "Add Monitor" (shows toast notification)

### 3. Monitor Details
- View at: `/monitors/mon_1` (or any monitor ID)
- Shows: Detailed stats, 24h response graph, incidents, recent checks
- Try:
  - Navigate using sidebar
  - Click "Back to Monitors"
  - Try different monitor IDs (mon_1 through mon_5)

### 4. Realtime Updates
- Automatically running in the background
- Watch for: Toast notifications appearing every 30-60 seconds
- Shows: Check completions, response times, warnings

## Mock Data Breakdown

### Monitors (5 total)
```
1. mon_1 - Main Website (99.98% uptime)
2. mon_2 - API Server (100% uptime)
3. mon_3 - Admin Dashboard (99.85% uptime)
4. mon_4 - Payment Gateway (98.5% uptime, DEGRADED)
5. mon_5 - CDN Endpoint (100% uptime)
```

### Status Types
- **UP** (Green) - Healthy, < 1s response time
- **DEGRADED** (Amber) - Slow response time or intermittent issues
- **DOWN** (Red) - Service unavailable (none in demo data)

### Incidents (4 historical)
- Admin Dashboard - 5min outage (resolved)
- Payment Gateway - 10min slow response (resolved)
- Main Website - 5min timeout (resolved)
- Payment Gateway - Ongoing slow response

### Check Logs
- 288 checks per monitor (24 hours × 12 checks/hour)
- 5-minute intervals
- ~2% failure rate
- Response times: 89ms - 1234ms

## UI Components Used

### Layouts
- `DashboardLayout` - Main app shell with sidebar
- `Sidebar` - Navigation with active state indicators

### Pages
- `OverviewPage` - Dashboard with stats and charts
- `MonitorsPage` - Monitor grid with search
- `MonitorDetailsPage` - Detailed view with graphs
- `NotFoundPage` - 404 error page

### UI Primitives
- `Button` - 4 variants (default, outline, ghost, destructive)
- `Card` - Container with header/content sections
- `Badge` - Status indicators (success, warning, destructive)
- `Input` - Search and form inputs
- `Skeleton` - Loading states

### Special Components
- `StatusIndicator` - Animated status dots with pulse
- `LoadingWrapper` - Simulated loading with skeletons

## Keyboard Navigation

- **Tab** - Navigate between interactive elements
- **Enter** - Activate buttons and links
- **Escape** - Close modals (when implemented)
- **/** - Focus search (standard pattern, not implemented)

## Customization Points

### Colors
Edit `src/styles/theme.css`:
```css
.dark {
  --chart-1: oklch(0.488 0.243 264.376);  /* Primary chart color */
  --sidebar-primary: oklch(0.488 0.243 264.376);  /* Sidebar accent */
}
```

### Mock Data
Edit `src/app/lib/mockData.ts`:
- Add/remove monitors
- Adjust uptime percentages
- Modify response times
- Create incidents

### Realtime Update Frequency
Edit `src/app/hooks/useRealtimeUpdates.ts`:
```typescript
const interval = setInterval(() => {
  // Your code
}, 30000); // Change interval here (milliseconds)
```

## Common Tasks

### Add a New Page
1. Create page in `src/app/pages/NewPage.tsx`
2. Add route in `src/app/routes.tsx`
3. Add navigation link in `src/app/components/layouts/Sidebar.tsx`

### Add a New Stat Card
```tsx
<Card>
  <CardHeader className="flex flex-row items-center justify-between pb-2">
    <CardTitle className="text-sm">Card Title</CardTitle>
    <Icon className="h-4 w-4 text-muted-foreground" />
  </CardHeader>
  <CardContent>
    <div className="text-2xl">Value</div>
    <p className="text-xs text-muted-foreground mt-1">Description</p>
  </CardContent>
</Card>
```

### Add a New Chart
```tsx
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

<ResponsiveContainer width="100%" height={300}>
  <LineChart data={yourData}>
    <XAxis dataKey="label" />
    <YAxis />
    <Tooltip />
    <Line type="monotone" dataKey="value" stroke="hsl(var(--chart-1))" />
  </LineChart>
</ResponsiveContainer>
```

## Next Steps for Production

### Phase 1: Backend Setup
1. Set up PostgreSQL database
2. Create Prisma schema (see ARCHITECTURE.md)
3. Build REST API with Express/Fastify
4. Implement JWT authentication

### Phase 2: Worker System
1. Set up Redis
2. Implement BullMQ queues
3. Create monitoring worker
4. Add retry logic

### Phase 3: Integrations
1. Email alerts (SMTP)
2. Discord webhooks
3. Slack integration
4. SMS alerts (Twilio)

### Phase 4: Advanced Features
1. Status pages (public)
2. Custom check intervals
3. Multi-region checks
4. SSL certificate monitoring
5. Advanced alerting rules
6. Team collaboration
7. API access for users

## Troubleshooting

### App Won't Load
- Check browser console for errors
- Verify all dependencies are installed
- Clear browser cache

### Charts Not Rendering
- Recharts requires valid data format
- Check console for errors
- Verify data array has correct keys

### Routing Issues
- Ensure React Router is properly configured
- Check route paths in routes.tsx
- Verify Link components use correct paths

## Performance Tips

1. **Lazy Loading**: Already implemented via React Router
2. **Memo Charts**: Wrap Recharts in React.memo() for large datasets
3. **Virtual Scrolling**: Use react-window for large lists
4. **Debounce Search**: Add debouncing to search inputs
5. **Code Splitting**: Split large components into separate bundles

## Resources

- [React Router Docs](https://reactrouter.com/)
- [Recharts Documentation](https://recharts.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Radix UI](https://www.radix-ui.com/)
- [ShadCN UI](https://ui.shadcn.com/)

## Support

This is a prototype/demo. For production implementation support or questions:
- Review ARCHITECTURE.md for technical details
- Check README.md for overview
- Examine source code for implementation patterns

---

**Happy monitoring! 🚀**
