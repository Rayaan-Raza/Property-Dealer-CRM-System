import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import Activity from "@/models/Activity";
import User from "@/models/User";
import { withAuth } from "@/lib/apiAuth";
import { leadSchema } from "@/lib/validators";
import { sendEmail, newLeadEmailTemplate } from "@/lib/email";

export async function GET(req: NextRequest) {
  const { user, error } = await withAuth();
  if (error) return error;

  await connectDB();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const search = searchParams.get("search");
  const source = searchParams.get("source");
  const followUp = searchParams.get("followUp");

  const filter: Record<string, any> = {};

  if (user.role === "agent") {
    filter.assignedTo = user.id;
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (source) filter.source = source;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { propertyInterest: { $regex: search, $options: "i" } },
    ];
  }

  if (followUp === "overdue") {
    filter.followUpDate = { $lt: new Date() };
    filter.status = { $nin: ["Closed Won", "Closed Lost"] };
  } else if (followUp === "today") {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    filter.followUpDate = { $gte: start, $lte: end };
  }

  const leads = await Lead.find(filter)
    .populate("assignedTo", "name email")
    .sort({ score: -1, createdAt: -1 })
    .lean();

  return NextResponse.json(leads);
}

export async function POST(req: NextRequest) {
  const { user, error } = await withAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const lead = await Lead.create(parsed.data);

    await Activity.create({
      leadId: lead._id,
      performedBy: user.id,
      action: "created",
      details: `Lead "${lead.name}" created with budget PKR ${lead.budget.toLocaleString()}`,
    });

    const admins = await User.find({ role: "admin" }).select("email").lean();
    for (const admin of admins) {
      sendEmail(
        admin.email,
        "New Lead Created — Property Dealer CRM",
        newLeadEmailTemplate(lead.name, lead.email, lead.budget)
      );
    }

    const populated = await Lead.findById(lead._id)
      .populate("assignedTo", "name email")
      .lean();

    return NextResponse.json(populated, { status: 201 });
  } catch (err: any) {
    console.error("Create lead error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
