/**
 * Shared domain types used across the application.
 * These types mirror the Prisma models but are decoupled from the ORM.
 */

export interface User {
  id: string;
  email: string;
  createdAt: Date;
}

export interface Monitor {
  id: string;
  url: string;
  userId: string;
  createdAt: Date;
}

export interface CheckLog {
  id: string;
  monitorId: string;
  status: number;
  responseMs: number;
  createdAt: Date;
}

// ─── Request / Response DTOs ────────────────────────────────────────────────

export interface CreateMonitorDto {
  url: string;
  userId: string;
}

export interface CheckLogFilters {
  monitorId: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
