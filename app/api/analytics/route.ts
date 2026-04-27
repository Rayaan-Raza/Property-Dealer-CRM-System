import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import User from "@/models/User";
import { withAuth } from "@/lib/apiAuth";

export async function GET() {
  const { error } = await withAuth("admin");
  if (error) return error;

  await connectDB();

  const [
    totalLeads,
    statusDistribution,
    priorityDistribution,
    agentPerformance,
    recentLeads,
    overdueFollowUps,
  ] = await Promise.all([
    Lead.countDocuments(),
    Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Lead.aggregate([{ $group: { _id: "$priority", count: { $sum: 1 } } }]),
    Lead.aggregate([
      { $match: { assignedTo: { $ne: null } } },
      {
        $group: {
          _id: "$assignedTo",
          total: { $sum: 1 },
          closedWon: { $sum: { $cond: [{ $eq: ["$status", "Closed Won"] }, 1, 0] } },
          closedLost: { $sum: { $cond: [{ $eq: ["$status", "Closed Lost"] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0] } },
          newLeads: { $sum: { $cond: [{ $eq: ["$status", "New"] }, 1, 0] } },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "agent",
        },
      },
      { $unwind: "$agent" },
      {
        $project: {
          agentName: "$agent.name",
          agentEmail: "$agent.email",
          total: 1,
          closedWon: 1,
          closedLost: 1,
          inProgress: 1,
          newLeads: 1,
        },
      },
    ]),
    Lead.find()
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Lead.countDocuments({
      followUpDate: { $lt: new Date() },
      status: { $nin: ["Closed Won", "Closed Lost"] },
    }),
  ]);

  const sourceDistribution = await Lead.aggregate([
    { $group: { _id: "$source", count: { $sum: 1 } } },
  ]);

  return NextResponse.json({
    totalLeads,
    statusDistribution,
    priorityDistribution,
    sourceDistribution,
    agentPerformance,
    recentLeads,
    overdueFollowUps,
  });
}
