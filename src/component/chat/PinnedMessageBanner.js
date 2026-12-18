import React from "react";
import { STRINGS } from "../../constants/strings";

const PinnedMessageBanner = ({
  pinnedMessages,
  handlePinnedMessageClick,
}) => {
  if (!pinnedMessages.length) return null;

  return (
    <div className="pinned-messages-banner">
      <div className="pinned-banner-icon">📌</div>

      <div className="pinned-banner-content">
        <strong>{STRINGS.PINNED_MESSAGE}</strong>

        <div className="pinned-banner-list">
          {pinnedMessages.map((msg) => (
            <button
              type="button"
              key={msg.id}
              onClick={() => handlePinnedMessageClick(msg.id)}
              title={STRINGS.GO_TO_PINNED_MESSAGE}
            >
              {msg.message}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PinnedMessageBanner;