import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

// FORMAT CURRENCY

function formatCurrency(amount) {
  return `NGN ${Number(amount).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// FORMAT DATE

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

// GENERATE INVOICE PDF

export default function generateInvoicePDF(invoice, account) {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const rightEdge = pageWidth - margin;
  const contentWidth = pageWidth - margin * 2;

  const primary = "#344f62";
  const text = "#172c3b";
  const muted = "#53616a";

  let y = 22;

  // CHECK AVAILABLE PAGE SPACE

  function ensureSpace(height) {
    if (y + height > pageHeight - 24) {
      doc.addPage();
      y = 22;
    }
  }

  // INVOICE HEADER

  doc.setTextColor(primary);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("Ledgr.", margin, y);

  doc.setFontSize(22);
  doc.text("INVOICE", rightEdge, y, {
    align: "right",
  });

  y += 12;

  doc.setFontSize(11);
  doc.setTextColor(muted);

  doc.text(invoice.invoiceNumber, rightEdge, y, {
    align: "right",
  });

  doc.setFontSize(14);
  doc.setTextColor(text);

  const businessLines = doc.splitTextToSize(
    invoice.businessName,
    contentWidth * 0.55,
  );

  doc.text(businessLines, margin, y);

  const statusColors = {
    paid: "#14734c",
    pending: "#92500e",
    overdue: "#b42336",
    cancelled: "#53616a",
  };

  doc.setFontSize(10);
  doc.setTextColor(statusColors[invoice.status] || muted);

  doc.text(invoice.status.toUpperCase(), rightEdge, y + 8, {
    align: "right",
  });

  y += Math.max(businessLines.length * 6, 14) + 8;

  doc.setDrawColor("#cbd0d2");
  doc.line(margin, y, rightEdge, y);

  y += 12;

  // BILLING INFORMATION

  doc.setFontSize(10);
  doc.setTextColor(muted);
  doc.setFont("helvetica", "normal");
  doc.text("BILL TO", margin, y);

  doc.text("Issue date", rightEdge - 48, y);

  doc.setTextColor(text);
  doc.text(formatDate(invoice.issueDate), rightEdge, y, {
    align: "right",
  });

  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  const customerLines = doc.splitTextToSize(
    invoice.customerName,
    contentWidth * 0.5,
  );

  doc.text(customerLines, margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(muted);

  doc.text("Due date", rightEdge - 48, y);

  doc.setTextColor(text);
  doc.text(formatDate(invoice.dueDate), rightEdge, y, {
    align: "right",
  });

  y += customerLines.length * 6 + 2;

  doc.setTextColor(muted);

  const emailLines = doc.splitTextToSize(
    invoice.customerEmail || "",
    contentWidth * 0.5,
  );

  doc.text(emailLines, margin, y);

  y += emailLines.length * 5 + 12;

  // INVOICE ITEMS TABLE

  autoTable(doc, {
    startY: y,

    head: [
      ["Description", "Qty", "Unit price", "Amount"],
    ],

    body: invoice.items.map((item) => [
      item.description,
      item.quantity,
      formatCurrency(item.unitPrice),
      formatCurrency(item.total),
    ]),

    margin: {
      top: 18,
      bottom: 24,
      left: margin,
      right: margin,
    },

    theme: "plain",

    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: 5,
      textColor: text,
      overflow: "linebreak",
    },

    headStyles: {
      fillColor: primary,
      textColor: "#ffffff",
      fontStyle: "bold",
    },

    alternateRowStyles: {
      fillColor: "#eef2f4",
    },

    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 15, halign: "center" },
      2: { cellWidth: 40, halign: "right" },
      3: { cellWidth: 40, halign: "right" },
    },

    rowPageBreak: "avoid",
  });

  y = doc.lastAutoTable.finalY + 12;

  // INVOICE TOTALS

  ensureSpace(42);

  const amountDue = ["paid", "cancelled"].includes(
    invoice.status,
  )
    ? 0
    : invoice.total;

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(muted);

  doc.text("Subtotal", rightEdge - 85, y);

  doc.text(formatCurrency(invoice.total), rightEdge, y, {
    align: "right",
  });

  y += 9;

  doc.setFont("helvetica", "bold");
  doc.setTextColor(text);

  doc.text("Total amount", rightEdge - 85, y);

  doc.text(formatCurrency(invoice.total), rightEdge, y, {
    align: "right",
  });

  y += 6;

  doc.setFillColor("#dce5e9");

  doc.roundedRect(
    rightEdge - 90,
    y,
    90,
    14,
    2,
    2,
    "F",
  );

  doc.setTextColor(primary);
  doc.text("Amount due", rightEdge - 85, y + 9);

  doc.text(
    formatCurrency(amountDue),
    rightEdge - 5,
    y + 9,
    { align: "right" },
  );

  y += 26;

  // PAYMENT INFORMATION

  if (["pending", "overdue"].includes(invoice.status)) {
    const paymentFields = [
      ["Bank name", "Ledgr"],
      ["Account name", account.name],
      ["Account number", account.accountNumber],
      ["Payment reference", invoice.invoiceNumber],
    ];

    ensureSpace(22);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(primary);
    doc.text("Payment details", margin, y);

    y += 9;

    paymentFields.forEach(([label, value]) => {
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      const lines = doc.splitTextToSize(
        String(value),
        contentWidth - 45,
      );

      ensureSpace(lines.length * 5 + 4);

      doc.setTextColor(muted);
      doc.text(label, margin, y);

      doc.setTextColor(text);
      doc.text(lines, margin + 45, y);

      y += lines.length * 5 + 4;
    });

    const instructions = doc.splitTextToSize(
      "Please include the invoice number as your transaction narration when making payment.",
      contentWidth,
    );

    ensureSpace(instructions.length * 5 + 8);

    doc.setTextColor(muted);
    doc.text(instructions, margin, y);

    y += instructions.length * 5 + 10;
  }

  // ADDITIONAL NOTES

  if (invoice.notes) {
    ensureSpace(20);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(primary);
    doc.text("Additional notes", margin, y);

    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(muted);

    const notes = doc.splitTextToSize(
      invoice.notes,
      contentWidth,
    );

    notes.forEach((line) => {
      ensureSpace(6);
      doc.text(line, margin, y);
      y += 5;
    });

    y += 10;
  }

  // THANK YOU MESSAGE

  ensureSpace(12);

  doc.setFontSize(11);
  doc.setTextColor(primary);
  doc.text("Thank you for your business.", margin, y);

  // PAGE FOOTERS

  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    doc.setDrawColor("#cbd0d2");

    doc.line(
      margin,
      pageHeight - 18,
      rightEdge,
      pageHeight - 18,
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(muted);

    doc.text(
      "Generated with Ledgr.",
      margin,
      pageHeight - 11,
    );

    doc.text(
      `Page ${page} of ${totalPages}`,
      rightEdge,
      pageHeight - 11,
      { align: "right" },
    );
  }

  // DOWNLOAD PDF

  doc.save(`${invoice.invoiceNumber}.pdf`);
}