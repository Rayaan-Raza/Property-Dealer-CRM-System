import { Types } from "mongoose";

export type UserRole = "admin" | "agent";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "In Progress"
  | "Qualified"
  | "Closed Won"
  | "Closed Lost";

export type LeadPriority = "High" | "Medium" | "Low";

export type LeadSource = "Facebook Ads" | "Walk-in" | "Website" | "Referral";

export type ActivityAction =
  | "created"
  | "status_updated"
  | "assigned"
  | "reassigned"
  | "note_added"
  | "followup_set"
  | "updated"
  | "deleted";

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
}

export interface ILead {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  propertyInterest: string;
  budget: number;
  status: LeadStatus;
  priority: LeadPriority;
  score: number;
  source: LeadSource;
  notes: string;
  assignedTo: Types.ObjectId | IUser | null;
  followUpDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IActivity {
  _id: Types.ObjectId;
  leadId: Types.ObjectId;
  performedBy: Types.ObjectId | IUser;
  action: ActivityAction;
  details: string;
  createdAt: Date;
}
