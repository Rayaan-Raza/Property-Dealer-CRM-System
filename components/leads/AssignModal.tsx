"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { Loader2 } from "lucide-react";

interface AssignModalProps {
  open: boolean;
  onClose: () => void;
  lead: any;
  onAssign: (leadId: string, agentId: string) => Promise<void>;
}

export default function AssignModal({ open, onClose, lead, onAssign }: AssignModalProps) {
  const [agents, setAgents] = useState<any[]>([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetch("/api/agents")
        .then((r) => r.json())
        .then(setAgents)
        .catch(console.error);
    }
  }, [open]);

  async function handleAssign() {
    if (!selectedAgent) return;
    setLoading(true);
    try {
      await onAssign(lead._id, selectedAgent);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Assign Lead — ${lead?.name || ""}`}>
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Select an agent to assign this lead to:
        </p>

        {lead?.assignedTo && (
          <p className="text-sm text-gray-500">
            Currently assigned to: <strong>{lead.assignedTo.name}</strong>
          </p>
        )}

        <select
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
        >
          <option value="">Select an agent...</option>
          {agents.map((agent: any) => (
            <option key={agent._id} value={agent._id}>
              {agent.name} ({agent.email})
            </option>
          ))}
        </select>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedAgent || loading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Assign
          </button>
        </div>
      </div>
    </Modal>
  );
}
