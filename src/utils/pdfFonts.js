const FONT_PATHS = {
  regular: `${import.meta.env.BASE_URL}fonts/Manrope-Regular.ttf`,
  bold: `${import.meta.env.BASE_URL}fonts/Manrope-Bold.ttf`,
};

let fontCache = null;

// CONVERT FONT TO BASE64

async function loadFont(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Unable to load font: ${url}`);
  }

  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  let binary = "";

  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  return btoa(binary);
}

// LOAD PDF FONTS

async function loadPdfFonts() {
  if (!fontCache) {
    fontCache = Promise.all([
      loadFont(FONT_PATHS.regular),
      loadFont(FONT_PATHS.bold),
    ]).catch((error) => {
      fontCache = null;
      throw error;
    });
  }

  return fontCache;
}

// REGISTER MANROPE WITH JSPDF

export async function registerPdfFonts(doc) {
  const [regularFont, boldFont] = await loadPdfFonts();

  doc.addFileToVFS(
    "Manrope-Regular.ttf",
    regularFont,
  );

  doc.addFont(
    "Manrope-Regular.ttf",
    "Manrope",
    "normal",
  );

  doc.addFileToVFS(
    "Manrope-Bold.ttf",
    boldFont,
  );

  doc.addFont(
    "Manrope-Bold.ttf",
    "Manrope",
    "bold",
  );

  doc.setFont("Manrope", "normal");

  return doc;
}