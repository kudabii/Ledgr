import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import { registerPdfFonts } from "./pdfFonts";

const COLORS = {
  primary: [22, 69, 29],
  text: [20, 20, 20],
  muted: [115, 115, 115],
  light: [237, 243, 233],
  border: [215, 225, 210],
  white: [255, 255, 255],
};

// FORMAT DATE

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

// CHECK NAIRA FONT SUPPORT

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

// DRAW LEDGR BRAND

function drawLogo(doc, x, y) {
  doc.setFillColor(...COLORS.primary);

  doc.rect(x, y, 3, 9, "F");
  doc.rect(x + 3, y + 6, 5.25, 3, "F");
  doc.rect(x + 4.7, y, 3.55, 4.1, "F");

  doc.setFont("Manrope", "bold");
  doc.setFontSize(19);
  doc.setTextColor(...COLORS.primary);

  doc.text("ledgr.", x + 11, y + 7);
}

// GENERATE BULK PAYMENT RECEIPT

export async function generateBulkPaymentPDF(batch) {
  if (!batch) {
    throw new Error("Payment batch is required.");
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // REGISTER CUSTOM FONTS

  await registerPdfFonts(doc);

  const currencySymbol = getCurrencySymbol(doc);

  // FORMAT CURRENCY

  function formatAmount(amount) {
    const value = Number(amount);

    const formattedAmount = Math.abs(value).toLocaleString(
      "en-NG",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      },
    );

    return `${value < 0 ? "-" : ""}${currencySymbol} ${formattedAmount}`;
  }

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  const reference = `BP-${batch.id
    .slice(0, 8)
    .toUpperCase()}`;

  // DOCUMENT PROPERTIES

  doc.setProperties({
    title: `Ledgr Bulk Payment Receipt - ${reference}`,
    subject: "Bulk Payment Receipt",
    author: "Ledgr",
    creator: "Ledgr",
  });

  // BRAND HEADER

  drawLogo(doc, margin, 13);

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);

  doc.text(
    "Bulk Payment Receipt",
    pageWidth - margin,
    19,
    { align: "right" },
  );

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.25);

  doc.line(
    margin,
    28,
    pageWidth - margin,
    28,
  );

  // PAYMENT STATUS

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.primary);

  doc.text(
    "Bulk Payment Successful",
    pageWidth / 2,
    38,
    { align: "center" },
  );

  // TOTAL AMOUNT DEBITED

  doc.setFont("Manrope", "bold");
  doc.setFontSize(24);
  doc.setTextColor(...COLORS.text);

  const formattedTotal = formatAmount(batch.totalDebit);

  let amountFontSize = 24;

  while (
    doc.getTextWidth(formattedTotal) > contentWidth &&
    amountFontSize > 12
  ) {
    amountFontSize -= 0.5;
    doc.setFontSize(amountFontSize);
  }

  doc.text(
    formattedTotal,
    pageWidth / 2,
    49,
    { align: "center" },
  );

  doc.setFont("Manrope", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);

  doc.text(
    "Total amount debited from your account",
    pageWidth / 2,
    57,
    { align: "center" },
  );

  // BATCH INFORMATION

  const summaryRows = [
    ["Batch Reference", reference],
    ["Date and Time", formatDate(batch.date)],
    ["Status", "Completed"],
    ["Total Payments", String(batch.paymentCount)],
    ["Total Amount", formatAmount(batch.totalAmount)],
    ["Transaction Fees", formatAmount(batch.totalFees)],
  ];

  const summaryY = 64;
  const rowHeight = 7;

  const summaryHeight =
    summaryRows.length * rowHeight + 6;

  doc.setFillColor(...COLORS.light);

  doc.roundedRect(
    margin,
    summaryY,
    contentWidth,
    summaryHeight,
    3,
    3,
    "F",
  );

  summaryRows.forEach(([label, value], index) => {
    const y = summaryY + 7 + index * rowHeight;

    doc.setFont("Manrope", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);

    doc.text(label, margin + 5, y);

    doc.setFont(
      "Manrope",
      label === "Status" ? "bold" : "normal",
    );

    doc.setFontSize(9.5);

    doc.setTextColor(
      ...(label === "Status"
        ? COLORS.primary
        : COLORS.text),
    );

    doc.text(
      value,
      pageWidth - margin - 5,
      y,
      { align: "right" },
    );
  });

  // TOTAL DEDUCTION

  const totalY = summaryY + summaryHeight + 3;

  doc.setFillColor(...COLORS.primary);

  doc.roundedRect(
    margin,
    totalY,
    contentWidth,
    12,
    2,
    2,
    "F",
  );

  doc.setFont("Manrope", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.white);

  doc.text(
    "Total Deduction",
    margin + 5,
    totalY + 7.7,
  );

  doc.setFontSize(12);

  const deductionAmount = formatAmount(batch.totalDebit);

  let deductionFontSize = 12;

  while (
    doc.getTextWidth(deductionAmount) > 90 &&
    deductionFontSize > 7
  ) {
    deductionFontSize -= 0.25;
    doc.setFontSize(deductionFontSize);
  }

  doc.text(
    deductionAmount,
    pageWidth - margin - 5,
    totalY + 7.7,
    { align: "right" },
  );

  // INDIVIDUAL PAYMENTS

  const paymentsStartY = totalY + 23;

  doc.setFont("Manrope", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.primary);

  doc.text(
    "Individual Payments",
    margin,
    paymentsStartY,
  );

  doc.setFont("Manrope", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);

  doc.text(
    `${batch.paymentCount} recipients`,
    pageWidth - margin,
    paymentsStartY,
    { align: "right" },
  );

  // BUILD PAYMENT ROWS

  const paymentRows = batch.payments.flatMap(
    (payment, index) => [
      [
        String(index + 1),

        `${payment.recipient}\n${payment.recipientNumber} · Ledgr`,

        payment.narration || "—",

        formatAmount(payment.amount),

        formatAmount(payment.fee),
      ],

      [
        {
          content: `Transaction reference: ${payment.id}`,
          colSpan: 5,

          styles: {
            font: "Manrope",
            fontSize: 8,
            fontStyle: "normal",
            textColor: COLORS.muted,
            fillColor: COLORS.light,

            cellPadding: {
              top: 2.5,
              bottom: 2.5,
              left: 5,
              right: 5,
            },
          },
        },
      ],
    ],
  );

  // PAYMENTS TABLE

  autoTable(doc, {
    startY: paymentsStartY + 5,

    margin: {
      top: 22,
      left: margin,
      right: margin,
      bottom: 24,
    },

    head: [
      [
        "#",
        "Recipient",
        "Narration",
        "Amount",
        "Fee",
      ],
    ],

    body: paymentRows,

    theme: "plain",

    showHead: "everyPage",

    rowPageBreak: "avoid",

    styles: {
      font: "Manrope",
      fontStyle: "normal",
      fontSize: 9,
      cellPadding: 3.5,
      textColor: COLORS.text,
      valign: "middle",
      overflow: "linebreak",
      lineWidth: 0,
    },

    headStyles: {
      font: "Manrope",
      fontStyle: "bold",
      fontSize: 9,
      fillColor: COLORS.primary,
      textColor: COLORS.white,
      cellPadding: 3.5,
    },

    columnStyles: {
      0: {
        cellWidth: 9,
        halign: "center",
      },

      1: {
        cellWidth: 57,
      },

      2: {
        cellWidth: 47,
      },

      3: {
        cellWidth: 40,
        halign: "right",
        fontStyle: "bold",
      },

      4: {
        cellWidth: 27,
        halign: "right",
      },
    },

    didParseCell(data) {
      // ALIGN NUMERIC HEADINGS

      if (
        data.section === "head" &&
        data.column.index >= 3
      ) {
        data.cell.styles.halign = "right";
      }

      // FIT LONG CURRENCY VALUES

      if (
        data.section === "body" &&
        data.cell.colSpan === 1 &&
        data.column.index >= 3
      ) {
        const availableWidth =
          data.column.index === 3 ? 33 : 20;

        doc.setFont(
          "Manrope",
          data.column.index === 3
            ? "bold"
            : "normal",
        );

        let fontSize = 9;

        doc.setFontSize(fontSize);

        const value = data.cell.text.join(" ");

        while (
          doc.getTextWidth(value) > availableWidth &&
          fontSize > 6
        ) {
          fontSize -= 0.25;
          doc.setFontSize(fontSize);
        }

        data.cell.styles.fontSize = fontSize;
      }
    },
  });

  // DOCUMENT FOOTER

  const pageCount = doc.getNumberOfPages();
  const finalY = doc.lastAutoTable.finalY;

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    const isLastPage = page === pageCount;

    const footerY = isLastPage
      ? Math.min(finalY + 12, pageHeight - 18)
      : pageHeight - 18;

    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.25);

    doc.line(
      margin,
      footerY,
      pageWidth - margin,
      footerY,
    );

    doc.setFont("Manrope", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.primary);

    doc.text(
      "ledgr. | Banking Simulation",
      margin,
      footerY + 5,
    );

    doc.setFont("Manrope", "normal");
    doc.setTextColor(...COLORS.muted);

    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      footerY + 5,
      { align: "right" },
    );

    doc.setFontSize(7.5);

    doc.text(
      "This is a computer-generated receipt for demonstration purposes.",
      margin,
      footerY + 10,
    );
  }

  return doc;
}

// DOWNLOAD BULK PAYMENT RECEIPT

export async function downloadBulkPaymentReceipt(batch) {
  const doc = await generateBulkPaymentPDF(batch);

  const reference = batch.id
    .slice(0, 8)
    .toUpperCase();

  doc.save(
    `Ledgr-Bulk-Payment-BP-${reference}.pdf`,
  );
}