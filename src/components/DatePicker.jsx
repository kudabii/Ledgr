import { useEffect, useId, useRef, useState } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import "./DatePicker.css";

const WEEKDAYS = [
  "Su",
  "Mo",
  "Tu",
  "We",
  "Th",
  "Fr",
  "Sa",
];

// FORMAT DATE VALUE

function formatDateValue(date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// GET TODAY IN NIGERIA

function getToday() {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });
}

// PARSE DATE VALUE

function parseDate(value) {
  if (!value) return new Date();

  const date = new Date(`${value}T12:00:00`);

  return Number.isNaN(date.getTime())
    ? new Date()
    : date;
}

// FORMAT DISPLAY DATE

function formatDisplayDate(value) {
  if (!value) return "Select date";

  const date = parseDate(value);

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// DATE PICKER

export default function DatePicker({
  id,
  value,
  onChange,
  min,
  max,
  disabled = false,
  className = "",
  ariaLabel = "Select date",
}) {
  const calendarId = useId();

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(
    () => parseDate(value || getToday()),
  );

  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const calendarRef = useRef(null);

  const today = getToday();

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString(
    "en-GB",
    {
      month: "long",
      year: "numeric",
    },
  );

  // CLOSE WHEN CLICKING OUTSIDE

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );
    };
  }, [isOpen]);

  // FOCUS CALENDAR WHEN OPENED

  useEffect(() => {
    if (!isOpen) return;

    const calendar = calendarRef.current;

    const selectedDay = calendar?.querySelector(
      ".date-picker-day-selected:not(:disabled)",
    );

    const firstAvailableDay = calendar?.querySelector(
      ".date-picker-day:not(:disabled)",
    );

    (
      selectedDay ||
      firstAvailableDay ||
      calendar
    )?.focus();
  }, [isOpen]);

  // DATE VALIDATION

  function isDateDisabled(dateValue) {
    return (
      disabled ||
      Boolean(min && dateValue < min) ||
      Boolean(max && dateValue > max)
    );
  }

  // OPEN OR CLOSE CALENDAR

  function toggleCalendar() {
    if (disabled) return;

    if (!isOpen) {
      setVisibleMonth(
        parseDate(value || today),
      );
    }

    setIsOpen(!isOpen);
  }

  // CLOSE CALENDAR

  function closeCalendar() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  // MONTH NAVIGATION

  function changeMonth(direction) {
    setVisibleMonth(
      new Date(year, month + direction, 1),
    );
  }

  const previousMonthEnd = formatDateValue(
    new Date(year, month, 0),
  );

  const nextMonthStart = formatDateValue(
    new Date(year, month + 1, 1),
  );

  const canGoPrevious =
    !min || previousMonthEnd >= min;

  const canGoNext =
    !max || nextMonthStart <= max;

  // GENERATE CALENDAR DAYS

  const firstDay = new Date(
    year,
    month,
    1,
  ).getDay();

  const daysInMonth = new Date(
    year,
    month + 1,
    0,
  ).getDate();

  const totalCells =
    Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const calendarDays = Array.from(
    { length: totalCells },
    (_, index) => {
      const date = new Date(
        year,
        month,
        index - firstDay + 1,
      );

      const dateValue = formatDateValue(date);

      return {
        day: date.getDate(),
        value: dateValue,
        label: date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        isCurrentMonth: date.getMonth() === month,
        isToday: dateValue === today,
        isSelected: dateValue === value,
        isDisabled: isDateDisabled(dateValue),
      };
    },
  );

  // SELECT DATE

  function handleSelectDate(dateValue) {
    if (isDateDisabled(dateValue)) return;

    onChange(dateValue);
    closeCalendar();
  }

  // KEYBOARD AND FOCUS HANDLING

  function handleKeyDown(event) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeCalendar();
    }
  }

  function handleBlur(event) {
    if (
      !event.currentTarget.contains(
        event.relatedTarget,
      )
    ) {
      setIsOpen(false);
    }
  }

  return (
    <div
      ref={pickerRef}
      className={`date-picker ${
        isOpen && !disabled
          ? "date-picker-open"
          : ""
      } ${className}`}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="date-picker-trigger"
        disabled={disabled}
        aria-label={`${ariaLabel}: ${formatDisplayDate(value)}`}
        aria-expanded={isOpen && !disabled}
        aria-haspopup="dialog"
        aria-controls={
          isOpen && !disabled
            ? calendarId
            : undefined
        }
        onClick={toggleCalendar}
      >
        <span
          className={`date-picker-value ${
            !value
              ? "date-picker-placeholder"
              : ""
          }`}
        >
          {formatDisplayDate(value)}
        </span>

        <CalendarDays
          className="date-picker-trigger-icon"
          size={18}
          aria-hidden="true"
        />
      </button>

      {isOpen && !disabled && (
        <div
          ref={calendarRef}
          id={calendarId}
          className="date-picker-calendar"
          role="dialog"
          aria-label={`${ariaLabel} calendar`}
          tabIndex={-1}
        >
          {/* CALENDAR HEADER */}

          <div className="date-picker-calendar-header">
            <button
              type="button"
              className="date-picker-navigation-button"
              aria-label="Previous month"
              disabled={!canGoPrevious}
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft size={18} />
            </button>

            <span
              className="date-picker-month-label"
              aria-live="polite"
            >
              {monthLabel}
            </span>

            <button
              type="button"
              className="date-picker-navigation-button"
              aria-label="Next month"
              disabled={!canGoNext}
              onClick={() => changeMonth(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* WEEKDAY LABELS */}

          <div
            className="date-picker-weekdays"
            aria-hidden="true"
          >
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="date-picker-weekday"
              >
                {day}
              </span>
            ))}
          </div>

          {/* CALENDAR DAYS */}

          <div className="date-picker-days">
            {calendarDays.map((date) => (
              <button
                key={date.value}
                type="button"
                className={[
                  "date-picker-day",

                  !date.isCurrentMonth &&
                    "date-picker-day-outside",

                  date.isToday &&
                    "date-picker-day-today",

                  date.isSelected &&
                    "date-picker-day-selected",
                ]
                  .filter(Boolean)
                  .join(" ")}
                disabled={date.isDisabled}
                aria-label={date.label}
                aria-pressed={date.isSelected}
                aria-current={
                  date.isToday
                    ? "date"
                    : undefined
                }
                onClick={() =>
                  handleSelectDate(date.value)
                }
              >
                {date.day}
              </button>
            ))}
          </div>

          {/* CALENDAR FOOTER */}

          <div className="date-picker-calendar-footer">
            <button
              type="button"
              className="date-picker-today-button"
              disabled={isDateDisabled(today)}
              onClick={() =>
                handleSelectDate(today)
              }
            >
              Today
            </button>

            <button
              type="button"
              className="date-picker-close-button"
              onClick={closeCalendar}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}