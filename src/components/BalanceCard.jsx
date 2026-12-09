import { Eye, EyeOff, Copy, Check } from "lucide-react";
import { useState, useEffect } from "react";
import BankingOperations from "./BankingOperations";

function BalanceCard({
  account,
  selectedBeneficiary,
  onBeneficiaryHandled,
}) {
  const [showBalance, setShowBalance] = useState(true);
  const [copyStatus, setCopyStatus] = useState("");

  const formattedBalance = account.balance.toLocaleString("en-NG", {
    style: "currency",
    currency: "NGN",
  });

  // RESET COPY FEEDBACK

  useEffect(() => {
    if (!copyStatus) return;

    const timer = setTimeout(() => {
      setCopyStatus("");
    }, 2000);

    return () => clearTimeout(timer);
  }, [copyStatus]);

  // COPY ACCOUNT NUMBER

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <section className="balance-card">
      <div className="balance-card-header">
        <p className="balance-label">Available Balance</p>

        <button
          className="balance-toggle"
          type="button"
          onClick={() => setShowBalance((prev) => !prev)}
          aria-label={showBalance ? "Hide balance" : "Show balance"}
        >
          {showBalance ? (
            <Eye className="balance-toggle-icon" size={20} />
          ) : (
            <EyeOff className="balance-toggle-icon" size={20} />
          )}
        </button>
      </div>

      <h2 className="balance-amount">
        {showBalance ? formattedBalance : "₦ ••••••••"}
      </h2>

      <div className="balance-card-footer">
        <div className="balance-account-details">
          <span className="balance-account-label">
            Account Number
          </span>

          <div className="account-number-wrapper">
            <span className="balance-account-number">
              {account.accountNumber}
            </span>

            <button
              className="copy-account-button"
              type="button"
              onClick={handleCopy}
              aria-label="Copy account number"
            >
              {copyStatus === "copied" ? (
                <Check className="copy-account-icon" size={16} />
              ) : (
                <Copy className="copy-account-icon" size={16} />
              )}
            </button>
          </div>

          {copyStatus && (
            <span className="copy-feedback" role="status">
              {copyStatus === "copied"
                ? "Copied!"
                : "Unable to copy account number"}
            </span>
          )}
        </div>

        <span className="balance-account-type">
          {account.type} Account
        </span>
      </div>

      <div className="balance-card-actions">
        <BankingOperations
          account={account}
          selectedBeneficiary={selectedBeneficiary}
          onBeneficiaryHandled={onBeneficiaryHandled}
        />
      </div>
    </section>
  );
}

export default BalanceCard;