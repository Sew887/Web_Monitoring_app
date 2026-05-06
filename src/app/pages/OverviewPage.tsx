import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { monitorService } from "../lib/api";
import { useRealtime } from "../lib/useRealtime";
import { Activity, AlertTriangle, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Link } from "react-router";
import { formatRelativeTime } from "../lib/utils";
import { StatCardSkeleton } from "../components/ui/Skeleton";

export const OverviewPage = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const socket = useRealtime();

  useEffect(() => {
    monitorService.getOverallStats()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleUpdate = (updateData: any) => {
      setData((prev: any) => {
        if (!prev) return prev;
        const newMonitors = prev.monitors.map((m: any) => 
          m.id === updateData.monitorId ? { ...m, status: updateData.status } : m
        );
        
        const upMonitors = newMonitors.filter((m: any) => m.status === 'up').length;
        const downMonitors = newMonitors.filter((m: any) => m.status === 'down').length;
        const degradedMonitors = newMonitors.filter((m: any) => m.status === 'degraded').length;

        return {
          ...prev,
          monitors: newMonitors,
          upMonitors,
          downMonitors,
          degradedMonitors,
        };
      });
    };

    const handleLog = (logData: any) => {
      setData((prev: any) => {
        if (!prev) return prev;
        const newMonitors = prev.monitors.map((m: any) => 
          m.id === logData.monitorId ? { ...m, responseTime: logData.log.responseTime, lastChecked: new Date(logData.log.timestamp) } : m
        );
        const avgResponseTime = prev.totalMonitors > 0 
          ? newMonitors.reduce((sum: number, m: any) => sum + m.responseTime, 0) / prev.totalMonitors 
          : 0;

        return {
          ...prev,
          monitors: newMonitors,
          avgResponseTime
        };
      });
    };

    socket.on('monitor:update', handleUpdate);
    socket.on('monitor:log', handleLog);

    return () => {
      socket.off('monitor:update', handleUpdate);
      socket.off('monitor:log', handleLog);
    };
  }, [socket]);

  if (loading || !data) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl">Overview</h1>
          <p className="mt-2 text-muted-foreground">Monitor your services and track uptime in real-time</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <div className="h-[350px] w-full animate-pulse rounded-2xl bg-muted/50" />
      </div>
    );
  }

  const {
    avgResponseTime,
    avgUptime,
    activeIncidents,
    degradedMonitors,
    totalMonitors,
    upMonitors,
    monitors,
    incidents
  } = data;

  const stats = { avgResponseTime, avgUptime, activeIncidents, degradedMonitors, totalMonitors, upMonitors };
  const recentIncidents = incidents.slice(0, 5);

  const uptimeTrend = data.trend;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl">Overview</h1>
        <p className="mt-2 text-muted-foreground">
          Monitor your services and track uptime in real-time
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Total Monitors</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.totalMonitors}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.upMonitors} up, {stats.degradedMonitors} degraded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Avg Uptime (24h)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.avgUptime === -1 ? 'N/A' : `${stats.avgUptime.toFixed(2)}%`}</div>
            <p className="text-xs text-emerald-500 mt-1">
              +0.12% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.avgResponseTime === -1 ? 'N/A' : `${Math.round(stats.avgResponseTime)}ms`}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all monitors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Active Incidents</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.activeIncidents}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Requires attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Uptime Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>7-Day Uptime Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={uptimeTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorUptime" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[97, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                }}
                formatter={(value: number) => [`${value.toFixed(2)}%`, 'Uptime']}
              />
              <Area
                type="monotone"
                dataKey="uptime"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#colorUptime)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Monitors Status & Recent Incidents */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Monitors Status */}
        <Card>
          <CardHeader>
            <CardTitle>Monitor Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {monitors.length > 0 ? monitors.slice(0, 5).map((monitor: any) => (
              <Link
                key={monitor.id}
                to={`/monitors/${monitor.id}`}
                className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-accent"
              >
                <div className="flex items-center gap-3">
                  {monitor.status === "up" ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : monitor.status === "degraded" ? (
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                  )}
                  <div>
                    <p className="text-sm">{monitor.name}</p>
                    <p className="text-xs text-muted-foreground">{monitor.url}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm">{monitor.responseTime === -1 ? 'N/A' : `${monitor.responseTime}ms`}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatRelativeTime(monitor.lastChecked)}
                  </p>
                </div>
              </Link>
            )) : (
              <div className="py-4 text-center text-sm text-muted-foreground">No monitors available.</div>
            )}
          </CardContent>
        </Card>

        {/* Recent Incidents */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Incidents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentIncidents.length > 0 ? (
              recentIncidents.map((incident: any) => {
                const monitor = monitors.find((m: any) => m.id === incident.monitorId);
                return (
                  <div key={incident.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm">{monitor?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground mt-1">{incident.reason}</p>
                      </div>
                      <Badge
                        variant={incident.status === "ongoing" ? "destructive" : "outline"}
                      >
                        {incident.status}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatRelativeTime(incident.startTime)}
                      {incident.duration && ` • ${Math.floor(incident.duration / 60000)}m duration`}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No recent incidents</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

