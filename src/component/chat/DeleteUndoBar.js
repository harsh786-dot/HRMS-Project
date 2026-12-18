import React from "react";
import { STRINGS } from "../../constants/strings";

const DeleteUndoBar = ({
  pendingDeleteMessage,
  currentConversationId,
  handleUndoDelete,
}) => {
  if (pendingDeleteMessage?.conversationId !== currentConversationId) {
    return null;
  }

  return (
    <div className="delete-undo-bar">
      <span>{STRINGS.MESSAGE_DELETED}</span>

      <button type="button" onClick={handleUndoDelete}>
        {STRINGS.UNDO}
      </button>
    </div>
  );
};

export default DeleteUndoBar;