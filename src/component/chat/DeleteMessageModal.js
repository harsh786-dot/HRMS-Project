
import React from "react";
import { STRINGS } from "../../constants/strings";

const DeleteMessageModal = ({
  showDeleteOptions,
  deleteTargetMessage,
  currentEmployeeId,
  handleConfirmDeleteForMe,
  handleConfirmDeleteForEveryone,
  setShowDeleteOptions,
  setDeleteTargetMessage,
}) => {
  if (!showDeleteOptions || !deleteTargetMessage) return null;

  return (
    <div className="delete-modal-overlay">
      <div className="delete-modal">
        <h3>{STRINGS.DELETE_MESSAGE}</h3>

        <p>{STRINGS.DELETE_MESSAGE_QUESTION}</p>

        <button type="button" onClick={handleConfirmDeleteForMe}>
          {STRINGS.DELETE_FOR_ME}
        </button>

        {Number(deleteTargetMessage.sender) ===
          Number(currentEmployeeId) && (
          <button
            type="button"
            onClick={handleConfirmDeleteForEveryone}
          >
            {STRINGS.DELETE_FOR_EVERYONE}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setShowDeleteOptions(false);
            setDeleteTargetMessage(null);
          }}
        >
          {STRINGS.CANCEL}
        </button>
      </div>
    </div>
  );
};

export default DeleteMessageModal;
