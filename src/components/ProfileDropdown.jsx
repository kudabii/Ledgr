import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronDown,
  UserRound,
  Settings,
  LockKeyhole,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";
import "./ProfileDropdown.css";

function ProfileDropdown() {
  const { user, logout, isLoggingOut } = useAuth();

  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  const navigate = useNavigate();

  const name = user?.name || "Administrator";

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  const roleLabels = {
    admin: "Admin account",
    individual: "Personal account",
    business: "Business account",
  };

  const accountType =
    roleLabels[user?.role] || "Ledgr account";

  const basePath =
    user?.role === "admin"
      ? "/admin/dashboard"
      : "/dashboard";

  const profileOptions = [
    {
      label: "My profile",
      icon: UserRound,
      path: `${basePath}/profile`,
      disabled: false,
    },
    {
      label: "Account settings",
      icon: Settings,
      path: `${basePath}/settings`,
      disabled: false,
    },
    {
      label: "Change password",
      icon: LockKeyhole,
      path: `${basePath}/change-password`,
      disabled: false,
    },
  ];

  // CLOSE DROPDOWN

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [isOpen]);

  // HANDLE PROFILE NAVIGATION

  function handleNavigation(path) {
    setIsOpen(false);
    navigate(path);
  }

  return (
    <div
      className="profile-dropdown"
      ref={dropdownRef}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsOpen(false);
        }
      }}
    >
      {/* HEADER PROFILE TRIGGER */}

      <button
        ref={triggerRef}
        type="button"
        className={`header-profile-button ${
          isOpen ? "profile-button-open" : ""
        }`}
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={`Toggle profile menu for ${name}`}
        aria-expanded={isOpen}
        aria-controls={
          isOpen ? "profile-dropdown-menu" : undefined
        }
        disabled={isLoggingOut}
      >
        {/* PROFILE AVATAR */}

        <span
          className="header-profile-avatar"
          aria-hidden="true"
        >
          {initials}
        </span>

        {/* ACCOUNT INFORMATION */}

        <span className="header-profile-identity">
          <span
            className="header-profile-name"
            title={name}
          >
            {name}
          </span>

          <span className="header-profile-role">
            {accountType}
          </span>
        </span>

        {/* DROPDOWN CHEVRON */}

        <ChevronDown
          className="header-profile-chevron"
          size={16}
          aria-hidden="true"
        />
      </button>

      {/* PROFILE DROPDOWN MENU */}

      {isOpen && (
        <div
          className="profile-dropdown-menu"
          id="profile-dropdown-menu"
        >
          <div className="profile-dropdown-header">
            <span className="profile-dropdown-avatar">
              {initials}
            </span>

            <div className="profile-dropdown-identity">
              <h3 className="profile-dropdown-name">
                {name}
              </h3>

              <p className="profile-dropdown-role">
                {accountType}
              </p>
            </div>
          </div>

          <div className="profile-dropdown-divider" />

          <div className="profile-dropdown-options">
            {profileOptions.map((option) => {
              const Icon = option.icon;

              return (
                <button
                  key={option.label}
                  type="button"
                  className="profile-dropdown-item"
                  disabled={option.disabled || isLoggingOut}
                  title={
                    option.disabled
                      ? "Coming soon"
                      : undefined
                  }
                  onClick={() =>
                    handleNavigation(option.path)
                  }
                >
                  <Icon
                    size={18}
                    className="profile-dropdown-icon"
                    aria-hidden="true"
                  />

                  <span className="profile-dropdown-label">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="profile-dropdown-divider" />

          <button
            type="button"
            className="profile-dropdown-item profile-dropdown-logout"
            onClick={logout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <Loader size={18} />
            ) : (
              <LogOut
                size={18}
                className="profile-dropdown-icon"
                aria-hidden="true"
              />
            )}

            <span className="profile-dropdown-label">
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileDropdown;