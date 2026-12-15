import { useState } from "react";
import { Users, ArrowUpRight, Trash2 } from "lucide-react";
import { useAccounts } from "../context/AccountsContext";

function QuickTransfer({ account, onSelectBeneficiary }) {
  const { getBeneficiaries, removeBeneficiary, getAccount } =
    useAccounts();

  const [isManaging, setIsManaging] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const beneficiaries = getBeneficiaries(account.accountNumber);

  const isRestricted = account.status !== "active";

  // GENERATE BENEFICIARY INITIALS

  function getInitials(name) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
  }

  // REMOVE BENEFICIARY

  function handleRemoveBeneficiary(beneficiaryId) {
    const result = removeBeneficiary(
      account.accountNumber,
      beneficiaryId
    );

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");
  }

  // TOGGLE MANAGEMENT MODE

  function toggleManagement() {
    setIsManaging((prev) => !prev);
    setMessage("");
    setMessageType("");
  }

  return (
    <section className="quick-transfer">
      <header className="quick-transfer-header">
        <h2 className="section-title">Quick transfer</h2>

        {(beneficiaries.length > 0 || isManaging) && (
          <button
            className="manage-beneficiaries-button"
            type="button"
            onClick={toggleManagement}
            aria-pressed={isManaging}
          >
            {isManaging ? "Done" : "Manage"}
          </button>
        )}
      </header>

      {beneficiaries.length === 0 ? (
        <div className="beneficiary-empty-state">
          <Users className="beneficiary-empty-icon" size={24} />

          <h3 className="empty-state-title">
            No beneficiaries yet
          </h3>

          <p className="empty-state-description">
            Save a recipient after your next transfer.
          </p>
        </div>
      ) : (
        <div className="beneficiary-list">
          {beneficiaries.map((beneficiary) => {
            const recipient = getAccount(
              beneficiary.accountNumber
            );

            // USE THE CURRENT ACCOUNT NAME

            const recipientName =
              recipient?.name || beneficiary.name;

            const isRecipientRestricted =
              !recipient || recipient.status !== "active";

            return (
              <div
                className="beneficiary-item"
                key={beneficiary.id}
              >
                <div className="beneficiary-avatar">
                  {getInitials(recipientName)}
                </div>

                <div className="beneficiary-details">
                  <span className="beneficiary-name">
                    {recipientName}
                  </span>

                  <span className="beneficiary-account">
                    {beneficiary.accountNumber}
                  </span>

                  {isManaging && (
                    <span className="beneficiary-bank">
                      {beneficiary.bank}
                    </span>
                  )}

                  {isRecipientRestricted && (
                    <span className="beneficiary-status text-error">
                      Account unavailable
                    </span>
                  )}
                </div>

                {isManaging ? (
                  <button
                    className="beneficiary-remove-button"
                    type="button"
                    aria-label={`Remove ${recipientName}`}
                    onClick={() =>
                      handleRemoveBeneficiary(beneficiary.id)
                    }
                  >
                    <Trash2
                      className="beneficiary-remove-icon"
                      size={16}
                    />
                  </button>
                ) : (
                  <button
                    className="beneficiary-transfer-button"
                    type="button"
                    aria-label={`Transfer to ${recipientName}`}
                    disabled={
                      isRestricted || isRecipientRestricted
                    }
                    onClick={() =>
                      onSelectBeneficiary({
                        ...beneficiary,
                        name: recipientName,
                      })
                    }
                  >
                    <ArrowUpRight
                      className="beneficiary-transfer-icon"
                      size={18}
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {message && (
        <p
          className={`feedback-message feedback-${messageType}`}
          role="status"
        >
          {message}
        </p>
      )}
    </section>
  );
}

export default QuickTransfer;