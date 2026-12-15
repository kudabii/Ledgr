const units = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];

const tens = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];

const scales = [
  "",
  "thousand",
  "million",
  "billion",
  "trillion",
];

// REMOVE FORMATTING FROM AMOUNT

export function parseCurrencyInput(value) {
  return String(value ?? "").replace(/,/g, "");
}

// FORMAT AMOUNT WHILE TYPING

export function formatCurrencyInput(value) {
  const rawValue = parseCurrencyInput(value);

  const [integer, decimal] = rawValue.split(".");

  const formattedInteger = integer.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ",",
  );

  return decimal !== undefined
    ? `${formattedInteger}.${decimal}`
    : formattedInteger;
}

// FORMAT AMOUNT TO TWO DECIMAL PLACES

export function formatCurrencyOnBlur(value) {
  const rawValue = parseCurrencyInput(value);

  if (!rawValue || rawValue === ".") return "";

  const amount = Number(rawValue);

  if (!Number.isFinite(amount)) return "";

  return amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// CONVERT NUMBERS BELOW ONE THOUSAND

function convertHundreds(number) {
  const words = [];

  if (number >= 100) {
    words.push(`${units[Math.floor(number / 100)]} hundred`);

    number %= 100;

    if (number > 0) {
      words.push("and");
    }
  }

  if (number >= 20) {
    const remainder = number % 10;

    words.push(
      tens[Math.floor(number / 10)] +
        (remainder ? `-${units[remainder]}` : ""),
    );
  } else if (number > 0) {
    words.push(units[number]);
  }

  return words.join(" ");
}

// CONVERT WHOLE NUMBERS TO WORDS

function numberToWords(number) {
  if (number === 0) return "zero";

  const words = [];
  let scaleIndex = 0;

  while (number > 0) {
    const chunk = number % 1000;

    if (chunk > 0) {
      const chunkWords = convertHundreds(chunk);
      const scale = scales[scaleIndex];

      words.unshift(
        scale ? `${chunkWords} ${scale}` : chunkWords,
      );
    }

    number = Math.floor(number / 1000);
    scaleIndex++;
  }

  return words.join(" ");
}

// CONVERT CURRENCY AMOUNT TO WORDS

export function currencyToWords(value) {
  const rawValue = parseCurrencyInput(value);

  if (!rawValue || rawValue === ".") return "";

  if (!/^\d*(\.\d{0,2})?$/.test(rawValue)) {
    return "";
  }

  const [integer = "", decimal = ""] = rawValue.split(".");

  const naira = Number(integer || "0");
  const kobo = Number(decimal.padEnd(2, "0"));

  if (
    !Number.isSafeInteger(naira) ||
    naira < 0 ||
    naira >= 1_000_000_000_000_000
  ) {
    return "";
  }

  if (naira === 0 && kobo === 0) return "";

  let words = `${numberToWords(naira)} naira`;

  if (kobo > 0) {
    words += ` and ${numberToWords(kobo)} kobo`;
  }

  words += " only";

  return words.charAt(0).toUpperCase() + words.slice(1) + ".";
}