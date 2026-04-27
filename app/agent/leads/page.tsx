"use client";

import { useEffect, useState, useCallback } from "react";
import LeadTable from "@/components/leads/LeadTable";
import LeadFilters from "@/components/leads/LeadFilters";
import LeadForm from "@/components/leads/LeadForm";
import LeadDetailModal from "@/components/leads/LeadDetailModal";
import Modal from "@/components/ui/Modal";
import { usePolling } from "@/hooks/usePolling";
import { exportToExcel, exportToPDF } from "@/lib/exportLeads";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";

export default function AgentLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editLead, setEditLead] = useState<any>(null);
  const [viewLeadId, setViewLeadId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [source, setSource] = useState("");
  const [followUp, setFollowUp] = useState("");

  const buildUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    if (source) params.set("source", source);
    if (followUp) params.set("followUp", followUp);
    return `/api/leads?${params.toString()}`;
  }, [search, status, priority, source, followUp]);

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch(buildUrl());
      const data = await res.json();
      setLeads(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [buildUrl]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  usePolling(fetchLeads, 10000);

  async function handleUpdate(data: any) {
    const res = await fetch(`/api/leads/${editLead._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update lead");
    }
    setEditLead(null);
    fetchLeads();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Leads</h1>
          <p className="text-gray-500 mt-1">{leads.length} assigned leads</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportToExcel(leads)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Excel
          </button>
          <button
            onClick={() => exportToPDF(leads)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
        </div>
      </div>

      <LeadFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        source={source}
        onSourceChange={setSource}
        followUp={followUp}
        onFollowUpChange={setFollowUp}
        onClear={() => {
          setSearch("");
          setStatus("");
          setPriority("");
          setSource("");
          setFollowUp("");
        }}
      />

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : (
        <LeadTable
          leads={leads}
          role="agent"
          onEdit={setEditLead}
          onView={(lead) => setViewLeadId(lead._id)}
        />
      )}

      <Modal open={!!editLead} onClose={() => setEditLead(null)} title="Edit Lead">
        {editLead && (
          <LeadForm
            initialData={editLead}
            onSubmit={handleUpdate}
            onCancel={() => setEditLead(null)}
          />
        )}
      </Modal>

      <LeadDetailModal
        open={!!viewLeadId}
        onClose={() => setViewLeadId(null)}
        leadId={viewLeadId}
      />
    </div>
  );
}
