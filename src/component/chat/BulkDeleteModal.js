
import React from "react";
import { STRINGS } from "../../constants/strings";

const BulkDeleteModal = ({
  showBulkDeleteOptions,
  selectedMessageIds,
  safeMessages,
  currentEmployeeId,
  bulkDeleteLoading,
  CHAT_DELETE_TYPES,
  handleBulkDelete,
  handleCancelSelection,
}) => {
  if (!showBulkDeleteOptions) return null;

  const canDeleteForEveryone = safeMessages
    .filter((msg) => selectedMessageIds.includes(msg.id))
    .every(
      (msg) => Number(msg.sender) === Number(currentEmployeeId)
    );

  return (
    <div className="delete-modal-overlay">
      <div className="delete-modal">
        <h3>
          {selectedMessageIds.length} {STRINGS.MESSAGES}
        </h3>

        <p>{STRINGS.DELETE_SELECTED_QUESTION}</p>

        <button
          type="button"
          disabled={bulkDeleteLoading}
          onClick={() => handleBulkDelete(CHAT_DELETE_TYPES.FOR_ME)}
        >
          {STRINGS.DELETE_FOR_ME}
        </button>

        {canDeleteForEveryone && (
          <button
            type="button"
            disabled={bulkDeleteLoading}
            onClick={() =>
              handleBulkDelete(CHAT_DELETE_TYPES.FOR_EVERYONE)
            }
          >
            {STRINGS.DELETE_FOR_EVERYONE}
          </button>
        )}

        <button
          type="button"
          disabled={bulkDeleteLoading}
          onClick={handleCancelSelection}
        >
          {STRINGS.CANCEL}
        </button>
      </div>
    </div>
  );
};

export default BulkDeleteModal;
