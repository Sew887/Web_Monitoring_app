import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { monitorService, Monitor } from "../lib/api";
import { useRealtime } from "../lib/useRealtime";
import { Plus, Search, CheckCircle2, AlertTriangle, XCircle, ExternalLink, RefreshCw } from "lucide-react";
import { MonitorCardSkeleton } from "../components/ui/Skeleton";
import { formatRelativeTime } from "../lib/utils";
import { toast } from "sonner";

export const MonitorsPage = () => {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const socket = useRealtime();

  const loadMonitors = async () => {
    setLoading(true);
    try {
      const data = await monitorService.getMonitors();
      setMonitors(data);
    } catch (error: any) {
      console.error("Failed to fetch monitors:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
      }
      toast.error(error.message || "Failed to load monitors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitors();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleUpdate = (updateData: any) => {
      setMonitors((prev) => 
        prev.map((m) => 
          m.id === updateData.monitorId ? { ...m, status: updateData.status } : m
        )
      );
    };

    const handleLog = (logData: any) => {
      setMonitors((prev) => 
        prev.map((m) => 
          m.id === logData.monitorId ? { ...m, responseTime: logData.log.responseTime, lastChecked: new Date(logData.log.timestamp) } : m
        )
      );
    };

    socket.on('monitor:update', handleUpdate);
    socket.on('monitor:log', handleLog);

    return () => {
      socket.off('monitor:update', handleUpdate);
      socket.off('monitor:log', handleLog);
    };
  }, [socket]);

  const filteredMonitors = monitors.filter(
    (monitor) =>
      monitor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      monitor.url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddMonitor = async () => {
    const url = prompt("Enter the URL to monitor (e.g., https://example.com):");
    if (url) {
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        toast.error("URL must start with http:// or https://");
        return;
      }
      try {
        const attemptsStr = prompt("Enter retry attempts (0-10, default 3):", "3");
        const retryAttempts = attemptsStr ? parseInt(attemptsStr) : 3;
        
        await monitorService.createMonitor(url, retryAttempts);
        toast.success("Monitor added successfully");
        loadMonitors();
      } catch (e: any) {
        toast.error(e.response?.data?.message || e.message || "Failed to add monitor");
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl">Monitors</h1>
          <p className="mt-2 text-muted-foreground">
            Manage and track all your monitored endpoints
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="w-10 px-0" onClick={loadMonitors} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button onClick={handleAddMonitor}>
            <Plus className="mr-2 h-4 w-4" />
            Add Monitor
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search monitors..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <MonitorCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {/* Monitors Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMonitors.map((monitor) => (
              <Card key={monitor.id} className="group relative overflow-hidden transition-shadow hover:shadow-lg">
                <CardContent className="p-6">
                  {/* Status Indicator */}
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {monitor.status === "up" ? (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10">
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        </div>
                      ) : monitor.status === "degraded" ? (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10">
                          <AlertTriangle className="h-5 w-5 text-amber-500" />
                        </div>
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                          <XCircle className="h-5 w-5 text-destructive" />
                        </div>
                      )}
                    </div>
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

                  {/* Monitor Info */}
                  <h3 className="mb-2">{monitor.name}</h3>
                  <div className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
                    <span className="truncate">{monitor.url}</span>
                    <ExternalLink className="h-3 w-3 flex-shrink-0" />
                  </div>

                  {/* Stats */}
                  <div className="mb-4 grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Uptime (24h)</p>
                      <p className="text-sm mt-1">
                        {monitor.uptime24h === -1 ? 'N/A' : `${monitor.uptime24h.toFixed(2)}%`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Response</p>
                      <p className="text-sm mt-1">
                        {monitor.responseTime === -1 ? 'N/A' : `${monitor.responseTime}ms`}
                      </p>
                    </div>
                  </div>

                  {/* Last Checked */}
                  <p className="text-xs text-muted-foreground">
                    Last checked {formatRelativeTime(monitor.lastChecked)}
                  </p>

                  {/* Hover Overlay */}
                  <Link
                    to={`/monitors/${monitor.id}`}
                    className="absolute inset-0 flex items-center justify-center bg-background/80 opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Button variant="outline">View Details</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {filteredMonitors.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/40 py-24 shadow-sm backdrop-blur-sm transition-all">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted/50 mb-6 shadow-sm">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-xl font-medium">No monitors found</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm text-center">
                Get started by adding your first endpoint to track uptime and response times.
              </p>
              {searchQuery ? (
                <Button variant="outline" onClick={() => setSearchQuery("")}>
                  Clear Search
                </Button>
              ) : (
                <Button onClick={handleAddMonitor}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Monitor
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
