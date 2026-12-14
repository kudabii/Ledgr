import {
  Eye,
  EyeOff,
  Copy,
  Check,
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
      <div className="balance-card balance-card-rebrand">

        {/* CARD HEADER */}

        <div className="balance-card-top">
          <div className="balance-currency">
            <span className="balance-currency-symbol">₦</span>
            <span className="balance-currency-code">NGN</span>
          </div>

          <div className="balance-account-details">
            <span className="balance-account-label">
              Account number
            </span>

            <div className="balance-account-row">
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
                  <Check size={15} />
                ) : (
                  <Copy size={15} />
                )}
              </button>
            </div>

            {copyStatus && (
              <span className="copy-feedback" role="status">
                {copyStatus === "copied"
                  ? "Copied!"
                  : "Unable to copy"}
              </span>
            )}
          </div>
        </div>

        {/* AVAILABLE BALANCE */}

        <div className="balance-card-body">
          <p className="balance-label">
            Available balance
          </p>

          <div className="balance-amount-row">
            <h2 className="balance-amount">
              {showBalance
                ? formattedBalance
                : "₦ ••••••••"}
            </h2>

            <button
              className="balance-toggle"
              type="button"
              onClick={() => setShowBalance((prev) => !prev)}
              aria-label={
                showBalance ? "Hide balance" : "Show balance"
              }
            >
              {showBalance ? (
                <Eye size={20} />
              ) : (
                <EyeOff size={20} />
              )}
            </button>
          </div>
        </div>

        {/* BANKING ACTIONS */}

        <div className="balance-card-actions">
          <BankingOperations
            account={account}
            selectedBeneficiary={selectedBeneficiary}
            onBeneficiaryHandled={onBeneficiaryHandled}
          />
        </div>
      </div>
    </section>
  );
}

export default BalanceCard;