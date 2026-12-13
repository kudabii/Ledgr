import { useState, useEffect, useRef } from "react";
import { ChevronDown, Check } from "lucide-react";

function Dropdown({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  className = "",
  disabled = false,
  ariaLabel = "Select an option",
}) {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  const selectedOption = options.find(
    (option) => option.value === value,
  );

  // CLOSE WHEN CLICKING OUTSIDE

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );
    };
  }, []);

  // SELECT AN OPTION

  function handleSelect(optionValue) {
    onChange(optionValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div
      ref={dropdownRef}
      className={`dropdown ${isOpen ? "dropdown-open" : ""} ${className}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.preventDefault();
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="dropdown-trigger"
        aria-label={`${ariaLabel}: ${selectedOption?.label || placeholder}`}
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen((previous) => !previous)}
      >
        <span className="dropdown-value">
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          size={16}
          className="dropdown-chevron"
          aria-hidden="true"
        />
      </button>

      {isOpen && !disabled && (
        <div className="dropdown-menu">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`dropdown-option ${
                value === option.value
                  ? "dropdown-option-selected"
                  : ""
              }`}
              aria-pressed={value === option.value}
              onClick={() => handleSelect(option.value)}
            >
              <span className="dropdown-option-label">
                {option.label}
              </span>

              {value === option.value && (
                <Check
                  size={16}
                  className="dropdown-check-icon"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dropdown;