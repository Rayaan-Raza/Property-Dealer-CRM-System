"use client";

import { useEffect, useState, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import StatsCard from "@/components/ui/StatsCard";
import { usePolling } from "@/hooks/usePolling";
import { FileText, TrendingUp, Users, AlertTriangle } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  New: "#3B82F6",
  Contacted: "#8B5CF6",
  "In Progress": "#F59E0B",
  Qualified: "#10B981",
  "Closed Won": "#059669",
  "Closed Lost": "#EF4444",
};

const PRIORITY_COLORS: Record<string, string> = {
  High: "#EF4444",
  Medium: "#F59E0B",
  Low: "#9CA3AF",
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch("/api/analytics");
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  usePolling(fetchAnalytics, 30000);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!analytics) return null;

  const statusData = (analytics.statusDistribution || []).map((s: any) => ({
    name: s._id,
    value: s.count,
  }));

  const priorityData = (analytics.priorityDistribution || []).map((p: any) => ({
    name: p._id,
    value: p.count,
  }));

  const sourceData = (analytics.sourceDistribution || []).map((s: any) => ({
    name: s._id,
    count: s.count,
  }));

  const agentData = (analytics.agentPerformance || []).map((a: any) => ({
    name: a.agentName,
    Total: a.total,
    "Closed Won": a.closedWon,
    "In Progress": a.inProgress,
  }));

  const closedWon =
    analytics.statusDistribution?.find((s: any) => s._id === "Closed Won")?.count || 0;
  const highPriority =
    analytics.priorityDistribution?.find((p: any) => p._id === "High")?.count || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-1">Detailed insights and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Leads" value={analytics.totalLeads} icon={FileText} color="blue" />
        <StatsCard title="High Priority" value={highPriority} icon={TrendingUp} color="red" />
        <StatsCard
          title="Agents Active"
          value={analytics.agentPerformance?.length || 0}
          icon={Users}
          color="purple"
        />
        <StatsCard
          title="Overdue Follow-ups"
          value={analytics.overdueFollowUps}
          icon={AlertTriangle}
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Leads by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {statusData.map((entry: any, i: number) => (
                  <Cell key={i} fill={STATUS_COLORS[entry.name] || "#6B7280"} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Leads by Priority</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {priorityData.map((entry: any, i: number) => (
                  <Cell key={i} fill={PRIORITY_COLORS[entry.name] || "#6B7280"} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Leads by Source</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sourceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Agent Performance</h3>
          {agentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={agentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Total" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Closed Won" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="In Progress" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm text-center py-12">
              No agent performance data yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
