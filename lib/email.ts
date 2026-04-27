import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmail(to: string, subject: string, html: string) {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log("[Email] Skipped (no credentials configured):", subject);
      return;
    }
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
    console.log("[Email] Sent to", to, "—", subject);
  } catch (err) {
    console.error("[Email] Failed:", err);
  }
}

export function newLeadEmailTemplate(leadName: string, leadEmail: string, budget: number) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;">
      <h2 style="color:#1e40af;margin-bottom:16px;">New Lead Created</h2>
      <p style="color:#374151;">A new lead has been added to the CRM system.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:8px;font-weight:bold;color:#6b7280;">Name</td><td style="padding:8px;">${leadName}</td></tr>
        <tr style="background:#f9fafb;"><td style="padding:8px;font-weight:bold;color:#6b7280;">Email</td><td style="padding:8px;">${leadEmail}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;color:#6b7280;">Budget</td><td style="padding:8px;">PKR ${budget.toLocaleString()}</td></tr>
      </table>
      <p style="color:#6b7280;font-size:12px;margin-top:20px;">Property Dealer CRM System</p>
    </div>
  `;
}

export function assignmentEmailTemplate(
  agentName: string,
  leadName: string,
  leadEmail: string,
  propertyInterest: string
) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;">
      <h2 style="color:#1e40af;margin-bottom:16px;">Lead Assigned to You</h2>
      <p style="color:#374151;">Hi ${agentName}, a lead has been assigned to you.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:8px;font-weight:bold;color:#6b7280;">Lead Name</td><td style="padding:8px;">${leadName}</td></tr>
        <tr style="background:#f9fafb;"><td style="padding:8px;font-weight:bold;color:#6b7280;">Email</td><td style="padding:8px;">${leadEmail}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;color:#6b7280;">Interest</td><td style="padding:8px;">${propertyInterest}</td></tr>
      </table>
      <p style="color:#374151;">Please review and follow up with this lead at your earliest convenience.</p>
      <p style="color:#6b7280;font-size:12px;margin-top:20px;">Property Dealer CRM System</p>
    </div>
  `;
}
