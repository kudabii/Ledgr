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
  success: [22, 121, 75],
  surface: [237, 243, 233],
  border: [229, 229, 229],
};

const PAGE_WIDTH = 148;
const PAGE_HEIGHT = 210;
const MARGIN = 12;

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

// DRAW LEDGR LOGO

function drawLogo(doc) {
  doc.setFillColor(...COLORS.primary);

  doc.rect(12, 12, 3, 10, "F");
  doc.rect(15, 19, 6, 3, "F");
  doc.rect(17, 12, 4, 4.5, "F");

  doc.setFont("Manrope", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.primary);

  doc.text("ledgr.", 24, 19);
}

// DRAW RECEIPT CONTENT

async function renderReceipt(
  transaction,
  height = PAGE_HEIGHT,
) {
  const doc = new jsPDF({
    orientation:
      height < PAGE_WIDTH ? "landscape" : "portrait",
    unit: "mm",
    format: [PAGE_WIDTH, height],
  });

  // REGISTER PDF FONTS

  await registerPdfFonts(doc);

  const currencySymbol = getCurrencySymbol(doc);

  function formatCurrency(amount) {
    return formatPdfCurrency(amount, currencySymbol);
  }

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = MARGIN;
  const contentWidth = pageWidth - margin * 2;
  const centerX = pageWidth / 2;

  const isCredit = transaction.type === "credit";
  const fee = transaction.fee ?? 0;

  const narration =
    transaction.narration?.trim() || "";

  const total =
    transaction.total ??
    (isCredit
      ? transaction.amount - fee
      : transaction.amount + fee);

  const partyName = isCredit
    ? transaction.senderName || transaction.sender
    : transaction.recipientName || transaction.recipient;

  const partyNumber = isCredit
    ? transaction.senderNumber
    : transaction.recipientNumber;

  const partyBank = isCredit
    ? transaction.senderBank
    : transaction.recipientBank;

  const transactionLabel =
    transactionLabels[transaction.transactionType] ||
    transaction.transactionType;

  doc.setProperties({
    title: "Ledgr Transaction Receipt",
    author: "Ledgr",
    subject: "Transaction receipt",
  });

  // BRANDING

  drawLogo(doc);

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);

  doc.text(
    "Transaction receipt",
    pageWidth - margin,
    18,
    { align: "right" },
  );

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);

  doc.line(
    margin,
    28,
    pageWidth - margin,
    28,
  );

  // TRANSACTION STATUS

  doc.setFont("Manrope", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.success);

  doc.text(
    "Transaction successful",
    centerX,
    40,
    { align: "center" },
  );

  // TRANSACTION AMOUNT

  const formattedTotal = formatCurrency(total);

  doc.setFont("Manrope", "bold");
  doc.setFontSize(24);
  doc.setTextColor(...COLORS.text);

  let amountFontSize = 24;

  while (
    doc.getTextWidth(formattedTotal) > contentWidth &&
    amountFontSize > 10
  ) {
    amountFontSize -= 0.5;
    doc.setFontSize(amountFontSize);
  }

  doc.text(
    formattedTotal,
    centerX,
    53,
    { align: "center" },
  );

  doc.setFont("Manrope", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);

  doc.text(
    `${transactionLabel} - ${
      isCredit ? "Credit" : "Debit"
    }`,
    centerX,
    62,
    { align: "center" },
  );

  let currentY = 70;

  // RECIPIENT OR SENDER CARD

  if (partyName || partyNumber || partyBank) {
    doc.setFont("Manrope", "bold");
    doc.setFontSize(12);

    const nameLines = partyName
      ? doc.splitTextToSize(
          String(partyName),
          contentWidth - 10,
        )
      : [];

    doc.setFont("Manrope", "normal");
    doc.setFontSize(10);

    const accountDetails = [
      partyNumber,
      partyBank,
    ]
      .filter(Boolean)
      .join(" - ");

    const accountLines = accountDetails
      ? doc.splitTextToSize(
          accountDetails,
          contentWidth - 10,
        )
      : [];

    const cardHeight =
      15 +
      nameLines.length * 5 +
      accountLines.length * 4;

    doc.setFillColor(...COLORS.surface);

    doc.roundedRect(
      margin,
      currentY,
      contentWidth,
      cardHeight,
      3,
      3,
      "F",
    );

    doc.setFont("Manrope", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);

    doc.text(
      isCredit ? "Received from" : "Transferred to",
      margin + 5,
      currentY + 7,
    );

    let partyY = currentY + 13;

    if (nameLines.length) {
      doc.setFont("Manrope", "bold");
      doc.setFontSize(12);
      doc.setTextColor(...COLORS.text);

      nameLines.forEach((line) => {
        doc.text(line, margin + 5, partyY);
        partyY += 5;
      });
    }

    if (accountLines.length) {
      doc.setFont("Manrope", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.muted);

      accountLines.forEach((line) => {
        doc.text(line, margin + 5, partyY);
        partyY += 4;
      });
    }

    currentY += cardHeight + 5;
  }

  // TRANSACTION DETAILS

  const rows = [
    {
      label: "Transaction amount",
      value: formatCurrency(transaction.amount),
      currency: true,
    },
    {
      label: "Transaction fee",
      value: formatCurrency(fee),
      currency: true,
    },
    {
      label: isCredit
        ? "Total credited"
        : "Total deducted",
      value: formatCurrency(total),
      currency: true,
      emphasized: true,
    },
    {
      label: "Date and time",
      value: formatDate(transaction.date),
    },
  ];

  if (narration) {
    rows.push({
      label: "Narration",
      value: narration,
    });
  }

  autoTable(doc, {
    startY: currentY,

    margin: {
      top: 12,
      left: margin,
      right: margin,
      bottom: 30,
    },

    theme: "plain",

    body: rows.map((row) => [
      row.label,
      row.value,
    ]),

    rowPageBreak: "avoid",

    styles: {
      font: "Manrope",
      fontStyle: "normal",
      fontSize: 10,

      cellPadding: {
        top: 3.5,
        right: 0,
        bottom: 3.5,
        left: 0,
      },

      overflow: "linebreak",
      valign: "middle",
      textColor: COLORS.text,
      fillColor: false,
    },

    columnStyles: {
      0: {
        cellWidth: 43,
        textColor: COLORS.muted,
      },

      1: {
        halign: "right",
        fontStyle: "normal",
      },
    },

    didParseCell(data) {
      if (data.section !== "body") return;

      const row = rows[data.row.index];

      if (!row) return;

      if (row.emphasized) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.textColor = COLORS.text;
      }

      if (
        data.column.index === 1 &&
        row.currency
      ) {
        const availableWidth =
          contentWidth - 43;

        const fontStyle = row.emphasized
          ? "bold"
          : "normal";

        doc.setFont("Manrope", fontStyle);

        let fontSize = 10;

        doc.setFontSize(fontSize);

        while (
          doc.getTextWidth(row.value) > availableWidth &&
          fontSize > 6
        ) {
          fontSize -= 0.25;
          doc.setFontSize(fontSize);
        }

        data.cell.styles.fontSize = fontSize;
      }
    },
  });

  currentY = doc.lastAutoTable.finalY + 5;

  // TRANSACTION REFERENCE

  doc.setFont("Manrope", "normal");
  doc.setFontSize(9);

  const referenceLines = doc.splitTextToSize(
    String(transaction.id),
    contentWidth,
  );

  const referenceHeight =
    12 + referenceLines.length * 4;

  // PREVENT FOOTER OVERFLOW

  if (
    currentY + referenceHeight + 15 >
    pageHeight - margin
  ) {
    doc.addPage();
    currentY = margin;
  }

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);

  doc.line(
    margin,
    currentY,
    pageWidth - margin,
    currentY,
  );

  currentY += 7;

  doc.setFont("Manrope", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);

  doc.text(
    "Transaction reference",
    margin,
    currentY,
  );

  currentY += 6;

  doc.setFontSize(9);
  doc.setTextColor(...COLORS.text);

  doc.text(
    referenceLines,
    margin,
    currentY,
  );

  currentY += referenceLines.length * 4 + 8;

  // RECEIPT FOOTER

  doc.setFont("Manrope", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);

  const footerLines = doc.splitTextToSize(
    "Electronically generated by Ledgr for demonstration purposes.",
    contentWidth,
  );

  doc.text(
    footerLines,
    centerX,
    currentY,
    {
      align: "center",
    },
  );

  const footerHeight =
    Math.max(0, footerLines.length - 1) *
    (8 * 0.352778 * 1.15);

  return {
    doc,
    contentHeight: currentY + footerHeight + 1,
  };
}

// CREATE DYNAMIC RECEIPT DOCUMENT

export async function createReceiptPdf(transaction) {
  // FIRST PASS: MEASURE RECEIPT CONTENT

  const measured = await renderReceipt(
    transaction,
    PAGE_HEIGHT,
  );

  // PRESERVE MULTI-PAGE RECEIPTS

  if (measured.doc.getNumberOfPages() > 1) {
    return measured.doc;
  }

  // CALCULATE REQUIRED PAGE HEIGHT

  const requiredHeight = Math.min(
    PAGE_HEIGHT,
    Math.ceil(measured.contentHeight + MARGIN + 6),
  );

  if (requiredHeight >= PAGE_HEIGHT) {
    return measured.doc;
  }

  // SECOND PASS: RENDER USING CORRECT DIMENSIONS

  const resized = await renderReceipt(
    transaction,
    requiredHeight,
  );

  // SAFETY FALLBACK

  if (
    resized.doc.getNumberOfPages() > 1 ||
    resized.contentHeight + MARGIN > requiredHeight
  ) {
    return measured.doc;
  }

  return resized.doc;
}

// GET RECEIPT FILENAME

function getReceiptFilename(transaction) {
  return `Ledgr-Receipt-${transaction.id}.pdf`;
}

// DOWNLOAD RECEIPT

export async function downloadReceiptPdf(transaction) {
  const doc = await createReceiptPdf(transaction);

  doc.save(getReceiptFilename(transaction));
}

// SHARE RECEIPT

export async function shareReceiptPdf(transaction) {
  const doc = await createReceiptPdf(transaction);

  const blob = doc.output("blob");

  const file = new File(
    [blob],
    getReceiptFilename(transaction),
    { type: "application/pdf" },
  );

  const shareData = {
    title: "Ledgr Transaction Receipt",
    files: [file],
  };

  if (
    navigator.share &&
    navigator.canShare?.(shareData)
  ) {
    await navigator.share(shareData);

    return "shared";
  }

  // FALLBACK FOR UNSUPPORTED BROWSERS

  doc.save(getReceiptFilename(transaction));

  return "downloaded";
}