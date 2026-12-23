import { useEffect, useId, useRef, useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import useDebounce from "../hooks/useDebounce";
import "./CustomerSearch.css";

// SEARCHABLE CUSTOMER DROPDOWN

function matchesCustomerSearch(account, term) {
  return (
    account.name.toLowerCase().includes(term) ||
    String(account.accountNumber).includes(term)
  );
}

function getCustomerInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2)
    .map((word) => word[0]).join("").toUpperCase();
}

function CustomerSearch({
  accounts,
  search,
  selectedNumber,
  selectedName,
  onSearch,
  onSelect,
  onClear,
  wrapperClass = "customer-search-wrapper",
  inputClass = "customer-search-input",
  iconClass = "customer-search-icon",
  placeholder = "Search name or account number",
  ariaLabel = "Search customers",
  allowFreeText = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const id = useId();
  const listId = `${id}-customer-options`;

  // Debounce suggestions without delaying the input value or URL.
  const query = selectedNumber ? "" : search.trim().toLowerCase();
  const debouncedQuery = useDebounce(query, 300);
  const isPending = Boolean(query) && query !== debouncedQuery;
  const term = query ? debouncedQuery : "";

  // Put names beginning with the search text first.
  function matchRank(account) {
    const name = account.name.toLowerCase();
    if (name.startsWith(term)) return 0;
    if (name.split(/\s+/).some((word) => word.startsWith(term))) return 1;
    if (String(account.accountNumber).startsWith(term)) return 2;
    return 3;
  }

  const suggestions = isPending
    ? []
    : accounts
        .filter((account) => matchesCustomerSearch(account, term))
        .sort((a, b) =>
          matchRank(a) - matchRank(b) || a.name.localeCompare(b.name),
        );

  // Never display or select results for an older search term.
  const menuVisible = isOpen && !isPending &&
    (!allowFreeText || suggestions.length > 0 || !query);

  const activeOption = menuVisible ? suggestions[activeIndex] : undefined;
  const displayValue = selectedNumber ? selectedName : search;
  const hasValue = Boolean(displayValue || selectedNumber);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!menuVisible || activeIndex < 0) return;

    const list = listRef.current;
    const option = list?.querySelector(`[data-option-index="${activeIndex}"]`);
    if (!list || !option) return;

    // Scroll the suggestions only, not the dashboard.
    const listBounds = list.getBoundingClientRect();
    const optionBounds = option.getBoundingClientRect();

    if (optionBounds.bottom > listBounds.bottom) {
      list.scrollTop += optionBounds.bottom - listBounds.bottom;
    } else if (optionBounds.top < listBounds.top) {
      list.scrollTop -= listBounds.top - optionBounds.top;
    }
  }, [menuVisible, activeIndex]);

  function closeDropdown() {
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function selectCustomer(account) {
    onSelect(account.accountNumber);
    inputRef.current?.focus();
    closeDropdown();
  }

  function clearSearch() {
    onClear();
    inputRef.current?.focus();
    closeDropdown();
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);

      if (isPending || !suggestions.length) return;

      const direction = event.key === "ArrowDown" ? 1 : -1;

      setActiveIndex((previous) => {
        if (!menuVisible || previous < 0 || previous >= suggestions.length) {
          return direction === 1 ? 0 : suggestions.length - 1;
        }

        return (previous + direction + suggestions.length) % suggestions.length;
      });
    }

    if (event.key === "Enter" && menuVisible && activeOption) {
      event.preventDefault();
      selectCustomer(activeOption);
    }
  }

  return (
    <div
      ref={wrapperRef}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.preventDefault();
          inputRef.current?.focus();
          closeDropdown();
        }
      }}
      className={`${wrapperClass} customer-autocomplete${
        menuVisible ? " customer-autocomplete-open" : ""
      }${hasValue ? " customer-autocomplete-has-value" : ""}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          closeDropdown();
        }
      }}
    >
      <Search
        size={18}
        className={`${iconClass} customer-autocomplete-search-icon`}
        aria-hidden="true"
      />

      <input
        ref={inputRef}
        type="text"
        role="combobox"
        className={`form-input ${inputClass} customer-autocomplete-input`}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-expanded={menuVisible}
        aria-controls={menuVisible ? listId : undefined}
        aria-activedescendant={
          menuVisible && activeOption ? `${listId}-${activeIndex}` : undefined
        }
        autoComplete="off"
        value={displayValue}
        onFocus={() => {
          if (!selectedNumber) setIsOpen(true);
        }}
        onClick={() => setIsOpen(true)}
        onChange={(event) => {
          onSearch(event.target.value);
          setIsOpen(true);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />

      <div className="customer-autocomplete-controls">
        {hasValue && (
          <button
            type="button"
            className="customer-autocomplete-button"
            aria-label="Clear customer search"
            title="Clear customer search"
            onClick={clearSearch}
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className="customer-autocomplete-button"
          aria-label={menuVisible ? "Close customer suggestions" : "Open customer suggestions"}
          aria-expanded={menuVisible}
          aria-controls={menuVisible ? listId : undefined}
          onClick={() => {
            const nextOpen = !menuVisible;
            inputRef.current?.focus();
            setIsOpen(nextOpen);
            setActiveIndex(-1);
          }}
        >
          <ChevronDown
            size={16}
            className="customer-autocomplete-chevron"
            aria-hidden="true"
          />
        </button>
      </div>

      {menuVisible && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Matching customers"
          className="customer-autocomplete-list"
        >
          {suggestions.length ? (
            suggestions.map((account, index) => (
              <button
                id={`${listId}-${index}`}
                key={account.accountNumber}
                type="button"
                role="option"
                tabIndex={-1}
                data-option-index={index}
                aria-selected={
                  activeOption
                    ? index === activeIndex
                    : account.accountNumber === selectedNumber
                }
                className="customer-autocomplete-option"
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectCustomer(account)}
              >
                <span className="customer-autocomplete-avatar" aria-hidden="true">
                  {getCustomerInitials(account.name)}
                </span>

                <span className="customer-autocomplete-details">
                  <span className="customer-autocomplete-name">
                    {account.name}
                  </span>
                  <span className="customer-autocomplete-number">
                    {account.accountNumber}
                  </span>
                </span>
              </button>
            ))
          ) : (
            <p className="customer-autocomplete-empty" role="status">
              No matching customers found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default CustomerSearch;
