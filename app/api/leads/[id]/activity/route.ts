import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Activity from "@/models/Activity";
import { withAuth } from "@/lib/apiAuth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await withAuth();
  if (error) return error;

  await connectDB();
  const { id } = await params;

  const activities = await Activity.find({ leadId: id })
    .populate("performedBy", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json(activities);
}
