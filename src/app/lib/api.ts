/// <reference types="vite/client" />
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

export interface Monitor {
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

export interface CheckLog {
  id: string;
  monitorId: string;
  timestamp: Date;
  statusCode: number;
  responseTime: number;
  status: "success" | "failure";
}

export interface Incident {
  id: string;
  monitorId: string;
  startTime: Date;
  endTime?: Date;
  status: "ongoing" | "resolved";
  duration?: number;
  reason?: string;
}

export const monitorService = {
  getMonitors: async (): Promise<Monitor[]> => {
    const res = await api.get('/monitors');
    const monitorsData = res.data.data;
    
    // Use data exactly as returned from backend
    return monitorsData.map((m: any) => ({
      id: m.id,
      name: m.name,
      url: m.url,
      status: m.status,
      uptime24h: m.uptime24h,
      uptime7d: m.uptime7d,
      uptime30d: m.uptime30d,
      lastChecked: new Date(m.lastChecked),
      responseTime: m.responseTime,
      interval: m.interval,
    }));
  },

  getMonitorById: async (id: string): Promise<Monitor | undefined> => {
    const monitors = await monitorService.getMonitors();
    return monitors.find(m => m.id === id);
  },

  getCheckLogsByMonitorId: async (id: string): Promise<CheckLog[]> => {
    const res = await api.get(`/monitors/${id}/logs?limit=100`);
    return res.data.data.map((log: any) => ({
      id: log.id,
      monitorId: log.monitorId,
      timestamp: new Date(log.createdAt),
      statusCode: log.status,
      responseTime: log.responseMs,
      status: (log.status >= 200 && log.status < 300) ? "success" : "failure",
    }));
  },

  getIncidentsByMonitorId: async (id: string): Promise<Incident[]> => {
    const res = await api.get(`/monitors/${id}/incidents`);
    return res.data.data.map((inc: any) => {
      const startTime = new Date(inc.startedAt);
      const endTime = inc.resolvedAt ? new Date(inc.resolvedAt) : undefined;
      return {
        id: inc.id,
        monitorId: inc.monitorId,
        startTime,
        endTime,
        duration: endTime ? endTime.getTime() - startTime.getTime() : undefined,
        status: inc.status === 'OPEN' ? 'ongoing' : 'resolved',
        reason: inc.status === 'OPEN' ? 'Connectivity Issue' : 'Resolved',
      };
    });
  },

  getUptimeTrend: async (days: number = 7): Promise<{ date: string; uptime: number }[]> => {
    const res = await api.get(`/monitors/uptime-trend?days=${days}`);
    return res.data.data;
  },

  createMonitor: async (url: string, retryAttempts?: number): Promise<Monitor> => {
    const res = await api.post('/monitors', { url, retryAttempts });
    const m = res.data.data;
    return {
      id: m.id,
      name: m.url.replace(/^https?:\/\//, ''),
      url: m.url,
      status: "unknown" as any,
      uptime24h: -1,
      uptime7d: -1,
      uptime30d: -1,
      lastChecked: new Date(m.createdAt),
      responseTime: -1,
      interval: 60,
    };
  },

  deleteMonitor: async (id: string): Promise<void> => {
    await api.delete(`/monitors/${id}`);
  },

  getOverallStats: async () => {
    const monitors = await monitorService.getMonitors();
    const totalMonitors = monitors.length;
    const upMonitors = monitors.filter(m => m.status === "up").length;
    const downMonitors = monitors.filter(m => m.status === "down").length;
    const degradedMonitors = monitors.filter(m => m.status === "degraded").length;
    
    const avgUptime = totalMonitors > 0 ? monitors.reduce((sum, m) => sum + m.uptime24h, 0) / totalMonitors : 0;
    const avgResponseTime = totalMonitors > 0 ? monitors.reduce((sum, m) => sum + m.responseTime, 0) / totalMonitors : 0;
    const activeIncidents = monitors.filter(m => m.status === "down").length;

    const incidentsRes = await api.get('/monitors/uptime-trend?days=7'); // reused for trend
    const trend = incidentsRes.data.data;

    return {
      totalMonitors,
      upMonitors,
      downMonitors,
      degradedMonitors,
      avgUptime,
      avgResponseTime,
      activeIncidents,
      monitors,
      incidents: [] as Incident[],
      trend,
    };
  }
};
