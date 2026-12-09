import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAccounts } from "../context/AccountsContext";
import TransactionHistory from "./TransactionHistory";

function TransactionPage() {
  const { user } = useAuth();
  const { getAccount } = useAccounts();

  const account = getAccount(user.accountNumber);
  
  if (!account) {
    return <p className="feedback-error">Account not found</p>;
  }

  return (
    <main className="transactions-page">
      <header className="transactions-page-header">
        <Link
          className="back-to-dashboard"
          to="/dashboard"
        >
          <ArrowLeft className="back-icon" size={18} />
          Back to dashboard
        </Link>
      </header>

      <TransactionHistory transactions={account.transactions} />
    </main>
  );
}

export default TransactionPage;