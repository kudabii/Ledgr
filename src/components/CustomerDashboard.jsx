import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import BankingOperations from "./BankingOperations";
import TransactionHistory from "./TransactionHistory";

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const { getAccount } = useAccounts();

  const account = getAccount(user.accountNumber);

  if (!account) {
    return <p>Account not found</p>;
  }

  const isFrozen = account.status === "frozen";
  const isRestricted = account.status !== "active";
  const isBusiness = account.type === "business";

  return (
    <div>
      <h1>Customer Dashboard</h1>

      <p>Welcome, {account.name}</p>

      <button onClick={logout}>Logout</button>

      <section>
        <h2>Account Information</h2>

        <p>Account Number: {account.accountNumber}</p>
        <p>Account Type: {account.type}</p>
        <p>Account Status: {account.status}</p>

        <h2>Available Balance</h2>
        <h3>₦{account.balance.toLocaleString()}</h3>
      </section>

      {isFrozen && (
        <p>
          Your account is frozen. Banking operations
          are currently unavailable.
        </p>
      )}

      <BankingOperations account={account} />

      <TransactionHistory transactions={account.transactions} />

      {isBusiness && (
        <section>
          <h2>Business Operations</h2>

          <button disabled={isRestricted}>Bulk Payments</button>
          <button disabled={isRestricted}>Invoices</button>
          <button disabled={isRestricted}>Cash Flow Analytics</button>
        </section>
      )}
    </div>
  );
}

export default CustomerDashboard;