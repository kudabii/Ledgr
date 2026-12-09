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
        <div className="quick-transfer-heading">
          <h2 className="section-title">Quick Transfer</h2>

          <p className="section-description">
            Send money to your saved beneficiaries.
          </p>
        </div>
      </header>

      {beneficiaries.length === 0 ? (
        <div className="beneficiary-empty-state">
          <Users className="beneficiary-empty-icon" size={36} />

          <h3 className="empty-state-title">
            No saved beneficiaries
          </h3>

          <p className="empty-state-description">
            Save a recipient after making a transfer to send
            money to them quickly next time.
          </p>
        </div>
      ) : (
        <div className="beneficiary-list">
          {beneficiaries.map((beneficiary) => {
            const recipient = getAccount(
              beneficiary.accountNumber
            );

            const isRecipientRestricted =
              !recipient || recipient.status !== "active";

            return (
              <div
                className="beneficiary-item"
                key={beneficiary.id}
              >
                <div className="beneficiary-avatar">
                  {getInitials(beneficiary.name)}
                </div>

                <div className="beneficiary-details">
                  <span className="beneficiary-name">
                    {beneficiary.name}
                  </span>

                  <span className="beneficiary-account">
                    {beneficiary.accountNumber}
                  </span>

                  <span className="beneficiary-bank">
                    {beneficiary.bank}
                  </span>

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
                    aria-label={`Remove ${beneficiary.name}`}
                    onClick={() =>
                      handleRemoveBeneficiary(beneficiary.id)
                    }
                  >
                    <Trash2
                      className="beneficiary-remove-icon"
                      size={18}
                    />
                  </button>
                ) : (
                  <button
                    className="beneficiary-transfer-button"
                    type="button"
                    aria-label={`Transfer to ${beneficiary.name}`}
                    disabled={
                      isRestricted || isRecipientRestricted
                    }
                    onClick={() =>
                      onSelectBeneficiary(beneficiary)
                    }
                  >
                    <ArrowUpRight
                      className="beneficiary-transfer-icon"
                      size={20}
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

      {(beneficiaries.length > 0 || isManaging) && (
        <footer className="quick-transfer-footer">
          <button
            className="btn btn-secondary manage-beneficiaries-button"
            type="button"
            onClick={toggleManagement}
          >
            <Users
              className="manage-beneficiaries-icon"
              size={18}
            />

            <span className="manage-beneficiaries-label">
              {isManaging ? "Done" : "Manage Beneficiaries"}
            </span>
          </button>
        </footer>
      )}
    </section>
  );
}

export default QuickTransfer;