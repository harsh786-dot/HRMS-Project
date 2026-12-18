import React from "react";
import Button from "../button/Button";

const GroupSettingsModal = ({
  showGroupSettings,
  activeConversation,
  handleCloseGroupSettings,
  groupMembers,
  groupName,
  setGroupName,
  groupImage,
  setGroupImage,
  isCurrentUserGroupAdmin,
  groupMemberActionLoading,
  handleUpdateGroup,
  renderAvatar,
  currentEmployeeId,
  handleGroupRoleChange,
  handleGroupParticipants,
  safeUsers,
  selectedExistingGroupMembers,
  setSelectedExistingGroupMembers,
  handleLeaveGroup,
  handleDeleteGroup,
}) => {
  if (!showGroupSettings || !activeConversation) return null;

  return (
    <div className="group-settings-modal-overlay">
      <div className="group-settings-modal">
        <button
          type="button"
          className="group-settings-close"
          onClick={handleCloseGroupSettings}
          title="Close group settings"
        >
          ×
        </button>

        {/* Group Profile */}
        <div className="group-settings-profile">
          <div className="group-settings-photo">
            {activeConversation.group_image ? (
              <img
                src={activeConversation.group_image}
                alt={activeConversation.group_name || "Group"}
              />
            ) : (
              activeConversation.group_name?.charAt(0).toUpperCase() || "G"
            )}
          </div>

          <h2>{activeConversation.group_name || "Group"}</h2>
          <p>{groupMembers.length} participants</p>
        </div>

        {/* Group Name */}
        <div className="group-settings-section">
          <label>Group Name</label>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            maxLength={100}
            disabled={!isCurrentUserGroupAdmin || groupMemberActionLoading}
          />
        </div>

        {/* Group Image */}
        <div className="group-settings-section">
          <label>Group Photo</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setGroupImage(e.target.files?.[0] || null)}
            disabled={!isCurrentUserGroupAdmin || groupMemberActionLoading}
          />

          {isCurrentUserGroupAdmin && (
            <div className="group-settings-primary-action">
              <Button
                text={
                  groupMemberActionLoading
                    ? "Updating..."
                    : "Save Group Details"
                }
                width="100%"
                height="42px"
                className="group-settings-primary-button"
                disabled={groupMemberActionLoading || !groupName.trim()}
                onClick={handleUpdateGroup}
              />
            </div>
          )}
        </div>

        {/* Participants */}
        <div className="group-settings-section">
          <div className="group-settings-section-heading">
            <h4>Participants</h4>
            <span>{groupMembers.length}</span>
          </div>

          <div className="group-settings-participants">
            {groupMembers.map((item) => (
              <div
                key={item.employee?.id}
                className="group-settings-participant"
              >
                <div className="group-settings-person">
                  {renderAvatar(item.employee, "chat-avatar")}

                  <div className="group-settings-person-info">
                    <strong>{item.employee.name}</strong>
                    <span
                      className={
                        item.role === "ADMIN"
                          ? "group-admin-label"
                          : "group-member-label"
                      }
                    >
                      {item.role === "ADMIN" ? "Group Admin" : "Member"}
                    </span>
                  </div>
                </div>

                {isCurrentUserGroupAdmin &&
                  Number(item.employee.id) !== Number(currentEmployeeId) && (
                    <div className="group-settings-person-actions">
                      <button
                        type="button"
                        disabled={groupMemberActionLoading}
                        onClick={() =>
                          handleGroupRoleChange(
                            item.employee.id,
                            item.role === "ADMIN" ? "MEMBER" : "ADMIN",
                          )
                        }
                      >
                        {item.role === "ADMIN" ? "Make Member" : "Make Admin"}
                      </button>

                      <button
                        type="button"
                        className="group-remove-button"
                        disabled={groupMemberActionLoading}
                        onClick={() =>
                          handleGroupParticipants("remove", [item.employee.id])
                        }
                      >
                        Remove
                      </button>
                    </div>
                  )}
              </div>
            ))}
          </div>
        </div>

        {/* Add Participants */}
        {isCurrentUserGroupAdmin && (
          <div className="group-settings-section">
            <h4>Add Participants</h4>

            <div className="group-settings-add-list">
              {safeUsers
                .filter(
                  (user) =>
                    !groupMembers.some(
                      (member) =>
                        Number(member.employee?.id) === Number(user.id),
                    ),
                )
                .map((user) => (
                  <label key={user.id} className="group-settings-add-person">
                    <input
                      type="checkbox"
                      className="group-settings-checkbox"
                      checked={selectedExistingGroupMembers.some(
                        (id) => Number(id) === Number(user.id),
                      )}
                      disabled={groupMemberActionLoading}
                      onChange={(e) => {
                        setSelectedExistingGroupMembers((prev) =>
                          e.target.checked
                            ? [...prev, user.id]
                            : prev.filter(
                                (id) => Number(id) !== Number(user.id),
                              ),
                        );
                      }}
                    />

                    {renderAvatar(user, "chat-avatar")}
                    <span>{user.name}</span>
                  </label>
                ))}
            </div>

            <div className="group-settings-primary-action">
              <Button
                text={
                  groupMemberActionLoading
                    ? "Updating..."
                    : `Add Selected Members (${selectedExistingGroupMembers.length})`
                }
                width="100%"
                height="42px"
                className="group-settings-primary-button"
                disabled={
                  groupMemberActionLoading ||
                  selectedExistingGroupMembers.length === 0
                }
                onClick={() =>
                  handleGroupParticipants("add", selectedExistingGroupMembers)
                }
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="group-settings-footer">
          <button
            type="button"
            disabled={groupMemberActionLoading}
            onClick={handleLeaveGroup}
          >
            Leave Group
          </button>

          {isCurrentUserGroupAdmin && (
            <button
              type="button"
              className="group-delete-button"
              disabled={groupMemberActionLoading}
              onClick={handleDeleteGroup}
            >
              Delete Group
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupSettingsModal;
