"use client";

import {
  Plus,
  RefreshCw,
  UserCheck,
  MessageSquare,
  Calendar,
  Edit,
  Trash2,
  Clock,
} from "lucide-react";

const iconMap: Record<string, any> = {
  created: Plus,
  status_updated: RefreshCw,
  assigned: UserCheck,
  reassigned: UserCheck,
  note_added: MessageSquare,
  followup_set: Calendar,
  updated: Edit,
  deleted: Trash2,
};

const colorMap: Record<string, string> = {
  created: "bg-green-100 text-green-600",
  status_updated: "bg-blue-100 text-blue-600",
  assigned: "bg-purple-100 text-purple-600",
  reassigned: "bg-purple-100 text-purple-600",
  note_added: "bg-yellow-100 text-yellow-600",
  followup_set: "bg-indigo-100 text-indigo-600",
  updated: "bg-gray-100 text-gray-600",
  deleted: "bg-red-100 text-red-600",
};

interface ActivityTimelineProps {
  activities: any[];
}

export default function ActivityTimeline({ activities }: ActivityTimelineProps) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        No activity recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity: any, i: number) => {
        const Icon = iconMap[activity.action] || Clock;
        const color = colorMap[activity.action] || "bg-gray-100 text-gray-600";
        return (
          <div key={activity._id || i} className="flex gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">
                <span className="font-medium capitalize">
                  {activity.action.replace("_", " ")}
                </span>
                {" by "}
                <span className="font-medium">
                  {activity.performedBy?.name || "System"}
                </span>
              </p>
              <p className="text-sm text-gray-600 mt-0.5">{activity.details}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(activity.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
