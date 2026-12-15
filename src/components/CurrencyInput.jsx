import { useState, useId } from "react";

import {
  parseCurrencyInput,
  formatCurrencyInput,
  formatCurrencyOnBlur,
  currencyToWords,
} from "../utils/currencyInput";

export default function CurrencyInput({
  value = "",
  onChange,
  onBlur,
  onFocus,
  className = "",
  placeholder = "0.00",
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);

  const wordsId = useId();

  const rawValue = parseCurrencyInput(value);

  const displayValue = isFocused
    ? formatCurrencyInput(rawValue)
    : formatCurrencyOnBlur(rawValue);

  const amountInWords = currencyToWords(rawValue);

  // HANDLE AMOUNT CHANGE

  function handleChange(event) {
    const amount = parseCurrencyInput(event.target.value);

    // ALLOW ONLY NUMBERS AND TWO DECIMAL PLACES

    if (!/^\d*(\.\d{0,2})?$/.test(amount)) return;

    onChange(amount);
  }

  // HANDLE INPUT FOCUS

  function handleFocus(event) {
    setIsFocused(true);

    onFocus?.(event);
  }

  // HANDLE INPUT BLUR

  function handleBlur(event) {
    setIsFocused(false);

    const formattedAmount = formatCurrencyOnBlur(rawValue);

    const normalizedAmount = parseCurrencyInput(formattedAmount);

    if (normalizedAmount !== rawValue) {
      onChange(normalizedAmount);
    }

    onBlur?.(event);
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
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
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