import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "agent"]).optional().default("agent"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const leadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z
    .string()
    .min(10, "Phone must be at least 10 digits")
    .regex(/^\d+$/, "Phone must contain only digits (e.g. 923001234567)"),
  propertyInterest: z.string().min(2, "Property interest is required"),
  budget: z.number().positive("Budget must be a positive number"),
  source: z.enum(["Facebook Ads", "Walk-in", "Website", "Referral"]).optional(),
  notes: z.string().optional().default(""),
  status: z
    .enum(["New", "Contacted", "In Progress", "Qualified", "Closed Won", "Closed Lost"])
    .optional(),
  assignedTo: z.string().nullable().optional(),
  followUpDate: z.string().nullable().optional(),
});

export const leadUpdateSchema = leadSchema.partial();

export const assignLeadSchema = z.object({
  agentId: z.string().min(1, "Agent ID is required"),
});
