import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { withAuth } from "@/lib/apiAuth";

export async function GET() {
  const { error } = await withAuth("admin");
  if (error) return error;

  await connectDB();

  const agents = await User.find({ role: "agent" })
    .select("name email createdAt")
    .sort({ name: 1 })
    .lean();

  return NextResponse.json(agents);
}
