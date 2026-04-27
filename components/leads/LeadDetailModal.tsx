"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badge";
import ActivityTimeline from "./ActivityTimeline";
import { MessageCircle, Mail, Calendar, DollarSign, Home, User } from "lucide-react";

interface LeadDetailModalProps {
  open: boolean;
  onClose: () => void;
  leadId: string | null;
}

export default function LeadDetailModal({ open, onClose, leadId }: LeadDetailModalProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && leadId) {
      setLoading(true);
      fetch(`/api/leads/${leadId}`)
        .then((r) => r.json())
        .then((d) => {
          setData(d);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [open, leadId]);

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title="Lead Details">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : data?.lead ? (
        <div className="space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{data.lead.name}</h3>
              <p className="text-sm text-gray-500">{data.lead.source}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={data.lead.status} />
              <PriorityBadge priority={data.lead.priority} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <Mail className="w-4 h-4" />
              {data.lead.email}
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <MessageCircle className="w-4 h-4" />
              <a
                href={`https://wa.me/${data.lead.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 hover:underline"
              >
                {data.lead.phone}
              </a>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign className="w-4 h-4" />
              PKR {Number(data.lead.budget).toLocaleString()}
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Home className="w-4 h-4" />
              {data.lead.propertyInterest}
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <User className="w-4 h-4" />
              {data.lead.assignedTo?.name || "Unassigned"}
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              {data.lead.followUpDate
                ? new Date(data.lead.followUpDate).toLocaleDateString()
                : "No follow-up set"}
            </div>
          </div>

          {data.lead.notes && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm font-medium text-gray-700 mb-1">Notes</p>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{data.lead.notes}</p>
            </div>
          )}

          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Activity Timeline</h4>
            <div className="max-h-64 overflow-y-auto">
              <ActivityTimeline activities={data.activities || []} />
            </div>
          </div>
        </div>
      ) : (
        <p className="text-gray-500 text-center py-8">Lead not found</p>
      )}
    </Modal>
  );
}
