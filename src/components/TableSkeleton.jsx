import Skeleton from "./Skeleton";

function TableSkeleton({
  columns = 6,
  rows = 5,
  className = "",
}) {
  return (
    <div
      className={`table-wrapper table-skeleton-wrapper ${className}`}
      role="status"
      aria-label="Loading table data"
      aria-busy="true"
    >
      <table className="skeleton-table table-skeleton">
        <thead className="table-skeleton-head">
          <tr className="table-skeleton-header-row">
            {Array.from({ length: columns }, (_, index) => (
              <th
                key={index}
                className="table-skeleton-heading"
              >
                <Skeleton width="75%" height="14px" />
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="table-skeleton-body">
          {Array.from({ length: rows }, (_, rowIndex) => (
            <tr
              key={rowIndex}
              className="table-skeleton-row"
            >
              {Array.from(
                { length: columns },
                (_, columnIndex) => (
                  <td
                    key={columnIndex}
                    className="table-skeleton-cell"
                  >
                    <Skeleton
                      width={columnIndex === 0 ? "85%" : "65%"}
                      height="16px"
                    />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TableSkeleton;