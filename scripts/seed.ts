/* eslint-disable @typescript-eslint/no-require-imports */

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env.local") });
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/property-dealer-crm";

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: String,
    role: { type: String, enum: ["admin", "agent"] },
  },
  { timestamps: true }
);

const LeadSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, lowercase: true },
    phone: String,
    propertyInterest: String,
    budget: Number,
    status: {
      type: String,
      enum: [
        "New",
        "Contacted",
        "In Progress",
        "Qualified",
        "Closed Won",
        "Closed Lost",
      ],
      default: "New",
    },
    priority: { type: String, enum: ["High", "Medium", "Low"] },
    score: Number,
    source: {
      type: String,
      enum: ["Facebook Ads", "Walk-in", "Website", "Referral"],
    },
    notes: { type: String, default: "" },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    followUpDate: { type: Date, default: null },
  },
  { timestamps: true }
);

const ActivitySchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead" },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    action: String,
    details: String,
  },
  { timestamps: true }
);

function scoreLead(budget: number) {
  if (budget > 20_000_000) return { score: 100, priority: "High" };
  if (budget >= 10_000_000) return { score: 60, priority: "Medium" };
  return { score: 30, priority: "Low" };
}

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const User = mongoose.models.User || mongoose.model("User", UserSchema);
  const Lead = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
  const Activity =
    mongoose.models.Activity || mongoose.model("Activity", ActivitySchema);

  await User.deleteMany({});
  await Lead.deleteMany({});
  await Activity.deleteMany({});
  console.log("Cleared existing data");

  const adminPass = await bcrypt.hash("admin123", 12);
  const agentPass = await bcrypt.hash("agent123", 12);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@crm.com",
    password: adminPass,
    role: "admin",
  });

  const agent1 = await User.create({
    name: "Ali Hassan",
    email: "ali@crm.com",
    password: agentPass,
    role: "agent",
  });

  const agent2 = await User.create({
    name: "Sara Ahmed",
    email: "sara@crm.com",
    password: agentPass,
    role: "agent",
  });

  const agent3 = await User.create({
    name: "Usman Malik",
    email: "usman@crm.com",
    password: agentPass,
    role: "agent",
  });

  console.log("Created users:");
  console.log("  Admin: admin@crm.com / admin123");
  console.log("  Agent: ali@crm.com / agent123");
  console.log("  Agent: sara@crm.com / agent123");
  console.log("  Agent: usman@crm.com / agent123");

  const leadsData = [
    {
      name: "Imran Khan",
      email: "imran@gmail.com",
      phone: "923001234567",
      propertyInterest: "5 Marla Plot, DHA Phase 9",
      budget: 25000000,
      source: "Facebook Ads",
      status: "New",
      assignedTo: agent1._id,
      followUpDate: new Date(Date.now() - 86400000 * 2),
      notes: "Interested in investment plot near park.",
    },
    {
      name: "Ayesha Siddiqui",
      email: "ayesha@yahoo.com",
      phone: "923009876543",
      propertyInterest: "3-Bed Apartment, Bahria Town",
      budget: 15000000,
      source: "Website",
      status: "Contacted",
      assignedTo: agent1._id,
      followUpDate: new Date(Date.now() + 86400000),
    },
    {
      name: "Bilal Ashraf",
      email: "bilal@outlook.com",
      phone: "923111234567",
      propertyInterest: "1 Kanal House, Gulberg",
      budget: 45000000,
      source: "Walk-in",
      status: "In Progress",
      assignedTo: agent2._id,
      notes: "Premium client, wants luxury features.",
    },
    {
      name: "Fatima Noor",
      email: "fatima@gmail.com",
      phone: "923331234567",
      propertyInterest: "Shop, Commercial Area Johar Town",
      budget: 8000000,
      source: "Referral",
      status: "Qualified",
      assignedTo: agent2._id,
      followUpDate: new Date(Date.now() + 86400000 * 3),
    },
    {
      name: "Ahmed Raza",
      email: "ahmed.raza@gmail.com",
      phone: "923451234567",
      propertyInterest: "10 Marla Plot, Lake City",
      budget: 35000000,
      source: "Facebook Ads",
      status: "New",
      assignedTo: null,
    },
    {
      name: "Zainab Ali",
      email: "zainab@hotmail.com",
      phone: "923221234567",
      propertyInterest: "2-Bed Flat, Askari 11",
      budget: 12000000,
      source: "Website",
      status: "Contacted",
      assignedTo: agent3._id,
      followUpDate: new Date(Date.now() - 86400000 * 5),
    },
    {
      name: "Hassan Rauf",
      email: "hassan.rauf@gmail.com",
      phone: "923021234567",
      propertyInterest: "3 Marla House, Pak Arab Society",
      budget: 7500000,
      source: "Walk-in",
      status: "Closed Won",
      assignedTo: agent1._id,
    },
    {
      name: "Maria Tariq",
      email: "maria.t@yahoo.com",
      phone: "923151234567",
      propertyInterest: "5 Marla House, Wapda Town",
      budget: 18000000,
      source: "Facebook Ads",
      status: "In Progress",
      assignedTo: agent3._id,
      followUpDate: new Date(Date.now() + 86400000 * 5),
      notes: "Wants house near school.",
    },
    {
      name: "Kamran Shah",
      email: "kamran@gmail.com",
      phone: "923361234567",
      propertyInterest: "Office Space, Faisal Town",
      budget: 22000000,
      source: "Referral",
      status: "Closed Lost",
      assignedTo: agent2._id,
      notes: "Budget did not match expectations.",
    },
    {
      name: "Nadia Hussain",
      email: "nadia.h@gmail.com",
      phone: "923071234567",
      propertyInterest: "7 Marla Plot, Jubilee Town",
      budget: 14000000,
      source: "Website",
      status: "New",
      assignedTo: null,
    },
    {
      name: "Tariq Mehmood",
      email: "tariq.m@outlook.com",
      phone: "923421234567",
      propertyInterest: "1 Kanal Plot, DHA Phase 6",
      budget: 60000000,
      source: "Walk-in",
      status: "Qualified",
      assignedTo: agent1._id,
      followUpDate: new Date(Date.now() + 86400000 * 2),
      notes: "VIP client, highest budget.",
    },
    {
      name: "Sana Javed",
      email: "sana.j@gmail.com",
      phone: "923181234567",
      propertyInterest: "Penthouse, Mall of Lahore",
      budget: 50000000,
      source: "Referral",
      status: "In Progress",
      assignedTo: agent2._id,
    },
  ];

  for (const data of leadsData) {
    const { score, priority } = scoreLead(data.budget);
    const lead = await Lead.create({ ...data, score, priority });

    await Activity.create({
      leadId: lead._id,
      performedBy: admin._id,
      action: "created",
      details: `Lead "${lead.name}" created with budget PKR ${lead.budget.toLocaleString()}`,
    });

    if (lead.assignedTo) {
      const agent = await User.findById(lead.assignedTo);
      await Activity.create({
        leadId: lead._id,
        performedBy: admin._id,
        action: "assigned",
        details: `Lead assigned to ${agent?.name}`,
      });
    }
  }

  console.log(`Created ${leadsData.length} leads with activities`);
  console.log("\nSeed completed successfully!");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
