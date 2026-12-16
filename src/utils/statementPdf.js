import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import {
  transactionLabels,
  formatDate,
} from "./transactionUtils";

import { registerPdfFonts } from "./pdfFonts";

// LEDGR DESIGN SYSTEM

const COLORS = {
  primary: [22, 69, 29],
  text: [20, 20, 20],
  muted: [115, 115, 115],
  surface: [237, 243, 233],
  border: [229, 229, 229],
  white: [255, 255, 255],
};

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

  doc.setFillColor(...COLORS.primary);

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

  doc.setFont("Manrope", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.primary);

  doc.text(
    "ledgr.",
    x + 64 * scale + 2,
    y + size / 2,
    { baseline: "middle" },
  );
}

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

// FORMAT PDF CURRENCY

function formatPdfCurrency(amount, symbol) {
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
    align = "right",
    color = COLORS.text,
    maxWidth = Infinity,
  } = {},
) {
  const value = formatPdfCurrency(amount, symbol);

  doc.setFont("Manrope", fontStyle);
  doc.setFontSize(fontSize);

  const textWidth = doc.getTextWidth(value);

  if (textWidth > maxWidth) {
    fontSize *= maxWidth / textWidth;

    doc.setFontSize(fontSize);
  }

  doc.setTextColor(...color);

  doc.text(value, x, y, { align });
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

  const narration =
    transaction.narration?.trim() || "";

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

export async function downloadStatementPdf(statement) {
  if (!statement) {
    throw new Error("No statement available");
  }

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // REGISTER PDF FONTS

  await registerPdfFonts(doc);

  const currencySymbol = getCurrencySymbol(doc);

  const pageWidth =
    doc.internal.pageSize.getWidth();

  const pageHeight =
    doc.internal.pageSize.getHeight();

  const margin = 14;
  const rightEdge = pageWidth - margin;
  const contentWidth = pageWidth - margin * 2;

  // DOCUMENT BRANDING

  doc.setProperties({
    title: "Ledgr Account Statement",
    subject: "Account statement",
    author: "Ledgr",
    creator: "Ledgr",
  });

  drawLedgrLogo(doc, margin, 13, 14);

  doc.setFont("Manrope", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.primary);

  doc.text(
    "Account statement",
    rightEdge,
    20,
    { align: "right" },
  );

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);

  doc.text(
    `${formatPeriodDate(statement.startDate)} - ${formatPeriodDate(
      statement.endDate,
    )}`,
    rightEdge,
    27,
    { align: "right" },
  );

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);

  doc.line(margin, 34, rightEdge, 34);

  // ACCOUNT INFORMATION

  autoTable(doc, {
    startY: 40,

    margin: {
      top: 16,
      bottom: 22,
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
      font: "Manrope",
      fontStyle: "normal",
      fontSize: 10,
      cellPadding: 3,
      textColor: COLORS.text,
      overflow: "linebreak",
      valign: "middle",
    },

    columnStyles: {
      0: {
        cellWidth: 35,
        textColor: COLORS.muted,
      },
      1: {
        cellWidth: 100,
        fontStyle: "bold",
      },
      2: {
        cellWidth: 40,
        textColor: COLORS.muted,
      },
      3: {
        cellWidth: "auto",
        fontStyle: "bold",
      },
    },

    rowPageBreak: "avoid",
  });

  // STATEMENT SUMMARY

  const summaryItems = [
    {
      label: "Opening balance",
      amount: statement.openingBalance,
    },
    {
      label: "Total credits",
      amount: statement.totalCredits,
    },
    {
      label: "Total debits",
      amount: statement.totalDebits,
    },
    {
      label: "Total fees",
      amount: statement.totalFees,
    },
    {
      label: "Closing balance",
      amount: statement.closingBalance,
    },
  ];

  const summaryY = doc.lastAutoTable.finalY + 7;
  const summaryHeight = 28;
  const summaryGap = 3;

  const summaryWidth =
    (contentWidth - summaryGap * 4) / 5;

  summaryItems.forEach((item, index) => {
    const x =
      margin + index * (summaryWidth + summaryGap);

    const centerX = x + summaryWidth / 2;

    const isClosingBalance =
      index === summaryItems.length - 1;

    // SUMMARY CARD BACKGROUND

    doc.setFillColor(
      ...(isClosingBalance
        ? COLORS.primary
        : COLORS.surface),
    );

    doc.roundedRect(
      x,
      summaryY,
      summaryWidth,
      summaryHeight,
      3,
      3,
      "F",
    );

    // SUMMARY LABEL

    doc.setFont("Manrope", "normal");
    doc.setFontSize(10);

    doc.setTextColor(
      ...(isClosingBalance
        ? COLORS.white
        : COLORS.muted),
    );

    doc.text(
      item.label,
      centerX,
      summaryY + 9,
      { align: "center" },
    );

    // SUMMARY AMOUNT

    drawCurrency(
      doc,
      item.amount,
      centerX,
      summaryY + 20,
      {
        symbol: currencySymbol,
        fontSize: 13,
        fontStyle: "bold",
        align: "center",
        maxWidth: summaryWidth - 10,
        color: isClosingBalance
          ? COLORS.white
          : COLORS.text,
      },
    );
  });

  // TRANSACTION ROWS

  const transactionRows = statement.transactions.map(
    (transaction) => [
      formatDate(transaction.date),
      getDescription(transaction),

      transaction.credit > 0
        ? transaction.credit
        : null,

      transaction.debit > 0
        ? transaction.debit
        : null,

      transaction.fee > 0
        ? transaction.fee
        : null,

      transaction.runningBalance,
    ],
  );

  const openingRow = [
    formatPeriodDate(statement.startDate),
    "Opening balance",
    null,
    null,
    null,
    statement.openingBalance,
  ];

  const closingRow = [
    formatPeriodDate(statement.endDate),
    "Closing balance",
    null,
    null,
    null,
    statement.closingBalance,
  ];

  const statementRows = [
    openingRow,
    ...transactionRows,
    closingRow,
  ];

  // TABLE COLUMN WIDTHS

  const columnWidths = {
    0: 42,
    2: 42,
    3: 42,
    4: 28,
    5: 48,
  };

  // TRANSACTION TABLE

  autoTable(doc, {
    startY: summaryY + summaryHeight + 10,

    margin: {
      top: 16,
      bottom: 22,
      left: margin,
      right: margin,
    },

    theme: "plain",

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

    body: statementRows.map((row) =>
      row.map((value, index) => {
        if (index < 2) return value;

        return value === null ||
          value === undefined
          ? "-"
          : formatPdfCurrency(value, currencySymbol);
      }),
    ),

    showHead: "everyPage",
    rowPageBreak: "avoid",

    styles: {
      font: "Manrope",
      fontStyle: "normal",
      fontSize: 9,
      cellPadding: 4,
      overflow: "linebreak",
      valign: "middle",
      lineWidth: 0,
      textColor: COLORS.text,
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
        cellWidth: columnWidths[0],
      },
      1: {
        cellWidth: "auto",
      },
      2: {
        cellWidth: columnWidths[2],
        halign: "right",
      },
      3: {
        cellWidth: columnWidths[3],
        halign: "right",
      },
      4: {
        cellWidth: columnWidths[4],
        halign: "right",
      },
      5: {
        cellWidth: columnWidths[5],
        halign: "right",
        fontStyle: "bold",
      },
    },

    didParseCell(data) {
      if (data.section === "head") {
        if (data.column.index >= 2) {
          data.cell.styles.halign = "right";
        }

        return;
      }

      if (data.section !== "body") return;

      const isOpeningRow =
        data.row.index === 0;

      const isClosingRow =
        data.row.index === statementRows.length - 1;

      const isBalanceRow =
        isOpeningRow || isClosingRow;

      // HIGHLIGHT OPENING AND CLOSING BALANCES

      if (isBalanceRow) {
        data.cell.styles.fillColor = COLORS.surface;
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.textColor = COLORS.primary;
      }

      // FIT MONETARY VALUES WITHIN TABLE CELLS

      if (data.column.index >= 2) {
        const amount =
          statementRows[data.row.index]?.[
            data.column.index
          ];

        if (
          amount === null ||
          amount === undefined
        ) {
          return;
        }

        const fontStyle =
          isBalanceRow || data.column.index === 5
            ? "bold"
            : "normal";

        const formattedAmount = formatPdfCurrency(
          amount,
          currencySymbol,
        );

        const availableWidth =
          columnWidths[data.column.index] - 8;

        doc.setFont("Manrope", fontStyle);

        let fontSize = 9;

        doc.setFontSize(fontSize);

        const textWidth =
          doc.getTextWidth(formattedAmount);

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

      // SUBTLE ROW SEPARATOR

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

  // PAGE FOOTERS

  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.3);

    doc.line(
      margin,
      pageHeight - 17,
      rightEdge,
      pageHeight - 17,
    );

    doc.setFont("Manrope", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);

    doc.text(
      "Ledgr - Electronically generated statement for demonstration purposes.",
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

  // SAVE PDF

  const filename =
    `Ledgr-Statement-${statement.accountNumber}-` +
    `${statement.startDate}-to-${statement.endDate}.pdf`;

  doc.save(filename);
}