"use client";

import { PriorityBadge, StatusBadge } from "@/components/ui/Badge";
import { MessageCircle, Pencil, Trash2, UserPlus, Eye, AlertTriangle } from "lucide-react";

interface LeadTableProps {
  leads: any[];
  role: "admin" | "agent";
  onEdit: (lead: any) => void;
  onDelete?: (id: string) => void;
  onAssign?: (lead: any) => void;
  onView: (lead: any) => void;
}

export default function LeadTable({
  leads,
  role,
  onEdit,
  onDelete,
  onAssign,
  onView,
}: LeadTableProps) {
  function isOverdue(lead: any) {
    if (!lead.followUpDate) return false;
    return (
      new Date(lead.followUpDate) < new Date() &&
      lead.status !== "Closed Won" &&
      lead.status !== "Closed Lost"
    );
  }

  if (leads.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <p className="text-gray-500">No leads found</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Contact</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Interest</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Budget</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Priority</th>
              {role === "admin" && (
                <th className="text-left px-4 py-3 font-medium text-gray-600">Assigned To</th>
              )}
              <th className="text-left px-4 py-3 font-medium text-gray-600">Follow-up</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead: any) => {
              const overdue = isOverdue(lead);
              return (
                <tr
                  key={lead._id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition ${
                    lead.priority === "High" ? "bg-red-50/30" : ""
                  } ${overdue ? "bg-yellow-50/40" : ""}`}
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{lead.name}</p>
                    <p className="text-xs text-gray-500">{lead.source}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-700">{lead.email}</p>
                    <p className="text-xs text-gray-500">{lead.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700 max-w-[200px] truncate">
                    {lead.propertyInterest}
                  </td>
                  <td className="px-4 py-3 text-gray-900 font-medium whitespace-nowrap">
                    PKR {Number(lead.budget).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={lead.priority} />
                  </td>
                  {role === "admin" && (
                    <td className="px-4 py-3 text-gray-700">
                      {lead.assignedTo?.name || (
                        <span className="text-gray-400 italic">Unassigned</span>
                      )}
                    </td>
                  )}
                  <td className="px-4 py-3">
                    {lead.followUpDate ? (
                      <div className="flex items-center gap-1">
                        {overdue && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                        <span className={overdue ? "text-red-600 font-medium" : "text-gray-700"}>
                          {new Date(lead.followUpDate).toLocaleDateString()}
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onView(lead)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <a
                        href={`https://wa.me/${lead.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => onEdit(lead)}
                        className="p-1.5 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {role === "admin" && onAssign && (
                        <button
                          onClick={() => onAssign(lead)}
                          className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                          title="Assign"
                        >
                          <UserPlus className="w-4 h-4" />
                        </button>
                      )}
                      {role === "admin" && onDelete && (
                        <button
                          onClick={() => onDelete(lead._id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
