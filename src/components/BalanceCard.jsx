import {
  Eye,
  EyeOff,
  Copy,
  Check,
  Wallet,
  Landmark,
} from "lucide-react";
import { useState, useEffect } from "react";
import BankingOperations from "./BankingOperations";
import "./BalanceCard.css";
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
    <section className="balance-overview">
      <div className="balance-card">
        <div className="balance-card-header">
          <div className="balance-visibility">
            <p className="balance-label">Available balance</p>

            <button
              className="balance-toggle"
              type="button"
              onClick={() => setShowBalance((prev) => !prev)}
              aria-label={showBalance ? "Hide balance" : "Show balance"}
            >
              {showBalance ? (
                <Eye className="balance-toggle-icon" size={18} />
              ) : (
                <EyeOff className="balance-toggle-icon" size={18} />
              )}
            </button>
          </div>

          <div className="balance-wallet">
            <Wallet size={22} aria-hidden="true" />
          </div>
        </div>

        <h2 className="balance-amount">
          {showBalance ? formattedBalance : "₦ ••••••••"}
        </h2>

        {/* BALANCE DIVIDER */}

        <div
          className="balance-card-divider"
          aria-hidden="true"
        />

        {/* ACCOUNT INFORMATION */}

        <div className="balance-card-footer">
          <div className="account-number-wrapper">
            <Landmark
              className="balance-bank-icon"
              size={19}
              aria-hidden="true"
            />

            <span
              className="balance-account-divider"
              aria-hidden="true"
            />

            <span className="balance-account-label">
              Account number
            </span>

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
                <Check className="copy-account-icon" size={14} />
              ) : (
                <Copy className="copy-account-icon" size={14} />
              )}
            </button>
          </div>
        </div>

        {copyStatus && (
          <span className="copy-feedback" role="status">
            {copyStatus === "copied"
              ? "Copied!"
              : "Unable to copy account number"}
          </span>
        )}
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