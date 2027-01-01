
import { useEffect, useState } from "react";

import { initializeGoogleAuth } from "../../services/googleAuthService";
import { addTransaction } from "../../services/googleSheetsService";

import "./FinancialTransactionForm.css";

const CATEGORIES = [
  "Food",
  "Transport",
  "Education",
  "Health",
  "Personal Expenses",
  "Giving",
  "Saving",
  "Other Expenses",
  "Salary",
  "Business Income",
  "Gifts Received",
  "Other Income",
  "MAC(BOOM)",
];

const ACCOUNTS = [
  "Cash",
  "NMB Bank",
  "CRDB Bank",
  "Airtel Money",
  "M-Pesa",
];

const TRANSACTION_TYPES = [
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expense" },
  { value: "TRANSFER", label: "Transfer" },
];

function getToday() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

const INITIAL_FORM = {
  date: getToday(),
  type: "EXPENSE",
  description: "",
  category: "",
  account: "",
  amount: "",
  toAccount: "",
};

export default function FinancialTransactionForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const isTransfer = form.type === "TRANSFER";

  useEffect(() => {
    try {
      initializeGoogleAuth();
      setGoogleReady(true);
    } catch (err) {
      setError(
        err.message || "Google authentication could not initialize."
      );
    }
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "type" && value !== "TRANSFER"
        ? { toAccount: "" }
        : {}),
      ...(name === "account" && value === previous.toAccount
        ? { toAccount: "" }
        : {}),
    }));

    setSuccess("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    if (!googleReady) {
      setError("Google authentication is not ready. Refresh and try again.");
      return;
    }

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const transaction = {
        date: form.date,
        type: form.type,
        description: form.description.trim(),
        category: form.category,
        account: form.account,
        amount: Number(form.amount),
        toAccount: isTransfer ? form.toAccount : "",
      };

      const result = await addTransaction(transaction);

      setSuccess(
        `${result.message} Saved to ${result.worksheet}.`
      );

      setForm({
        ...INITIAL_FORM,
        date: getToday(),
      });
    } catch (err) {
      setError(err.message || "Unable to save transaction.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="transaction-section">
      <div className="transaction-card">

        {/* Header */}
        <div className="transaction-header">
          <div className="transaction-heading-content">
            <span className="transaction-eyebrow">
              FINANCIAL MANAGEMENT
            </span>

            <h2>Record Transaction</h2>

            <p>
              Keep track of your financial activities by recording
              your income, expenses and account transfers.
            </p>
          </div>

          <div className="transaction-header-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="M7 10h10M7 14h4" />
              <path d="M16 14h.01" />
            </svg>
          </div>
        </div>

        {/* Google Sheets Status */}
        <div className="google-status">
          <span
            className={`google-status-indicator ${
              googleReady ? "connected" : "disconnected"
            }`}
          />

          <span>
            {googleReady
              ? "Google authorization initialized"
              : "Initializing Google authorization..."}
          </span>

          <span className="google-status-label">
            {googleReady ? "READY" : "WAITING"}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>

          <div className="transaction-form-heading">
            <h3>Transaction Details</h3>
            <span>Complete all required fields</span>
          </div>

          <div className="transaction-form-grid">

            {/* Date */}
            <div className="transaction-field">
              <label htmlFor="transaction-date">
                Transaction Date <span>*</span>
              </label>

              <div className="transaction-input-wrapper">
                <input
                  id="transaction-date"
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Transaction Type */}
            <div className="transaction-field">
              <label htmlFor="transaction-type">
                Transaction Type <span>*</span>
              </label>

              <select
                id="transaction-type"
                name="type"
                value={form.type}
                onChange={handleChange}
                required
              >
                {TRANSACTION_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div className="transaction-field full-width">
              <label htmlFor="transaction-description">
                Description <span>*</span>
              </label>

              <input
                id="transaction-description"
                type="text"
                name="description"
                placeholder="e.g. Breakfast, Monthly salary, Transport..."
                value={form.description}
                onChange={handleChange}
                maxLength={150}
                required
              />
            </div>

            {/* Category */}
            <div className="transaction-field">
              <label htmlFor="transaction-category">
                Category <span>*</span>
              </label>

              <select
                id="transaction-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="" disabled>
                  Select category
                </option>

                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Account */}
            <div className="transaction-field">
              <label htmlFor="transaction-account">
                {isTransfer ? "From Account" : "Account"} <span>*</span>
              </label>

              <select
                id="transaction-account"
                name="account"
                value={form.account}
                onChange={handleChange}
                required
              >
                <option value="" disabled>
                  Select account
                </option>

                {ACCOUNTS.map((account) => (
                  <option key={account} value={account}>
                    {account}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div className="transaction-field">
              <label htmlFor="transaction-amount">
                Amount <span>*</span>
              </label>

              <div className="amount-input-wrapper">
                <span className="currency-prefix">TZS</span>

                <input
                  id="transaction-amount"
                  type="number"
                  name="amount"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Destination Account */}
            {isTransfer && (
              <div className="transaction-field">
                <label htmlFor="transaction-to-account">
                  To Account <span>*</span>
                </label>

                <select
                  id="transaction-to-account"
                  name="toAccount"
                  value={form.toAccount}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>
                    Select destination
                  </option>

                  {ACCOUNTS.filter(
                    (account) => account !== form.account
                  ).map((account) => (
                    <option key={account} value={account}>
                      {account}
                    </option>
                  ))}
                </select>
              </div>
            )}

          </div>

          {/* Transfer Information */}
          {isTransfer && (
            <div className="transfer-information">
              <div className="transfer-information-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path d="M7 7h13l-4-4" />
                  <path d="M20 7l-4 4" />
                  <path d="M17 17H4l4 4" />
                  <path d="M4 17l4-4" />
                </svg>
              </div>

              <div>
                <strong>Account Transfer</strong>
                <p>
                  Select different source and destination accounts
                  for this transaction.
                </p>
              </div>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="transaction-alert success-alert">
              <span className="alert-icon">✓</span>
              <p>{success}</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="transaction-alert error-alert">
              <span className="alert-icon">!</span>
              <p>{error}</p>
            </div>
          )}

          {/* Footer */}
          <div className="transaction-form-footer">
            <div className="transaction-footer-note">
              <span className="footer-note-icon">i</span>
              <p>
                Your transaction will be saved to the corresponding
                monthly Google Sheets worksheet.
              </p>
            </div>

            <button
              type="submit"
              className="transaction-submit-button"
              disabled={loading || !googleReady}
            >
              {loading ? (
                <>
                  <span className="button-spinner" />
                  Saving transaction...
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>

                  Save Transaction
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </section>
  );
}
