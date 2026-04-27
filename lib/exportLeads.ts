"use client";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportToExcel(leads: any[]) {
  const data = leads.map((l) => ({
    Name: l.name,
    Email: l.email,
    Phone: l.phone,
    "Property Interest": l.propertyInterest,
    Budget: l.budget,
    Status: l.status,
    Priority: l.priority,
    Source: l.source,
    "Assigned To": l.assignedTo?.name || "Unassigned",
    "Follow-up Date": l.followUpDate
      ? new Date(l.followUpDate).toLocaleDateString()
      : "",
    "Created At": new Date(l.createdAt).toLocaleDateString(),
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Leads");
  XLSX.writeFile(wb, `leads-export-${Date.now()}.xlsx`);
}

export function exportToPDF(leads: any[]) {
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(18);
  doc.text("Property Dealer CRM — Leads Report", 14, 22);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  const tableData = leads.map((l) => [
    l.name,
    l.email,
    l.phone,
    `PKR ${Number(l.budget).toLocaleString()}`,
    l.status,
    l.priority,
    l.assignedTo?.name || "Unassigned",
    l.source,
  ]);

  autoTable(doc, {
    head: [["Name", "Email", "Phone", "Budget", "Status", "Priority", "Assigned To", "Source"]],
    body: tableData,
    startY: 36,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235] },
  });

  doc.save(`leads-report-${Date.now()}.pdf`);
}
