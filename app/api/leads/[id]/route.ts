import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import Activity from "@/models/Activity";
import { withAuth } from "@/lib/apiAuth";
import { leadUpdateSchema } from "@/lib/validators";
import { calculateLeadScore } from "@/lib/scoring";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await withAuth();
  if (error) return error;

  await connectDB();
  const { id } = await params;

  const lead = await Lead.findById(id).populate("assignedTo", "name email").lean();
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  if (user.role === "agent" && lead.assignedTo?._id?.toString() !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const activities = await Activity.find({ leadId: id })
    .populate("performedBy", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ lead, activities });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await withAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = leadUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const { id } = await params;

    const existing = await Lead.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    if (user.role === "agent" && existing.assignedTo?.toString() !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updateData = { ...parsed.data } as Record<string, any>;

    if (updateData.budget && updateData.budget !== existing.budget) {
      const { score, priority } = calculateLeadScore(updateData.budget);
      updateData.score = score;
      updateData.priority = priority;
    }

    const changes: string[] = [];
    for (const key of Object.keys(updateData)) {
      const oldVal = (existing as any)[key];
      const newVal = updateData[key];
      if (String(oldVal) !== String(newVal)) {
        changes.push(`${key}: "${oldVal}" → "${newVal}"`);
      }
    }

    const lead = await Lead.findByIdAndUpdate(id, updateData, { new: true })
      .populate("assignedTo", "name email")
      .lean();

    if (changes.length > 0) {
      const statusChanged = updateData.status && updateData.status !== existing.status;
      const noteChanged = updateData.notes && updateData.notes !== existing.notes;
      const followUpChanged = updateData.followUpDate !== undefined;

      let action: string = "updated";
      if (statusChanged) action = "status_updated";
      else if (noteChanged) action = "note_added";
      else if (followUpChanged) action = "followup_set";

      await Activity.create({
        leadId: id,
        performedBy: user.id,
        action,
        details: changes.join("; "),
      });
    }

    return NextResponse.json(lead);
  } catch (err: any) {
    console.error("Update lead error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await withAuth("admin");
  if (error) return error;

  await connectDB();
  const { id } = await params;

  const lead = await Lead.findById(id);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  await Activity.create({
    leadId: id,
    performedBy: user.id,
    action: "deleted",
    details: `Lead "${lead.name}" deleted`,
  });

  await Lead.findByIdAndDelete(id);
  return NextResponse.json({ message: "Lead deleted successfully" });
}
