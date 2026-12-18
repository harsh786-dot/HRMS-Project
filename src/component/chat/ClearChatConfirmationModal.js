
import React from "react";
import { STRINGS } from "../../constants/strings";

const ClearChatConfirmationModal = ({
  showClearChatModal,
  setShowClearChatModal,
  clearChatLoading,
  handleClearChat,
}) => {
  if (!showClearChatModal) return null;

  return (
    <div
      className="delete-modal-overlay"
      onClick={() => {
        if (!clearChatLoading) {
          setShowClearChatModal(false);
        }
      }}
    >
      <div
        className="delete-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{STRINGS.CLEAR_CHAT_QUESTION}</h3>

        <p>{STRINGS.CLEAR_CHAT_DESCRIPTION}</p>

        <button
          type="button"
          disabled={clearChatLoading}
          onClick={handleClearChat}
        >
          {clearChatLoading ? STRINGS.CLEARING : STRINGS.CLEAR_CHAT}
        </button>

        <button
          type="button"
          disabled={clearChatLoading}
          onClick={() => setShowClearChatModal(false)}
        >
          {STRINGS.CANCEL}
        </button>
      </div>
    </div>
  );
};

export default ClearChatConfirmationModal;
