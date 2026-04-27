"use client";

import { useEffect, useState, useCallback } from "react";
import StatsCard from "@/components/ui/StatsCard";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badge";
import { usePolling } from "@/hooks/usePolling";
import { FileText, AlertTriangle, CheckCircle2, Clock } from "lucide-react";

export default function AgentDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/leads");
      const data = await res.json();
      setLeads(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  usePolling(fetchLeads, 10000);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  const total = leads.length;
  const closedWon = leads.filter((l) => l.status === "Closed Won").length;
  const overdue = leads.filter(
    (l) =>
      l.followUpDate &&
      new Date(l.followUpDate) < new Date() &&
      l.status !== "Closed Won" &&
      l.status !== "Closed Lost"
  ).length;
  const highPriority = leads.filter((l) => l.priority === "High").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your assigned leads</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="My Leads" value={total} icon={FileText} color="blue" />
        <StatsCard title="High Priority" value={highPriority} icon={Clock} color="red" />
        <StatsCard title="Closed Won" value={closedWon} icon={CheckCircle2} color="green" />
        <StatsCard
          title="Overdue Follow-ups"
          value={overdue}
          icon={AlertTriangle}
          color="yellow"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Assigned Leads</h3>
        {leads.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">
            No leads assigned to you yet.
          </p>
        ) : (
          <div className="space-y-3">
            {leads.slice(0, 10).map((lead: any) => {
              const isOverdue =
                lead.followUpDate &&
                new Date(lead.followUpDate) < new Date() &&
                lead.status !== "Closed Won" &&
                lead.status !== "Closed Lost";
              return (
                <div
                  key={lead._id}
                  className={`flex items-center justify-between py-3 px-3 border-b border-gray-100 last:border-0 rounded-lg ${
                    isOverdue ? "bg-yellow-50" : ""
                  } ${lead.priority === "High" ? "border-l-4 border-l-red-400" : ""}`}
                >
                  <div>
                    <p className="font-medium text-gray-900">{lead.name}</p>
                    <p className="text-xs text-gray-500">
                      {lead.propertyInterest} — PKR{" "}
                      {Number(lead.budget).toLocaleString()}
                    </p>
                    {isOverdue && (
                      <p className="text-xs text-red-600 font-medium mt-0.5">
                        Follow-up overdue:{" "}
                        {new Date(lead.followUpDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={lead.status} />
                    <PriorityBadge priority={lead.priority} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
