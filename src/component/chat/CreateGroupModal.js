
import React from "react";

const CreateGroupModal = ({
  showCreateGroupModal,
  handleCloseCreateGroupModal,
  groupLoading,
  groupName,
  setGroupName,
  groupImage,
  setGroupImage,
  safeUsers,
  selectedGroupMembers,
  setSelectedGroupMembers,
  renderAvatar,
  handleCreateGroup,
}) => {
  if (!showCreateGroupModal) return null;

  return (
    <div
      className="delete-modal-overlay"
      onClick={handleCloseCreateGroupModal}
    >
      <div
        className="delete-modal create-group-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h3>Create New Group</h3>

        <label>Group Name</label>
        <input
          type="text"
          placeholder="Enter group name"
          disabled={groupLoading}
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          maxLength={100}
        />

        <label>Group Image (Optional)</label>
        <input
          type="file"
          accept="image/*"
          disabled={groupLoading}
          onChange={(e) => setGroupImage(e.target.files?.[0] || null)}
        />

        <label>Select Group Members</label>

        <div className="create-group-members">
          {safeUsers.map((user) => {
            const isSelected = selectedGroupMembers.some(
              (id) => Number(id) === Number(user.id)
            );

            return (
              <label key={user.id} className="create-group-member">
                <input
                  type="checkbox"
                  disabled={groupLoading}
                  checked={isSelected}
                  onChange={(e) => {
                    setSelectedGroupMembers((previous) =>
                      e.target.checked
                        ? [...previous, user.id]
                        : previous.filter(
                            (id) => Number(id) !== Number(user.id)
                          )
                    );
                  }}
                />

                {renderAvatar(user, "chat-avatar")}

                <span>{user.name}</span>
              </label>
            );
          })}
        </div>

        <p>{selectedGroupMembers.length} members selected</p>

        <button
          type="button"
          disabled={
            groupLoading ||
            !groupName.trim() ||
            selectedGroupMembers.length === 0
          }
          onClick={handleCreateGroup}
        >
          {groupLoading ? "Creating..." : "Create Group"}
        </button>

        <button
          type="button"
          disabled={groupLoading}
          onClick={handleCloseCreateGroupModal}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default CreateGroupModal;
