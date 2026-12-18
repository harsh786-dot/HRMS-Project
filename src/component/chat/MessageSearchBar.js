
import React from "react";
import { STRINGS } from "../../constants/strings";

const MessageSearchBar = ({
  isOpen,
  search,
  onSearchChange,
  resultCount,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="message-search-bar">
      <span className="message-search-icon">⌕</span>

      <input
        type="text"
        autoFocus
        placeholder={STRINGS.SEARCH_MESSAGES_PLACEHOLDER}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label={STRINGS.SEARCH_MESSAGES_ARIA}
      />

      {search && (
        <span className="message-search-count">
          {resultCount} found
        </span>
      )}

      <button
        type="button"
        className="message-search-close"
        onClick={onClose}
        title={STRINGS.CLOSE_SEARCH}
      >
        ×
      </button>
    </div>
  );
};

export default MessageSearchBar;
