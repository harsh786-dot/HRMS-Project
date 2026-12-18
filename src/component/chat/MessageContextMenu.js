
import React from "react";
import { STRINGS } from "../../constants/strings";

const MessageContextMenu = ({
  contextMenu,
  currentEmployeeId,
  handleToggleMessageSelection,
  closeContextMenu,
  setReplyMessage,
  reactionPickerMessageId,
  setReactionPickerMessageId,
  handleForwardClick,
  handlePinMessage,
  handleEditClick,
  handleOpenDeleteOptions,
}) => {
  if (!contextMenu.visible || !contextMenu.message) return null;

  return (
    <div
      className="message-context-menu"
      style={{
        position: "fixed",
        left: contextMenu.x,
        top: contextMenu.y,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {!contextMenu.message.is_deleted_for_everyone && (
        <>
          <button
            type="button"
            onClick={() => {
              handleToggleMessageSelection(contextMenu.message.id);
              closeContextMenu();
            }}
          >
            {STRINGS.SELECT}
          </button>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(contextMenu.message.message);
              closeContextMenu();
            }}
          >
            {STRINGS.COPY}
          </button>

          <button
            type="button"
            onClick={() => {
              setReplyMessage(contextMenu.message);
              closeContextMenu();
            }}
          >
            {STRINGS.REPLY}
          </button>

          <button
            type="button"
            onClick={() => {
              setReactionPickerMessageId(
                reactionPickerMessageId === contextMenu.message.id
                  ? null
                  : contextMenu.message.id
              );
              closeContextMenu();
            }}
          >
            {STRINGS.REACT}
          </button>

          <button
            type="button"
            onClick={() => handleForwardClick(contextMenu.message)}
          >
            {STRINGS.FORWARD}
          </button>

          <button
            type="button"
            onClick={() => handlePinMessage(contextMenu.message)}
          >
            {contextMenu.message.is_pinned ? STRINGS.UNPIN : STRINGS.PIN}
          </button>

          {Number(contextMenu.message.sender) ===
            Number(currentEmployeeId) && (
            <button
              type="button"
              onClick={() => {
                handleEditClick(contextMenu.message);
                closeContextMenu();
              }}
            >
              {STRINGS.EDIT}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              handleOpenDeleteOptions(contextMenu.message);
              closeContextMenu();
            }}
          >
            {STRINGS.DELETE}
          </button>
        </>
      )}
    </div>
  );
};

export default MessageContextMenu;
