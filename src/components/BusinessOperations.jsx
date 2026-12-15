import { useNavigate } from "react-router-dom";
import {
  UsersRound,
  ReceiptText,
  ChartNoAxesCombined,
  ChevronRight,
} from "lucide-react";
import "./BusinessOperations.css";

function BusinessOperations({ account }) {
  const navigate = useNavigate();

  const isRestricted = account.status !== "active";

  const operations = [
    {
      title: "Bulk Payments",
      description: "Pay multiple recipients at once",
      icon: UsersRound,
      path: "/dashboard/bulk-payments",
    },
    {
      title: "Invoices",
      description: "Create and manage invoices",
      icon: ReceiptText,
      path: "/dashboard/invoices",
    },
    {
      title: "Cash Flow Analytics",
      description: "Monitor your business finances",
      icon: ChartNoAxesCombined,
      path: "/dashboard/cash-flow",
    },
  ];

  return (
    <section className="business-operations">
      <h2 className="section-title">
        Business Operations
      </h2>

      <div className="business-actions">
        {operations.map((operation) => {
          const Icon = operation.icon;

          return (
            <button
              key={operation.title}
              className="business-action"
              type="button"
              disabled={isRestricted || !operation.path}
              onClick={() => {
                if (operation.path) {
                  navigate(operation.path);
                }
              }}
            >
              <span className="business-action-icon-wrapper">
                <Icon
                  size={22}
                  className="business-action-icon"
                  aria-hidden="true"
                />
              </span>

              <span className="business-action-content">
                <span className="business-action-title">
                  {operation.title}
                </span>

                <span className="business-action-description">
                  {operation.description}
                </span>

                {!operation.path && (
                  <span className="business-action-coming-soon">
                    Coming soon
                  </span>
                )}
              </span>

              <ChevronRight
                size={18}
                className="business-action-arrow"
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default BusinessOperations;