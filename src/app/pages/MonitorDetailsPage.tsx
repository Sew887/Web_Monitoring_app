import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { monitorService, Monitor, Incident, CheckLog } from "../lib/api";
import { useRealtime } from "../lib/useRealtime";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Settings,
  Trash2,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { formatRelativeTime, formatDuration } from "../lib/utils";
import { toast } from "sonner";

export const MonitorDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [checkLogs, setCheckLogs] = useState<CheckLog[]>([]);
  const [loading, setLoading] = useState(true);
  const socket = useRealtime();
  const nav = useNavigate();

  useEffect(() => {
    if (!id) return;
    
    const loadData = async () => {
      try {
        const [m, inc, logs] = await Promise.all([
          monitorService.getMonitorById(id),
          monitorService.getIncidentsByMonitorId(id),
          monitorService.getCheckLogsByMonitorId(id),
        ]);
        
        if (m) setMonitor(m);
        setIncidents(inc);
        setCheckLogs(logs);
      } catch (error) {
        console.error("Failed to load monitor details", error);
        toast.error("Failed to load details");
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [id]);

  useEffect(() => {
    if (!socket || !id) return;

    const handleUpdate = (updateData: any) => {
      if (updateData.monitorId === id) {
        setMonitor((prev) => prev ? { ...prev, status: updateData.status } : prev);
      }
    };

    const handleLog = (logData: any) => {
      if (logData.monitorId === id) {
        setCheckLogs((prev) => [logData.log, ...prev]);
        setMonitor((prev) => prev ? { ...prev, responseTime: logData.log.responseTime, lastChecked: new Date(logData.log.timestamp) } : prev);
      }
    };

    socket.on('monitor:update', handleUpdate);
    socket.on('monitor:log', handleLog);

    return () => {
      socket.off('monitor:update', handleUpdate);
      socket.off('monitor:log', handleLog);
    };
  }, [socket, id]);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-muted/50 mb-2" />
        <div className="h-4 w-32 animate-pulse rounded-lg bg-muted/50 mb-8" />
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted/50" />
          ))}
        </div>
        <div className="h-[400px] w-full animate-pulse rounded-2xl bg-muted/50" />
      </div>
    );
  }

  if (!monitor) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="mb-2">Monitor not found</h2>
        <Link to="/monitors">
          <Button variant="outline">Back to Monitors</Button>
        </Link>
      </div>
    );
  }

  // Prepare chart data (last 24 hours, reverse since it's desc)
  const responseTimeData = [...checkLogs].reverse().map((log) => ({
    time: new Date(log.timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    responseTime: log.responseTime,
    status: log.status,
  }));

  // Hooks moved to top level

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this monitor?")) {
      try {
        await monitorService.deleteMonitor(id!);
        toast.success("Monitor deleted successfully");
        nav("/monitors");
      } catch (e: any) {
        toast.error("Failed to delete monitor");
      }
    }
  };

  const handleEdit = () => {
    toast.info("Edit monitor feature coming soon!");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link to="/monitors" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" />
          Back to Monitors
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl">{monitor.name}</h1>
              <Badge
                variant={
                  monitor.status === "up"
                    ? "success"
                    : monitor.status === "degraded"
                    ? "warning"
                    : "destructive"
                }
              >
                {monitor.status}
              </Badge>
            </div>
            <div className="mt-2 flex items-center gap-2 text-muted-foreground">
              <a
                href={monitor.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:text-foreground"
              >
                {monitor.url}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleEdit}>
              <Settings className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Uptime (24h)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{monitor.uptime24h === -1 ? 'N/A' : `${monitor.uptime24h.toFixed(2)}%`}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Uptime (7d)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{monitor.uptime7d === -1 ? 'N/A' : `${monitor.uptime7d.toFixed(2)}%`}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Uptime (30d)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{monitor.uptime30d === -1 ? 'N/A' : `${monitor.uptime30d.toFixed(2)}%`}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Avg Response</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{monitor.responseTime === -1 ? 'N/A' : `${monitor.responseTime}ms`}</div>
          </CardContent>
        </Card>
      </div>

      {/* Response Time Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Response Time Logs</CardTitle>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-chart-1" />
                <span className="text-muted-foreground">Response Time</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {responseTimeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={responseTimeData}>
                <defs>
                  <linearGradient id="colorResponseTime" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  interval={Math.floor(responseTimeData.length / 12) || 0}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}ms`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                  }}
                  formatter={(value: number) => [`${value}ms`, 'Response Time']}
                />
                <Area
                  type="monotone"
                  dataKey="responseTime"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  fill="url(#colorResponseTime)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[350px] items-center justify-center text-muted-foreground">
              No logs available to display chart.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Incidents History */}
      <Card>
        <CardHeader>
          <CardTitle>Incident History</CardTitle>
        </CardHeader>
        <CardContent>
          {incidents.length > 0 ? (
            <div className="space-y-4">
              {incidents.map((incident) => (
                <div
                  key={incident.id}
                  className="flex items-start gap-4 rounded-lg border border-border p-4"
                >
                  {incident.status === "ongoing" ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                      <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="mb-1">{incident.reason}</h4>
                        <p className="text-sm text-muted-foreground">
                          Started {formatRelativeTime(incident.startTime)}
                        </p>
                      </div>
                      <Badge
                        variant={incident.status === "ongoing" ? "destructive" : "outline"}
                      >
                        {incident.status}
                      </Badge>
                    </div>

                    {incident.status === "resolved" && incident.endTime && (
                      <div className="mt-3 flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Duration: </span>
                          <span>{formatDuration(incident.duration!)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Resolved: </span>
                          <span>{formatRelativeTime(incident.endTime)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mb-4" />
              <h3 className="mb-2">No incidents recorded</h3>
              <p className="text-sm text-muted-foreground">
                This monitor has been running smoothly
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Check Details */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Checks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {checkLogs.length > 0 ? checkLogs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-lg border border-border p-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  {log.status === "success" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                  <span className="text-muted-foreground">
                    {new Date(log.timestamp).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={
                      log.statusCode >= 200 && log.statusCode < 300 ? "text-emerald-500" : "text-destructive"
                    }
                  >
                    HTTP {log.statusCode}
                  </span>
                  <span className="text-muted-foreground">
                    {log.responseTime > 0 ? `${log.responseTime}ms` : "timeout"}
                  </span>
                </div>
              </div>
            )) : (
              <div className="py-4 text-center text-sm text-muted-foreground">No checks recorded yet.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
