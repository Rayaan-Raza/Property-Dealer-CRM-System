interface BadgeProps {
  label: string;
  variant?: "default" | "success" | "warning" | "danger" | "info" | "purple";
  className?: string;
}

const variants: Record<string, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-800",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  purple: "bg-purple-100 text-purple-700",
};

export default function Badge({ label, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
    >
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const v = priority === "High" ? "danger" : priority === "Medium" ? "warning" : "default";
  return <Badge label={priority} variant={v} />;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "success" | "info" | "warning" | "danger" | "purple" | "default"> = {
    New: "info",
    Contacted: "purple",
    "In Progress": "warning",
    Qualified: "success",
    "Closed Won": "success",
    "Closed Lost": "danger",
  };
  return <Badge label={status} variant={map[status] || "default"} />;
}
