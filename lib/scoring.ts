import { LeadPriority } from "@/types";

export function calculateLeadScore(budget: number): {
  score: number;
  priority: LeadPriority;
} {
  if (budget > 20_000_000) {
    return { score: 100, priority: "High" };
  }
  if (budget >= 10_000_000) {
    return { score: 60, priority: "Medium" };
  }
  return { score: 30, priority: "Low" };
}
