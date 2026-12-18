
import React from "react";
import { STRINGS } from "../../constants/strings";

const ForwardMessageModal = ({
  forwardMessage,
  forwardLoading,
  setForwardMessage,
  forwardSearch,
  setForwardSearch,
  safeConversations,
  getOtherParticipant,
  getConversationDisplayName,
  isGroupConversation,
  getConversationSubtitle,
  selectedForwardConversationIds,
  handleForwardRecipientToggle,
  renderAvatar,
  handleConfirmForward,
}) => {
  if (!forwardMessage) return null;

  return (
    <div
      className="forward-modal-overlay"
      onClick={() => {
        if (!forwardLoading) setForwardMessage(null);
      }}
    >
      <div className="forward-modal" onClick={(e) => e.stopPropagation()}>
        <div className="forward-modal-header">
          <div>
            <h3>{STRINGS.FORWARD_MESSAGE}</h3>
            <p>{STRINGS.SELECT_RECIPIENTS}</p>
          </div>

          <button
            type="button"
            disabled={forwardLoading}
            onClick={() => setForwardMessage(null)}
          >
            ×
          </button>
        </div>

        <div className="forward-message-preview">
          <span>{STRINGS.FORWARDING}</span>
          <p>{forwardMessage.message}</p>
        </div>

        <input
          className="forward-search"
          type="text"
          placeholder={STRINGS.SEARCH_NAME}
          value={forwardSearch}
          onChange={(e) => setForwardSearch(e.target.value)}
        />

        <div className="forward-contact-list">
          {safeConversations
            .filter((conversation) => {
              const person = getOtherParticipant(conversation);
              const displayName = getConversationDisplayName(conversation);

              return `
                ${displayName}
                ${person?.name || ""}
                ${person?.designation || ""}
              `
                .toLowerCase()
                .includes(forwardSearch.trim().toLowerCase());
            })
            .map((conversation) => {
              const isGroup = isGroupConversation(conversation);
              const person = getOtherParticipant(conversation);
              const displayName = getConversationDisplayName(conversation);

              const avatarImage = isGroup
                ? conversation.group_image
                : person?.profile_image;

              const isSelected = selectedForwardConversationIds.includes(
                conversation.id
              );

              return (
                <div
                  key={conversation.id}
                  className={`forward-contact ${
                    isSelected ? "selected" : ""
                  }`}
                  onClick={() =>
                    handleForwardRecipientToggle(conversation.id)
                  }
                >
                  {renderAvatar(
                    { name: displayName, profile_image: avatarImage },
                    "forward-contact-avatar"
                  )}

                  <div className="forward-contact-info">
                    <strong>{displayName}</strong>
                    <span>
                      {isGroup
                        ? getConversationSubtitle(conversation)
                        : person?.designation || ""}
                    </span>
                  </div>

                  <div className="forward-contact-check">
                    {isSelected ? "✓" : ""}
                  </div>
                </div>
              );
            })}
        </div>

        <div className="forward-modal-footer">
          <span>
            {selectedForwardConversationIds.length} {STRINGS.SELECTED}
          </span>

          <button
            type="button"
            disabled={
              selectedForwardConversationIds.length === 0 || forwardLoading
            }
            onClick={handleConfirmForward}
          >
            {forwardLoading
              ? STRINGS.FORWARDING_PROGRESS
              : STRINGS.FORWARD_BUTTON}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForwardMessageModal;
