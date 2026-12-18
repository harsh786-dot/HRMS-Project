
import React from "react";

const BulkConversationDeleteModal = ({
  showBulkConversationDelete,
  setShowBulkConversationDelete,
  selectedConversationIds,
  bulkConversationLoading,
  handleBulkDeleteConversations,
}) => {
  if (!showBulkConversationDelete) return null;

  return (
    <div
      className="delete-modal-overlay"
      onClick={() => {
        if (!bulkConversationLoading) {
          setShowBulkConversationDelete(false);
        }
      }}
    >
      <div
        className="delete-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h3>Delete selected chats?</h3>

        <p>
          {selectedConversationIds.length} chats will be removed from your
          chat list only.
        </p>

        <button
          type="button"
          disabled={bulkConversationLoading}
          onClick={handleBulkDeleteConversations}
        >
          {bulkConversationLoading ? "Deleting..." : "Delete"}
        </button>

        <button
          type="button"
          disabled={bulkConversationLoading}
          onClick={() => setShowBulkConversationDelete(false)}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default BulkConversationDeleteModal;
