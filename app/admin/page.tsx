"use client";

import { useEffect, useState, useCallback } from "react";
import StatsCard from "@/components/ui/StatsCard";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badge";
import { usePolling } from "@/hooks/usePolling";
import {
  FileText,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";

export default function AdminDashboard() {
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

  usePolling(fetchAnalytics, 15000);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!analytics) return null;

  const closedWon =
    analytics.statusDistribution?.find((s: any) => s._id === "Closed Won")?.count || 0;
  const highPriority =
    analytics.priorityDistribution?.find((p: any) => p._id === "High")?.count || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your CRM performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Leads"
          value={analytics.totalLeads}
          icon={FileText}
          color="blue"
        />
        <StatsCard
          title="High Priority"
          value={highPriority}
          icon={TrendingUp}
          color="red"
        />
        <StatsCard
          title="Closed Won"
          value={closedWon}
          icon={CheckCircle2}
          color="green"
        />
        <StatsCard
          title="Overdue Follow-ups"
          value={analytics.overdueFollowUps}
          icon={AlertTriangle}
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Lead Status Distribution</h3>
          <div className="space-y-3">
            {analytics.statusDistribution?.map((item: any) => (
              <div key={item._id} className="flex items-center justify-between">
                <StatusBadge status={item._id} />
                <div className="flex items-center gap-3 flex-1 ml-3">
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${(item.count / analytics.totalLeads) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700 w-8 text-right">
                    {item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Priority Distribution</h3>
          <div className="space-y-3">
            {analytics.priorityDistribution?.map((item: any) => {
              const color =
                item._id === "High"
                  ? "bg-red-500"
                  : item._id === "Medium"
                  ? "bg-yellow-500"
                  : "bg-gray-400";
              return (
                <div key={item._id} className="flex items-center justify-between">
                  <PriorityBadge priority={item._id} />
                  <div className="flex items-center gap-3 flex-1 ml-3">
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div
                        className={`${color} h-2 rounded-full transition-all`}
                        style={{
                          width: `${(item.count / analytics.totalLeads) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-8 text-right">
                      {item.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Agent Performance */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Agent Performance
        </h3>
        {analytics.agentPerformance?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 font-medium text-gray-600">Agent</th>
                  <th className="text-center py-2 px-3 font-medium text-gray-600">Total</th>
                  <th className="text-center py-2 px-3 font-medium text-gray-600">New</th>
                  <th className="text-center py-2 px-3 font-medium text-gray-600">In Progress</th>
                  <th className="text-center py-2 px-3 font-medium text-gray-600">Closed Won</th>
                  <th className="text-center py-2 px-3 font-medium text-gray-600">Closed Lost</th>
                </tr>
              </thead>
              <tbody>
                {analytics.agentPerformance.map((agent: any) => (
                  <tr key={agent._id} className="border-b border-gray-100">
                    <td className="py-2 px-3">
                      <p className="font-medium text-gray-900">{agent.agentName}</p>
                      <p className="text-xs text-gray-500">{agent.agentEmail}</p>
                    </td>
                    <td className="text-center py-2 px-3 font-semibold">{agent.total}</td>
                    <td className="text-center py-2 px-3">{agent.newLeads}</td>
                    <td className="text-center py-2 px-3">{agent.inProgress}</td>
                    <td className="text-center py-2 px-3 text-green-600">{agent.closedWon}</td>
                    <td className="text-center py-2 px-3 text-red-600">{agent.closedLost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No agent data available yet.</p>
        )}
      </div>

      {/* Recent Leads */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Recent Leads
        </h3>
        <div className="space-y-3">
          {analytics.recentLeads?.map((lead: any) => (
            <div
              key={lead._id}
              className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
            >
              <div>
                <p className="font-medium text-gray-900">{lead.name}</p>
                <p className="text-xs text-gray-500">
                  {lead.propertyInterest} — PKR{" "}
                  {Number(lead.budget).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={lead.status} />
                <PriorityBadge priority={lead.priority} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
