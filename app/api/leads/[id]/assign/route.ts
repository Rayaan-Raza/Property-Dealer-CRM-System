import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import User from "@/models/User";
import Activity from "@/models/Activity";
import { withAuth } from "@/lib/apiAuth";
import { assignLeadSchema } from "@/lib/validators";
import { sendEmail, assignmentEmailTemplate } from "@/lib/email";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await withAuth("admin");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = assignLeadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const { id } = await params;

    const lead = await Lead.findById(id);
    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const agent = await User.findOne({ _id: parsed.data.agentId, role: "agent" });
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const wasAssigned = lead.assignedTo !== null;
    lead.assignedTo = agent._id;
    if (lead.status === "New") lead.status = "Contacted";
    await lead.save();

    await Activity.create({
      leadId: lead._id,
      performedBy: user.id,
      action: wasAssigned ? "reassigned" : "assigned",
      details: `Lead ${wasAssigned ? "reassigned" : "assigned"} to ${agent.name}`,
    });

    sendEmail(
      agent.email,
      `Lead Assigned — ${lead.name}`,
      assignmentEmailTemplate(agent.name, lead.name, lead.email, lead.propertyInterest)
    );

    const populated = await Lead.findById(id)
      .populate("assignedTo", "name email")
      .lean();

    return NextResponse.json(populated);
  } catch (err: any) {
    console.error("Assign lead error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
