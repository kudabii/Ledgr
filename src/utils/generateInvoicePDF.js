import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

import { registerPdfFonts } from "./pdfFonts";

// LEDGR DESIGN SYSTEM

const COLORS = {
  primary: [22, 69, 29],
  text: [20, 20, 20],
  muted: [115, 115, 115],
  success: [22, 121, 75],
  warning: [146, 80, 14],
  error: [180, 35, 54],
  surface: [237, 243, 233],
  border: [229, 229, 229],
  white: [255, 255, 255],
};

// CHECK CURRENCY SUPPORT

function getCurrencySymbol(doc) {
  const supportsNaira = ["normal", "bold"].every(
    (fontStyle) => {
      doc.setFont("Manrope", fontStyle);

      const metadata = doc.getFont().metadata;

      if (
        typeof metadata?.characterToGlyph !== "function"
      ) {
        return false;
      }

      const glyph = metadata.characterToGlyph(
        "₦".charCodeAt(0),
      );

      return Number.isInteger(glyph) && glyph > 0;
    },
  );

  doc.setFont("Manrope", "normal");

  return supportsNaira ? "₦" : "NGN";
}

// FORMAT CURRENCY

function formatCurrency(amount, symbol) {
  const value = Number(amount);

  const formattedAmount = Math.abs(value).toLocaleString(
    "en-NG",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );

  return `${value < 0 ? "-" : ""}${symbol} ${formattedAmount}`;
}

// DRAW CURRENCY AMOUNT

function drawCurrency(
  doc,
  amount,
  x,
  y,
  {
    symbol = "NGN",
    fontSize = 10,
    fontStyle = "normal",
    color = COLORS.text,
    maxWidth = Infinity,
  } = {},
) {
  const value = formatCurrency(amount, symbol);

  doc.setFont("Manrope", fontStyle);
  doc.setFontSize(fontSize);

  const textWidth = doc.getTextWidth(value);

  if (textWidth > maxWidth) {
    fontSize *= maxWidth / textWidth;

    doc.setFontSize(fontSize);
  }

  doc.setTextColor(...color);

  doc.text(value, x, y, {
    align: "right",
  });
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

// DRAW LEDGR LOGO

function drawLogo(doc, x, y) {
  doc.setFillColor(...COLORS.primary);

  doc.rect(x, y, 3, 10, "F");
  doc.rect(x + 3, y + 7, 6, 3, "F");
  doc.rect(x + 5, y, 4, 4.5, "F");

  doc.setFont("Manrope", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.primary);

  doc.text("ledgr.", x + 12, y + 7);
}

// GENERATE INVOICE PDF

export default async function generateInvoicePDF(
  invoice,
  account,
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // REGISTER PDF FONTS

  await registerPdfFonts(doc);

  const currencySymbol = getCurrencySymbol(doc);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 18;
  const rightEdge = pageWidth - margin;
  const contentWidth = pageWidth - margin * 2;

  let y = 18;

  doc.setProperties({
    title: `Invoice ${invoice.invoiceNumber}`,
    author: "Ledgr",
    subject: "Business invoice",
  });

  // CHECK AVAILABLE PAGE SPACE

  function ensureSpace(height) {
    if (y + height > pageHeight - 24) {
      doc.addPage();
      y = 22;
    }
  }

  // INVOICE HEADER

  drawLogo(doc, margin, y);

  doc.setFont("Manrope", "bold");
  doc.setFontSize(22);
  doc.setTextColor(...COLORS.primary);

  doc.text("Invoice", rightEdge, y + 7, {
    align: "right",
  });

  y += 20;

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);

  doc.text("Issued by", margin, y);

  doc.text(
    String(invoice.invoiceNumber),
    rightEdge,
    y,
    { align: "right" },
  );

  y += 7;

  doc.setFont("Manrope", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...COLORS.text);

  const businessLines = doc.splitTextToSize(
    invoice.businessName,
    contentWidth * 0.55,
  );

  doc.text(businessLines, margin, y);

  // INVOICE STATUS

  const statusColors = {
    paid: COLORS.success,
    pending: COLORS.warning,
    overdue: COLORS.error,
    cancelled: COLORS.muted,
  };

  const statusLabels = {
    paid: "Paid",
    pending: "Pending payment",
    overdue: "Overdue",
    cancelled: "Cancelled",
  };

  doc.setFont("Manrope", "bold");
  doc.setFontSize(10);

  doc.setTextColor(
    ...(statusColors[invoice.status] || COLORS.muted),
  );

  doc.text(
    statusLabels[invoice.status] || invoice.status,
    rightEdge,
    y,
    { align: "right" },
  );

  y += Math.max(businessLines.length * 6, 8) + 6;

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);

  doc.line(margin, y, rightEdge, y);

  y += 12;

  // BILLING INFORMATION

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);

  doc.text("Bill to", margin, y);

  doc.text("Issue date", rightEdge - 55, y);

  doc.setTextColor(...COLORS.text);

  doc.text(
    formatDate(invoice.issueDate),
    rightEdge,
    y,
    { align: "right" },
  );

  y += 8;

  doc.setFont("Manrope", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.text);

  const customerLines = doc.splitTextToSize(
    invoice.customerName,
    contentWidth * 0.5,
  );

  doc.text(customerLines, margin, y);

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);

  doc.text("Due date", rightEdge - 55, y);

  doc.setTextColor(...COLORS.text);

  doc.text(
    formatDate(invoice.dueDate),
    rightEdge,
    y,
    { align: "right" },
  );

  y += customerLines.length * 6 + 2;

  if (invoice.customerEmail) {
    doc.setTextColor(...COLORS.muted);

    const emailLines = doc.splitTextToSize(
      invoice.customerEmail,
      contentWidth * 0.5,
    );

    doc.text(emailLines, margin, y);

    y += emailLines.length * 5;
  }

  y += 10;

  // INVOICE ITEMS TABLE

  autoTable(doc, {
    startY: y,

    head: [
      ["Description", "Qty", "Unit price", "Amount"],
    ],

    body: invoice.items.map((item) => [
      item.description,
      item.quantity,
      formatCurrency(item.unitPrice, currencySymbol),
      formatCurrency(item.total, currencySymbol),
    ]),

    margin: {
      top: 18,
      bottom: 24,
      left: margin,
      right: margin,
    },

    theme: "plain",

    showHead: "everyPage",

    styles: {
      font: "Manrope",
      fontStyle: "normal",
      fontSize: 10,

      cellPadding: {
        top: 4,
        right: 4,
        bottom: 4,
        left: 4,
      },

      textColor: COLORS.text,
      overflow: "linebreak",
      valign: "middle",
    },

    headStyles: {
      font: "Manrope",
      fillColor: COLORS.primary,
      textColor: COLORS.white,
      fontStyle: "bold",
    },

    bodyStyles: {
      fillColor: COLORS.white,
    },

    columnStyles: {
      0: {
        cellWidth: "auto",
      },

      1: {
        cellWidth: 15,
        halign: "center",
      },

      2: {
        cellWidth: 40,
        halign: "right",
      },

      3: {
        cellWidth: 40,
        halign: "right",
        fontStyle: "bold",
      },
    },

    rowPageBreak: "avoid",

    didParseCell(data) {
      if (data.section === "head") {
        if (data.column.index === 1) {
          data.cell.styles.halign = "center";
        }

        if (data.column.index >= 2) {
          data.cell.styles.halign = "right";
        }

        return;
      }

      if (data.section !== "body") return;

      // FIT MONETARY VALUES WITHIN TABLE CELLS

      if (
        data.column.index === 2 ||
        data.column.index === 3
      ) {
        const fontStyle =
          data.column.index === 3
            ? "bold"
            : "normal";

        const value = data.cell.text.join(" ");

        const availableWidth = 32;

        doc.setFont("Manrope", fontStyle);

        let fontSize = 10;

        doc.setFontSize(fontSize);

        const textWidth = doc.getTextWidth(value);

        if (textWidth > availableWidth) {
          fontSize *= availableWidth / textWidth;
        }

        data.cell.styles.fontSize = fontSize;
        data.cell.styles.fontStyle = fontStyle;
        data.cell.styles.halign = "right";
      }
    },

    didDrawCell(data) {
      if (data.section !== "body") return;

      doc.setDrawColor(...COLORS.border);
      doc.setLineWidth(0.2);

      doc.line(
        data.cell.x,
        data.cell.y + data.cell.height,
        data.cell.x + data.cell.width,
        data.cell.y + data.cell.height,
      );
    },
  });

  y = doc.lastAutoTable.finalY + 12;

  // INVOICE TOTALS

  ensureSpace(42);

  const amountDue = ["paid", "cancelled"].includes(
    invoice.status,
  )
    ? 0
    : invoice.total;

  doc.setFont("Manrope", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.muted);

  doc.text("Subtotal", rightEdge - 85, y);

  drawCurrency(
    doc,
    invoice.total,
    rightEdge,
    y,
    {
      symbol: currencySymbol,
      fontSize: 11,
      color: COLORS.muted,
      maxWidth: 50,
    },
  );

  y += 9;

  doc.setFont("Manrope", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.text);

  doc.text("Total amount", rightEdge - 85, y);

  drawCurrency(
    doc,
    invoice.total,
    rightEdge,
    y,
    {
      symbol: currencySymbol,
      fontSize: 11,
      fontStyle: "bold",
      maxWidth: 50,
    },
  );

  y += 6;

  // AMOUNT DUE CARD

  doc.setFillColor(...COLORS.surface);

  doc.roundedRect(
    rightEdge - 90,
    y,
    90,
    16,
    3,
    3,
    "F",
  );

  doc.setFont("Manrope", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.primary);

  doc.text(
    "Amount due",
    rightEdge - 85,
    y + 10,
  );

  drawCurrency(
    doc,
    amountDue,
    rightEdge - 5,
    y + 10,
    {
      symbol: currencySymbol,
      fontSize: 12,
      fontStyle: "bold",
      color: COLORS.primary,
      maxWidth: 48,
    },
  );

  y += 28;

  // PAYMENT INFORMATION

  if (["pending", "overdue"].includes(invoice.status)) {
    const paymentFields = [
      ["Bank name", "Ledgr"],
      ["Account name", account.name],
      ["Account number", account.accountNumber],
      ["Payment reference", invoice.invoiceNumber],
    ];

    ensureSpace(22);

    doc.setFont("Manrope", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.primary);

    doc.text("Payment details", margin, y);

    y += 9;

    paymentFields.forEach(([label, value]) => {
      doc.setFontSize(10);
      doc.setFont("Manrope", "bold");

      const lines = doc.splitTextToSize(
        String(value),
        contentWidth - 45,
      );

      ensureSpace(lines.length * 5 + 4);

      doc.setFont("Manrope", "normal");
      doc.setTextColor(...COLORS.muted);

      doc.text(label, margin, y);

      doc.setFont("Manrope", "bold");
      doc.setTextColor(...COLORS.text);

      doc.text(lines, margin + 45, y);

      y += lines.length * 5 + 4;
    });

    // PAYMENT INSTRUCTIONS

    doc.setFont("Manrope", "normal");
    doc.setFontSize(10);

    const instructions = doc.splitTextToSize(
      "Please include the invoice number as your transaction narration when making payment.",
      contentWidth - 10,
    );

    const instructionsHeight =
      instructions.length * 5 + 10;

    ensureSpace(instructionsHeight + 6);

    doc.setFillColor(...COLORS.surface);

    doc.roundedRect(
      margin,
      y,
      contentWidth,
      instructionsHeight,
      3,
      3,
      "F",
    );

    doc.setTextColor(...COLORS.primary);

    doc.text(
      instructions,
      margin + 5,
      y + 7,
    );

    y += instructionsHeight + 12;
  }

  // ADDITIONAL NOTES

  if (invoice.notes) {
    ensureSpace(20);

    doc.setFont("Manrope", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.primary);

    doc.text("Additional notes", margin, y);

    y += 8;

    doc.setFont("Manrope", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.muted);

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

  doc.setFont("Manrope", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.primary);

  doc.text(
    "Thank you for your business.",
    margin,
    y,
  );

  // PAGE FOOTERS

  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.3);

    doc.line(
      margin,
      pageHeight - 18,
      rightEdge,
      pageHeight - 18,
    );

    doc.setFont("Manrope", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);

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