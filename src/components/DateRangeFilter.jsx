import DateRangePicker from "./DateRangePicker";

const DATE_RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom range" },
];

function DateRangeFilter({
  period,
  onPeriodChange,
  startDate,
  endDate,
  onRangeChange,
  className = "",
  ariaLabel = "Select date range",
}) {
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Lagos",
  });

  return (
    <div className={`date-range-filter ledgr-period-filter ${className}`}>
      <DateRangePicker
        period={period}
        periodOptions={DATE_RANGE_OPTIONS}
        onPeriodChange={onPeriodChange}
        startDate={startDate}
        endDate={endDate}
        max={today}
        onChange={onRangeChange}
        allowClear={false}
        ariaLabel={ariaLabel}
      />
    </div>
  );
}

export default DateRangeFilter;
