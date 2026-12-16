import { useId } from "react";

import { currencyToWords } from "../utils/currencyInput";

export default function CurrencyInput({
  value = "",
  onChange,
  onBlur,
  onFocus,
  className = "",
  placeholder = "0.00",
  ...props
}) {
  const wordsId = useId();

  // CONVERT AMOUNT TO KOBO

  const numericValue = Number(
    String(value).replace(/,/g, ""),
  );

  const amountInKobo =
    Number.isFinite(numericValue) && numericValue >= 0
      ? Math.round(numericValue * 100)
      : 0;

  // FORMAT AMOUNT WITH FIXED DECIMAL PLACES

  const displayValue = (amountInKobo / 100).toLocaleString(
    "en-NG",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );

  const amountInWords =
    amountInKobo > 0
      ? currencyToWords((amountInKobo / 100).toFixed(2))
      : "";

  // KEEP CURSOR AT THE END

  function moveCursorToEnd(input) {
    const position = input.value.length;

    input.setSelectionRange(position, position);
  }

  // HANDLE RIGHT-TO-LEFT CURRENCY INPUT

  function handleChange(event) {
    const digits = event.target.value.replace(/\D/g, "");

    const kobo = Number(digits);

    if (!Number.isSafeInteger(kobo)) return;

    const amount = (kobo / 100).toFixed(2);

    onChange(kobo === 0 ? "" : amount);
  }

  // HANDLE KEYBOARD INPUT

  function handleKeyDown(event) {
    props.onKeyDown?.(event);

    if (event.defaultPrevented) return;

    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (
      event.key === "." ||
      event.key === "," ||
      event.key === "-" ||
      event.key === "+"
    ) {
      event.preventDefault();
      return;
    }

    if (/^\d$/.test(event.key)) {
      const input = event.currentTarget;

      const hasFullSelection =
        input.selectionStart === 0 &&
        input.selectionEnd === input.value.length;

      if (!hasFullSelection) {
        moveCursorToEnd(input);
      }
    }

    if (event.key === "Backspace") {
      const input = event.currentTarget;

      const hasFullSelection =
        input.selectionStart === 0 &&
        input.selectionEnd === input.value.length;

      if (!hasFullSelection) {
        moveCursorToEnd(input);
      }
    }
  }

  // HANDLE PASTED AMOUNTS

  function handlePaste(event) {
    event.preventDefault();

    const pastedValue = event.clipboardData
      .getData("text")
      .trim()
      .replace(/[₦,\s]/g, "");

    if (!/^\d+(\.\d{1,2})?$/.test(pastedValue)) {
      return;
    }

    const amount = Number(pastedValue);
    const kobo = Math.round(amount * 100);

    if (!Number.isSafeInteger(kobo)) return;

    onChange(amount === 0 ? "" : amount.toFixed(2));
  }

  // HANDLE FOCUS

  function handleFocus(event) {
    moveCursorToEnd(event.currentTarget);

    onFocus?.(event);
  }

  const describedBy = [
    props["aria-describedby"],
    amountInWords ? wordsId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="currency-input-wrapper">
      <input
        {...props}
        className={`form-input currency-input ${className}`.trim()}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={displayValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onFocus={handleFocus}
        onBlur={onBlur}
        aria-describedby={describedBy || undefined}
      />

      {amountInWords && (
        <p
          className="currency-input-words"
          id={wordsId}
        >
          {amountInWords}
        </p>
      )}
    </div>
  );
}