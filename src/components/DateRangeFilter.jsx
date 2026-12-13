import Dropdown from "./Dropdown";

const DATE_RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom range" },
];

function DateRangeFilter({
  period,
  onPeriodChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) {
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });

  const isCustom = period === "custom";

  const isInvalidRange =
    startDate && endDate && startDate > endDate;

  return (
    <div className="date-range-filter">
      <Dropdown
        options={DATE_RANGE_OPTIONS}
        value={period}
        onChange={onPeriodChange}
        className="date-range-dropdown"
        ariaLabel="Select date range"
      />

      {isCustom && (
        <div className="custom-date-range">
          <div className="form-group date-range-field">
            <label
              htmlFor="range-start-date"
              className="form-label"
            >
              Start date
            </label>

            <input
              id="range-start-date"
              type="date"
              className="form-input date-range-input"
              value={startDate}
              max={endDate || today}
              onChange={(event) =>
                onStartDateChange(event.target.value)
              }
            />
          </div>

          <div className="form-group date-range-field">
            <label
              htmlFor="range-end-date"
              className="form-label"
            >
              End date
            </label>

            <input
              id="range-end-date"
              type="date"
              className="form-input date-range-input"
              value={endDate}
              min={startDate || undefined}
              max={today}
              onChange={(event) =>
                onEndDateChange(event.target.value)
              }
            />
          </div>

          {isInvalidRange && (
            <p
              className="date-range-error form-feedback text-error"
              role="alert"
            >
              End date cannot be before the start date.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default DateRangeFilter;