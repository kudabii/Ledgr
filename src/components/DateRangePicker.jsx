import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
} from "lucide-react";

import "./DateRangePicker.css";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(new Date());
}

function dateValue(date) {
  return date.toISOString().slice(0, 10);
}

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || dateValue(date) !== value
    ? null
    : date;
}

function formatDate(value, options) {
  return parseDate(value)?.toLocaleDateString("en-GB", {
    ...options,
    timeZone: "UTC",
  }) || "";
}

function formatRange(start, end) {
  const full = { day: "numeric", month: "short", year: "numeric" };
  if (!parseDate(start) && !parseDate(end)) return "Select date range";
  if (!parseDate(start)) return `Until ${formatDate(end, full)}`;
  if (!parseDate(end)) return `From ${formatDate(start, full)}`;
  if (start === end) return formatDate(start, full);
  if (start.slice(0, 7) === end.slice(0, 7)) {
    return `${Number(start.slice(8))}–${formatDate(end, full)}`;
  }
  if (start.slice(0, 4) === end.slice(0, 4)) {
    return `${formatDate(start, { day: "numeric", month: "short" })} – ${formatDate(end, full)}`;
  }
  return `${formatDate(start, full)} – ${formatDate(end, full)}`;
}

function monthStart(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

// Keep the popover within the usable dashboard area.
function getCalendarPlacement(rect, bounds, width, naturalHeight) {
  const gap = 6;
  const left = Math.max(
    bounds.left,
    Math.min(rect.left, bounds.right - width),
  );

  const below = Math.max(0, bounds.bottom - rect.bottom - gap);
  const above = Math.max(0, rect.top - bounds.top - gap);
  const opensAbove = naturalHeight > below && above > below;
  const available = opensAbove ? above : below;

  // In an unusually short viewport, allow a compact overlay so
  // the footer remains reachable instead of clipping off-screen.
  const useOverlay = available < 105;
  const maxHeight = Math.max(0, useOverlay
    ? bounds.bottom - bounds.top
    : available);
  const height = Math.min(naturalHeight, maxHeight);
  const preferredTop = opensAbove
    ? rect.top - gap - height
    : rect.bottom + gap;

  const top = Math.max(
    bounds.top,
    Math.min(preferredTop, bounds.bottom - height),
  );

  return { left, top, maxHeight };
}

export default function DateRangePicker({
  startDate = "",
  endDate = "",
  onChange,
  period,
  periodOptions,
  onPeriodChange,
  min,
  max = getToday(),
  disabled = false,
  allowClear = true,
  className = "",
  ariaLabel = "Select date range",
}) {
  const calendarId = useId();
  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const calendarRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState("calendar");
  const [draftStart, setDraftStart] = useState("");
  const [draftEnd, setDraftEnd] = useState("");
  const [visibleMonth, setVisibleMonth] = useState(
    () => monthStart(parseDate(startDate) || parseDate(max) || parseDate(getToday())),
  );

  const today = getToday();
  const hasPresets = Boolean(periodOptions?.length && onPeriodChange);
  const hasRange = Boolean(startDate || endDate);
  const showClear = hasRange && allowClear && !hasPresets;
  const label = hasPresets && period !== "custom"
    ? (period === "all" ? "Date range" : periodOptions.find((option) => option.value === period)?.label || "Date range")
    : formatRange(startDate, endDate);
  const year = visibleMonth.getUTCFullYear();
  const month = visibleMonth.getUTCMonth();

  function isUnavailable(value) {
    return Boolean((min && value < min) || (max && value > max));
  }

  function prepareCalendar() {
    const useSavedRange = !hasPresets || period === "custom";
    const start = useSavedRange && parseDate(startDate) && !isUnavailable(startDate) ? startDate : "";
    const end = start && parseDate(endDate) && !isUnavailable(endDate) &&
      endDate >= start ? endDate : "";
    setDraftStart(start);
    setDraftEnd(end);
    setVisibleMonth(monthStart(
      parseDate(start) || (useSavedRange && parseDate(endDate)) || parseDate(max) || parseDate(today),
    ));
    setView("calendar");
  }

  function openCalendar() {
    if (hasPresets) setView("presets");
    else prepareCalendar();
    setIsOpen(true);
  }

  function choosePeriod(value) {
    if (value === "custom") {
      prepareCalendar();
      return;
    }

    onPeriodChange(value);
    closeCalendar();
  }

  function closeCalendar(restoreFocus = true) {
    setIsOpen(false);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleOutside(event) {
      if (!pickerRef.current?.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [isOpen]);

  // Align with the field first, then fit the popover around the viewport.
  // Account for Ledgr's fixed header and desktop sidebar.
  useLayoutEffect(() => {
    if (!isOpen || disabled) return;

    const picker = pickerRef.current;
    const calendar = calendarRef.current;
    if (!picker || !calendar) return;

    const workspace = picker.closest(".dashboard-workspace");
    const header = workspace?.querySelector(".dashboard-global-header");

    function positionCalendar() {
      const rect = picker.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;

      const bounds = {
        left: Math.max(12, (workspace?.getBoundingClientRect().left || 0) + 8),
        right: viewportWidth - 12,
        top: Math.max(12, (header?.getBoundingClientRect().bottom || 0) + 8),
        bottom: viewportHeight - 12,
      };

      if (bounds.right <= bounds.left || bounds.bottom <= bounds.top) return;

      const width = Math.min(300, bounds.right - bounds.left);
      calendar.style.width = `${width}px`;
      calendar.style.maxHeight = "none";

      const naturalHeight = calendar.getBoundingClientRect().height;
      const placement = getCalendarPlacement(rect, bounds, width, naturalHeight);

      calendar.style.left = `${placement.left - rect.left}px`;
      calendar.style.top = `${placement.top - rect.top}px`;
      calendar.style.maxHeight = `${placement.maxHeight}px`;
    }

    function handlePageScroll(event) {
      // Keep the picker open when the user scrolls its own calendar
      // or date presets. Close on dashboard/page scrolling instead.
      if (
        event.target instanceof Node &&
        calendar.contains(event.target)
      ) {
        return;
      }

      setIsOpen(false);
    }

    positionCalendar();
    window.addEventListener("resize", positionCalendar);
    document.addEventListener("scroll", handlePageScroll, true);

    return () => {
      window.removeEventListener("resize", positionCalendar);
      document.removeEventListener("scroll", handlePageScroll, true);
    };
  }, [isOpen, disabled, view, year, month]);

  useEffect(() => {
    if (!isOpen || disabled) return;
    const calendar = calendarRef.current;
    if (view === "presets") {
      (calendar?.querySelector(".range-picker-preset-selected") ||
        calendar?.querySelector(".range-picker-preset") || calendar)?.focus({ preventScroll: true });
      return;
    }
    (calendar?.querySelector(".range-picker-day-selected:not(:disabled)") ||
      calendar?.querySelector(".range-picker-day-current:not(:disabled)") ||
      calendar?.querySelector(".range-picker-day:not(:disabled)") ||
      calendar)?.focus();
  }, [isOpen, disabled, view]);

  function selectDate(value) {
    if (isUnavailable(value)) return;

    // A click after a complete range starts a fresh selection.
    if (!draftStart || draftEnd) {
      setDraftStart(value);
      setDraftEnd("");
      return;
    }

    // Support selection in either direction and same-day ranges.
    const first = value < draftStart ? value : draftStart;
    const last = value < draftStart ? draftStart : value;
    setDraftStart(first);
    setDraftEnd(last);
  }

  const validDraft = Boolean(
    parseDate(draftStart) && parseDate(draftEnd) &&
    draftStart <= draftEnd && !isUnavailable(draftStart) && !isUnavailable(draftEnd),
  );

  function applyRange() {
    if (!validDraft) return;
    onChange(draftStart, draftEnd);
    closeCalendar();
  }

  function clearRange() {
    onChange("", "");
    closeCalendar();
  }

  const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const previousMonthEnd = dateValue(new Date(Date.UTC(year, month, 0)));
  const nextMonthStart = dateValue(new Date(Date.UTC(year, month + 1, 1)));

  return (
    <div
      ref={pickerRef}
      className={`range-picker ${isOpen && !disabled ? "range-picker-open" : ""} ${className}`}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.preventDefault();
          event.stopPropagation();
          closeCalendar();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`range-picker-trigger ${showClear ? "range-picker-has-clear" : ""}`}
        aria-label={`${ariaLabel}: ${label}`}
        title={label}
        aria-expanded={isOpen && !disabled}
        aria-haspopup="dialog"
        aria-controls={isOpen && !disabled ? calendarId : undefined}
        disabled={disabled}
        onClick={() => isOpen ? closeCalendar() : openCalendar()}
      >
        <CalendarDays size={16} className="range-picker-icon" aria-hidden="true" />
        <span className="range-picker-value">{label}</span>
        {!showClear && <ChevronDown size={14} className="range-picker-chevron" aria-hidden="true" />}
      </button>

      {showClear && (
        <button
          type="button"
          className="range-picker-clear"
          aria-label="Clear date range"
          title="Clear date range"
          onClick={clearRange}
          disabled={disabled}
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}

      {isOpen && !disabled && (
        <div ref={calendarRef} className="range-picker-calendar" id={calendarId}
          role="dialog" aria-label={ariaLabel} tabIndex={-1}>
          {hasPresets && view === "presets" ? (
            <div className="range-picker-presets">
              {periodOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`range-picker-preset ${period === option.value ? "range-picker-preset-selected" : ""}`}
                  aria-pressed={period === option.value}
                  onClick={() => choosePeriod(option.value)}
                >
                  <span>{option.label}</span>
                  {option.value === "custom" ? (
                    <CalendarDays size={16} aria-hidden="true" />
                  ) : period === option.value ? (
                    <Check size={16} aria-hidden="true" />
                  ) : null}
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="range-picker-calendar-body">
              {hasPresets && (
                <button
                  type="button"
                  className="range-picker-back"
                  onClick={() => setView("presets")}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  Date presets
                </button>
              )}
          <div className="range-picker-calendar-header">
            <button
              type="button"
              className="range-picker-navigation"
              aria-label="Previous month"
              disabled={Boolean(min && previousMonthEnd < min)}
              onClick={() => setVisibleMonth(new Date(Date.UTC(year, month - 1, 1)))}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <strong aria-live="polite">
              {visibleMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}
            </strong>
            <button
              type="button"
              className="range-picker-navigation"
              aria-label="Next month"
              disabled={Boolean(max && nextMonthStart > max)}
              onClick={() => setVisibleMonth(new Date(Date.UTC(year, month + 1, 1)))}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          <p className="range-picker-instruction" aria-live="polite">
            {validDraft ? formatRange(draftStart, draftEnd) :
              draftStart ? "Select end date" : "Select start date"}
          </p>

          <div className="range-picker-grid range-picker-weekdays" aria-hidden="true">
            {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="range-picker-grid">
            {Array.from({ length: cells }, (_, index) => {
              const date = new Date(Date.UTC(year, month, index - firstDay + 1));
              const value = dateValue(date);
              const isSelected = value === draftStart || value === draftEnd;
              const isWithin = draftStart && draftEnd && value > draftStart && value < draftEnd;
              return (
                <button
                  key={value}
                  type="button"
                  className={[
                    "range-picker-day",
                    date.getUTCMonth() === month ? "range-picker-day-current" : "range-picker-day-outside",
                    value === today && "range-picker-day-today",
                    isWithin && "range-picker-day-within",
                    isSelected && "range-picker-day-selected",
                  ].filter(Boolean).join(" ")}
                  disabled={isUnavailable(value)}
                  aria-label={formatDate(value, { day: "numeric", month: "long", year: "numeric" })}
                  aria-pressed={Boolean(isSelected || isWithin)}
                  aria-current={value === today ? "date" : undefined}
                  onClick={() => selectDate(value)}
                >
                  {date.getUTCDate()}
                </button>
              );
            })}
          </div>
              </div>

          <div className="range-picker-footer">
            <button type="button" className="range-picker-cancel" onClick={() => closeCalendar()}>
              Cancel
            </button>
            <button type="button" className="range-picker-apply" disabled={!validDraft} onClick={applyRange}>
              Apply
            </button>
          </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
