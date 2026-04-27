"use client";

import { Search, Filter, X } from "lucide-react";

interface LeadFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  status: string;
  onStatusChange: (v: string) => void;
  priority: string;
  onPriorityChange: (v: string) => void;
  source: string;
  onSourceChange: (v: string) => void;
  followUp: string;
  onFollowUpChange: (v: string) => void;
  onClear: () => void;
}

export default function LeadFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  source,
  onSourceChange,
  followUp,
  onFollowUpChange,
  onClear,
}: LeadFiltersProps) {
  const hasFilters = search || status || priority || source || followUp;

  const selectClass =
    "px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white focus:ring-2 focus:ring-blue-500 outline-none";

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <Filter className="w-4 h-4" />
        Filters
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
          />
        </div>

        <select value={status} onChange={(e) => onStatusChange(e.target.value)} className={selectClass}>
          <option value="">All Status</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="In Progress">In Progress</option>
          <option value="Qualified">Qualified</option>
          <option value="Closed Won">Closed Won</option>
          <option value="Closed Lost">Closed Lost</option>
        </select>

        <select value={priority} onChange={(e) => onPriorityChange(e.target.value)} className={selectClass}>
          <option value="">All Priority</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select value={source} onChange={(e) => onSourceChange(e.target.value)} className={selectClass}>
          <option value="">All Sources</option>
          <option value="Facebook Ads">Facebook Ads</option>
          <option value="Walk-in">Walk-in</option>
          <option value="Website">Website</option>
          <option value="Referral">Referral</option>
        </select>

        <select value={followUp} onChange={(e) => onFollowUpChange(e.target.value)} className={selectClass}>
          <option value="">Follow-up</option>
          <option value="overdue">Overdue</option>
          <option value="today">Today</option>
        </select>

        {hasFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
