import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import {
  transactionLabels,
  formatDate,
} from "./transactionUtils";

// DRAW LEDGR LOGO

function drawLedgrLogo(doc, x, y, size) {
  const scale = size / 68;

  function point(px, py) {
    return {
      x: x + (px - 18) * scale,
      y: y + (py - 16) * scale,
    };
  }

  const paths = [
    [
      [28, 26],
      [28, 74],
      [72, 74],
      [72, 58],
      [44, 58],
      [44, 26],
    ],
    [
      [53, 26],
      [72, 26],
      [72, 48],
      [53, 48],
    ],
  ];

  doc.setFillColor(48, 55, 64);

  paths.forEach((path) => {
    const firstPoint = point(...path[0]);

    doc.moveTo(firstPoint.x, firstPoint.y);

    path.slice(1).forEach(([px, py]) => {
      const nextPoint = point(px, py);

      doc.lineTo(nextPoint.x, nextPoint.y);
    });

    doc.close();
    doc.fill();
  });

  // LEDGR WORDMARK

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(48, 55, 64);

  doc.text(
    "ledgr.",
    x + 64 * scale + 2,
    y + size / 2,
    { baseline: "middle" },
  );
}

// FORMAT PDF CURRENCY

function formatPdfCurrency(amount) {
  return `NGN ${Number(amount).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// FORMAT STATEMENT PERIOD

function formatPeriodDate(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(
    "en-NG",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    },
  );
}

// GET TRANSACTION DESCRIPTION

function getDescription(transaction) {
  const label =
    transactionLabels[transaction.transactionType] ||
    transaction.type;

  const recipient =
    transaction.recipientName || transaction.recipient;

  const sender =
    transaction.senderName || transaction.sender;

  const narration = transaction.narration?.trim() || "";

  const description = [label];

  if (recipient) {
    description.push(`To: ${recipient}`);
  } else if (sender) {
    description.push(`From: ${sender}`);
  }

  if (narration) {
    description.push(`Narration: ${narration}`);
  }

  return description.join("\n");
}

// DOWNLOAD ACCOUNT STATEMENT

export function downloadStatementPdf(statement) {
  if (!statement) {
    throw new Error("No statement available");
  }

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 14;

  const colors = {
    primary: [48, 55, 64],
    text: [32, 38, 46],
    muted: [80, 91, 104],
    light: [235, 239, 244],
    border: [210, 216, 224],
    white: [255, 255, 255],
  };

  // DOCUMENT BRANDING

  doc.setProperties({
    title: "Ledgr Account Statement",
    subject: "Account statement",
    author: "Ledgr",
    creator: "Ledgr",
  });

  drawLedgrLogo(doc, margin, 13, 14);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...colors.primary);

  doc.text(
    "Account statement",
    pageWidth - margin,
    20,
    { align: "right" },
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...colors.muted);

  doc.text(
    `${formatPeriodDate(statement.startDate)} - ${formatPeriodDate(
      statement.endDate,
    )}`,
    pageWidth - margin,
    27,
    { align: "right" },
  );

  doc.setDrawColor(...colors.border);
  doc.line(margin, 34, pageWidth - margin, 34);

  // ACCOUNT INFORMATION

  autoTable(doc, {
    startY: 40,
    margin: {
      left: margin,
      right: margin,
    },
    theme: "plain",
    body: [
      [
        "Account name",
        statement.accountName,
        "Account number",
        statement.accountNumber,
      ],
      [
        "Account type",
        statement.accountType === "business"
          ? "Business account"
          : "Personal account",
        "Currency",
        "Nigerian Naira (NGN)",
      ],
      [
        "Generated on",
        formatDate(statement.generatedAt),
        "Total transactions",
        String(statement.transactionCount),
      ],
    ],
    styles: {
      fontSize: 10,
      cellPadding: 3,
      textColor: colors.text,
      overflow: "linebreak",
    },
    columnStyles: {
      0: {
        fontStyle: "bold",
        cellWidth: 35,
      },
      1: {
        cellWidth: 100,
      },
      2: {
        fontStyle: "bold",
        cellWidth: 40,
      },
      3: {
        cellWidth: "auto",
      },
    },
  });

  // STATEMENT SUMMARY

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    margin: {
      left: margin,
      right: margin,
    },
    theme: "grid",
    head: [
      [
        "Opening balance",
        "Total credits",
        "Total debits",
        "Total fees",
        "Closing balance",
      ],
    ],
    body: [
      [
        formatPdfCurrency(statement.openingBalance),
        formatPdfCurrency(statement.totalCredits),
        formatPdfCurrency(statement.totalDebits),
        formatPdfCurrency(statement.totalFees),
        formatPdfCurrency(statement.closingBalance),
      ],
    ],
    styles: {
      fontSize: 10,
      cellPadding: 5,
      halign: "center",
      lineColor: colors.border,
      textColor: colors.text,
    },
    headStyles: {
      fillColor: colors.light,
      textColor: colors.primary,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontStyle: "bold",
    },
  });

  // TRANSACTION ROWS

  const transactionRows = statement.transactions.map(
    (transaction) => [
      formatDate(transaction.date),
      getDescription(transaction),
      transaction.credit > 0
        ? formatPdfCurrency(transaction.credit)
        : "-",
      transaction.debit > 0
        ? formatPdfCurrency(transaction.debit)
        : "-",
      transaction.fee > 0
        ? formatPdfCurrency(transaction.fee)
        : "-",
      formatPdfCurrency(transaction.runningBalance),
    ],
  );

  const openingRow = [
    formatPeriodDate(statement.startDate),
    "Opening balance",
    "-",
    "-",
    "-",
    formatPdfCurrency(statement.openingBalance),
  ];

  const closingRow = [
    formatPeriodDate(statement.endDate),
    "Closing balance",
    "-",
    "-",
    "-",
    formatPdfCurrency(statement.closingBalance),
  ];

  const statementRows = [
    openingRow,
    ...transactionRows,
    closingRow,
  ];

  // TRANSACTION TABLE

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 10,
    margin: {
      top: 16,
      bottom: 22,
      left: margin,
      right: margin,
    },
    theme: "grid",
    head: [
      [
        "Date",
        "Description",
        "Credit",
        "Debit",
        "Fee",
        "Balance",
      ],
    ],
    body: statementRows,
    showHead: "everyPage",
    rowPageBreak: "avoid",
    styles: {
      fontSize: 9,
      cellPadding: 4,
      overflow: "linebreak",
      valign: "middle",
      lineColor: colors.border,
      lineWidth: 0.15,
      textColor: colors.text,
    },
    headStyles: {
      fillColor: colors.primary,
      textColor: colors.white,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 249, 251],
    },
    columnStyles: {
      0: {
        cellWidth: 42,
      },
      1: {
        cellWidth: "auto",
      },
      2: {
        cellWidth: 42,
        halign: "right",
      },
      3: {
        cellWidth: 42,
        halign: "right",
      },
      4: {
        cellWidth: 28,
        halign: "right",
      },
      5: {
        cellWidth: 48,
        halign: "right",
      },
    },

    didParseCell(data) {
      if (data.section !== "body") return;

      const isOpeningRow = data.row.index === 0;

      const isClosingRow =
        data.row.index === statementRows.length - 1;

      if (isOpeningRow || isClosingRow) {
        data.cell.styles.fillColor = colors.light;
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  // PAGE FOOTERS

  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    doc.setDrawColor(...colors.border);

    doc.line(
      margin,
      pageHeight - 17,
      pageWidth - margin,
      pageHeight - 17,
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...colors.muted);

    doc.text(
      "Ledgr - Electronically generated statement for demonstration purposes.",
      margin,
      pageHeight - 11,
    );

    doc.text(
      `Page ${page} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 11,
      { align: "right" },
    );
  }

  // SAVE PDF

  const filename =
    `Ledgr-Statement-${statement.accountNumber}-` +
    `${statement.startDate}-to-${statement.endDate}.pdf`;

  doc.save(filename);
}