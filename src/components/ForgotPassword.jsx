import { useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { delay } from "../utils/delay";
import Loader from "./Loader";

const RESET_ERRORS = [
  "RESET_INVALID",
  "RESET_EXPIRED",
  "RESET_LOCKED",
];

function ForgotPassword({ loginType, onBack }) {
  const {
    requestPasswordReset,
    verifyPasswordResetCode,
    resetPassword,
    cancelPasswordReset,
  } = useAuth();

  const [step, setStep] = useState("email");

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [requestId, setRequestId] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const submissionLock = useRef(false);

  // RETURN TO LOGIN

  function handleBack() {
    if (submissionLock.current) return;

    cancelPasswordReset();
    onBack();
  }

  // RESTART RECOVERY

  function restartRecovery() {
    cancelPasswordReset();

    setStep("email");
    setCode("");
    setDemoCode("");
    setRequestId("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setError("");
  }

  // HANDLE RECOVERY ERRORS

  function handleRecoveryError(result) {
    if (RESET_ERRORS.includes(result.code)) {
      restartRecovery();
    }

    setError(result.message);
  }

  // REQUEST VERIFICATION CODE

  async function handleRequestCode(event) {
    event.preventDefault();

    if (submissionLock.current) return;

    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }

    submissionLock.current = true;
    setIsProcessing(true);

    try {
      await delay(800);

      const result = requestPasswordReset(
        loginType,
        email.trim(),
      );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setRequestId(result.requestId);
      setDemoCode(result.demoCode);
      setCode("");
      setStep("verification");
    } catch {
      setError("Unable to generate a code. Please try again.");
    } finally {
      submissionLock.current = false;
      setIsProcessing(false);
    }
  }

  // VERIFY CODE

  async function handleVerifyCode(event) {
    event.preventDefault();

    if (submissionLock.current) return;

    setError("");

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the six-digit verification code");
      return;
    }

    submissionLock.current = true;
    setIsProcessing(true);

    try {
      await delay(600);

      const result = verifyPasswordResetCode(
        requestId,
        code,
      );

      if (!result.success) {
        handleRecoveryError(result);
        return;
      }

      setCode("");
      setDemoCode("");
      setStep("password");
    } catch {
      setError("Unable to verify your code. Please try again.");
    } finally {
      submissionLock.current = false;
      setIsProcessing(false);
    }
  }

  // RESET PASSWORD

  async function handleResetPassword(event) {
    event.preventDefault();

    if (submissionLock.current) return;

    setError("");

    if (password.length < 8 || !password.trim()) {
      setError("Password must contain at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    submissionLock.current = true;
    setIsProcessing(true);

    try {
      await delay(800);

      const result = resetPassword(
        requestId,
        password,
        confirmPassword,
      );

      if (!result.success) {
        handleRecoveryError(result);
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setRequestId("");
      setStep("success");
    } catch {
      setError("Unable to reset your password. Please try again.");
    } finally {
      submissionLock.current = false;
      setIsProcessing(false);
    }
  }

  const stepDetails = {
    email: {
      title: "Forgot password?",
      description:
        "Enter the email address registered to your account.",
      icon: Mail,
      buttonLabel: "Get verification code",
      loadingLabel: "Generating code...",
      onSubmit: handleRequestCode,
    },
    verification: {
      title: "Verify your email",
      description:
        "Enter the six-digit verification code to continue.",
      icon: ShieldCheck,
      buttonLabel: "Verify code",
      loadingLabel: "Verifying...",
      onSubmit: handleVerifyCode,
    },
    password: {
      title: "Reset password",
      description:
        "Create a new password to regain access to your account.",
      icon: LockKeyhole,
      buttonLabel: "Reset password",
      loadingLabel: "Resetting password...",
      onSubmit: handleResetPassword,
    },
  };

  // SUCCESS STATE

  if (step === "success") {
    return (
      <section className="password-recovery recovery-success">
        <div className="recovery-success-icon">
          <CheckCircle2 size={36} aria-hidden="true" />
        </div>

        <div
          className="recovery-success-content"
          role="status"
        >
          <h2 className="login-form-title">
            Password reset successful
          </h2>

          <p className="login-form-description">
            Your password has been updated. You can now
            log in using your new password.
          </p>
        </div>

        <button
          className="btn btn-primary login-submit"
          type="button"
          onClick={handleBack}
        >
          <span className="login-submit-label">
            Back to login
          </span>

          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>
    );
  }

  const currentStep = stepDetails[step];
  const StepIcon = currentStep.icon;

  return (
    <section className="password-recovery">
      <button
        className="recovery-back-button"
        type="button"
        onClick={handleBack}
        disabled={isProcessing}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to login</span>
      </button>

      <div className="recovery-step-indicator">
        {["email", "verification", "password"].map(
          (item, index, steps) => (
            <span
              key={item}
              className={`recovery-step ${
                index <= steps.indexOf(step)
                  ? "recovery-step-active"
                  : ""
              }`}
              aria-hidden="true"
            />
          ),
        )}
      </div>

      <div className="login-form-header recovery-header">
        <div className="recovery-header-icon">
          <StepIcon size={26} aria-hidden="true" />
        </div>

        <h2 className="login-form-title">
          {currentStep.title}
        </h2>

        <p className="login-form-description">
          {currentStep.description}
        </p>
      </div>

      <form
        className="login-form recovery-form"
        onSubmit={currentStep.onSubmit}
        noValidate
        aria-busy={isProcessing}
      >
        {/* EMAIL ADDRESS */}

        {step === "email" && (
          <div className="form-group">
            <label
              className="form-label"
              htmlFor="recovery-email"
            >
              Email address
            </label>

            <div className="login-input-wrapper">
              <Mail
                className="login-input-icon"
                size={18}
                aria-hidden="true"
              />

              <input
                className="form-input login-input"
                id="recovery-email"
                type="email"
                placeholder="Enter registered email"
                autoComplete="email"
                value={email}
                disabled={isProcessing}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
              />
            </div>
          </div>
        )}

        {/* VERIFICATION CODE */}

        {step === "verification" && (
          <>
            <div className="recovery-demo-notice">
              <span className="recovery-demo-label">
                Demo verification code
              </span>

              <strong className="recovery-demo-code">
                {demoCode}
              </strong>

              <p className="recovery-demo-description">
                Email delivery is simulated. Use this code
                to continue. It expires five minutes after
                generation.
              </p>
            </div>

            <div className="form-group">
              <label
                className="form-label"
                htmlFor="recovery-code"
              >
                Verification code
              </label>

              <input
                className="form-input recovery-code-input"
                id="recovery-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                value={code}
                disabled={isProcessing}
                onChange={(event) =>
                  setCode(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6),
                  )
                }
                required
              />
            </div>

            <button
              className="forgot-password-button recovery-resend-button"
              type="button"
              onClick={restartRecovery}
              disabled={isProcessing}
            >
              Request a new code
            </button>
          </>
        )}

        {/* NEW PASSWORD */}

        {step === "password" && (
          <>
            <div className="form-group">
              <label
                className="form-label"
                htmlFor="recovery-password"
              >
                New password
              </label>

              <div className="login-input-wrapper password-input-wrapper">
                <LockKeyhole
                  className="login-input-icon"
                  size={18}
                  aria-hidden="true"
                />

                <input
                  className="form-input login-input password-input"
                  id="recovery-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  value={password}
                  disabled={isProcessing}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  required
                />

                <button
                  className="password-toggle"
                  type="button"
                  disabled={isProcessing}
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  aria-label={
                    showPassword
                      ? "Hide new password"
                      : "Show new password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <span className="recovery-field-hint">
                Use at least 8 characters.
              </span>
            </div>

            {/* CONFIRM PASSWORD */}

            <div className="form-group">
              <label
                className="form-label"
                htmlFor="recovery-confirm-password"
              >
                Confirm password
              </label>

              <div className="login-input-wrapper password-input-wrapper">
                <LockKeyhole
                  className="login-input-icon"
                  size={18}
                  aria-hidden="true"
                />

                <input
                  className="form-input login-input password-input"
                  id="recovery-confirm-password"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  disabled={isProcessing}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  required
                />

                <button
                  className="password-toggle"
                  type="button"
                  disabled={isProcessing}
                  onClick={() =>
                    setShowConfirmPassword((prev) => !prev)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirmation password"
                      : "Show confirmation password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          </>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <p
            className="feedback-message feedback-error login-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* SUBMIT BUTTON */}

        <button
          className={`btn btn-primary login-submit ${
            isProcessing ? "btn-loading" : ""
          }`}
          type="submit"
          disabled={isProcessing}
        >
          {isProcessing ? (
            <Loader
              size={18}
              text={currentStep.loadingLabel}
              className="login-button-loader"
            />
          ) : (
            <>
              <span className="login-submit-label">
                {currentStep.buttonLabel}
              </span>

              <ArrowRight
                className="login-submit-icon"
                size={18}
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>
    </section>
  );
}

export default ForgotPassword;