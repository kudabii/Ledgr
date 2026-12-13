import { Link, useNavigate } from "react-router-dom";
import CustomerActions from "./CustomerActions";
import { formatCurrency } from "../utils/transactionUtils";

function CustomerTable({
  customers,
  onBalanceUpdate,
  onStatusUpdate,
}) {
  const navigate = useNavigate();

  function openCustomerProfile(accountNumber) {
    navigate(`/admin/dashboard/customers/${accountNumber}`);
  }

  return (
    <div className="table-wrapper">
      <table className="customer-table">
        <thead className="customer-table-header">
          <tr className="table-row">
            <th className="table-heading">Account Number</th>
            <th className="table-heading">Name</th>
            <th className="table-heading">Type</th>
            <th className="table-heading">Balance</th>
            <th className="table-heading">Status</th>
            <th className="table-heading customer-actions-heading">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="customer-table-body">
          {customers.length === 0 ? (
            <tr className="table-row">
              <td
                colSpan={6}
                className="customer-empty-state"
              >
                No matching customers found.
              </td>
            </tr>
          ) : (
            customers.map((account) => (
              <tr
                key={account.accountNumber}
                className="table-row customer-row customer-row-clickable"
                onClick={() =>
                  openCustomerProfile(account.accountNumber)
                }
              >
                <td className="table-cell customer-account-number">
                  {account.accountNumber}
                </td>

                <td className="table-cell customer-name">
                  <Link
                    to={`/admin/dashboard/customers/${account.accountNumber}`}
                    className="customer-details-link"
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`View ${account.name}'s profile`}
                  >
                    {account.name}
                  </Link>
                </td>

                <td className="table-cell account-type">
                  {account.type}
                </td>

                <td className="table-cell account-balance">
                  {formatCurrency(account.balance)}
                </td>

                <td className="table-cell">
                  <span
                    className={`account-status status-${account.status}`}
                  >
                    {account.status}
                  </span>
                </td>

                <td
                  className="table-cell customer-actions-cell"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="customer-actions-wrapper">
                    <CustomerActions
                      account={account}
                      onBalanceUpdate={onBalanceUpdate}
                      onStatusUpdate={onStatusUpdate}
                    />
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default CustomerTable;