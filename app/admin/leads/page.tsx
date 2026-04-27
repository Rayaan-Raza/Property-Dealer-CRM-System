"use client";

import { useEffect, useState, useCallback } from "react";
import LeadTable from "@/components/leads/LeadTable";
import LeadFilters from "@/components/leads/LeadFilters";
import LeadForm from "@/components/leads/LeadForm";
import AssignModal from "@/components/leads/AssignModal";
import LeadDetailModal from "@/components/leads/LeadDetailModal";
import Modal from "@/components/ui/Modal";
import { usePolling } from "@/hooks/usePolling";
import { exportToExcel, exportToPDF } from "@/lib/exportLeads";
import { Plus, Download, FileSpreadsheet, Loader2 } from "lucide-react";

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editLead, setEditLead] = useState<any>(null);
  const [assignLead, setAssignLead] = useState<any>(null);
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

  async function handleCreate(data: any) {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create lead");
    }
    setShowCreate(false);
    fetchLeads();
  }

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

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this lead?")) return;
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    fetchLeads();
  }

  async function handleAssign(leadId: string, agentId: string) {
    const res = await fetch(`/api/leads/${leadId}/assign`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId }),
    });
    if (!res.ok) throw new Error("Failed to assign lead");
    fetchLeads();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Leads</h1>
          <p className="text-gray-500 mt-1">{leads.length} leads total</p>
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
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            New Lead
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
          role="admin"
          onEdit={setEditLead}
          onDelete={handleDelete}
          onAssign={setAssignLead}
          onView={(lead) => setViewLeadId(lead._id)}
        />
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New Lead">
        <LeadForm onSubmit={handleCreate} onCancel={() => setShowCreate(false)} />
      </Modal>

      <Modal
        open={!!editLead}
        onClose={() => setEditLead(null)}
        title="Edit Lead"
      >
        {editLead && (
          <LeadForm
            initialData={editLead}
            onSubmit={handleUpdate}
            onCancel={() => setEditLead(null)}
          />
        )}
      </Modal>

      <AssignModal
        open={!!assignLead}
        onClose={() => setAssignLead(null)}
        lead={assignLead}
        onAssign={handleAssign}
      />

      <LeadDetailModal
        open={!!viewLeadId}
        onClose={() => setViewLeadId(null)}
        leadId={viewLeadId}
      />
    </div>
  );
}
