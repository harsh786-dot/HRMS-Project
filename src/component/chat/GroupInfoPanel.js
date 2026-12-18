
import React from "react";

const GroupInfoPanel = ({
  showGroupInfo,
  activeConversation,
  setShowGroupInfo,
  groupMembers,
  currentEmployeeId,
  renderAvatar,
  STRINGS,
  isCurrentUserGroupAdmin,
  handleOpenGroupSettings,
  handleLeaveGroup,
}) => {
  if (
    !showGroupInfo ||
    !activeConversation ||
    activeConversation.conversation_type !== "GROUP"
  ) {
    return null;
  }

  return (
    <div
      className="contact-info-overlay group-info-overlay"
      onClick={() => setShowGroupInfo(false)}
    >
      <div
        className="contact-info-panel group-info-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="contact-info-header">
          <h3>Group Info</h3>

          <button
            type="button"
            className="group-info-close"
            onClick={() => setShowGroupInfo(false)}
            aria-label="Close Group Info"
          >
            ×
          </button>
        </div>

        <div className="contact-info-profile">
          <div className="contact-info-avatar group-info-avatar">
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

        <div className="contact-info-details group-info-details">
          <div>
            <small>Group Name</small>
            <p>{activeConversation.group_name || STRINGS.NOT_AVAILABLE}</p>
          </div>

          <div>
            <small>Total Participants</small>
            <p>{groupMembers.length}</p>
          </div>

          <div>
            <small>Created By</small>
            <p>
              {groupMembers.find(
                (member) =>
                  Number(member.employee?.id) ===
                  Number(activeConversation.created_by)
              )?.employee?.name || STRINGS.NOT_AVAILABLE}
            </p>
          </div>
        </div>

        <div className="group-info-participants">
          <div className="group-info-participants-heading">
            <h4>Participants</h4>
            <span>{groupMembers.length}</span>
          </div>

          {groupMembers.map((item) => (
            <div
              className="group-info-participant"
              key={item.employee.id}
            >
              {renderAvatar(item.employee, "chat-avatar")}

              <div className="group-info-participant-details">
                <strong>
                  {item.employee.name}
                  {Number(item.employee.id) === Number(currentEmployeeId)
                    ? " (You)"
                    : ""}
                </strong>

                <small>
                  {item.employee.designation || STRINGS.EMPLOYEE}
                </small>
              </div>

              <span
                className={
                  item.role === "ADMIN"
                    ? "group-admin-label"
                    : "group-member-label"
                }
              >
                {item.role === "ADMIN" ? "Admin" : "Member"}
              </span>
            </div>
          ))}
        </div>

        <div className="group-info-actions">
          {isCurrentUserGroupAdmin && (
            <button
              type="button"
              className="group-info-settings-button"
              onClick={() => {
                setShowGroupInfo(false);
                handleOpenGroupSettings();
              }}
            >
              Group Settings
            </button>
          )}

          <button
            type="button"
            className="group-info-leave-button"
            onClick={handleLeaveGroup}
          >
            Leave Group
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupInfoPanel;
