
import React from "react";

const ChatSidebar = ({
  isSelectingConversations,
  handleOpenMyProfile,
  renderAvatar,
  profile,
  loggedInUser,
  setShowCreateGroupModal,
  setGroupName,
  setGroupImage,
  setSelectedGroupMembers,
  headerMenuRef,
  openConversationMenuId,
  setOpenConversationMenuId,
  setSelectedConversationIds,
  setIsSelectingConversations,
  handleCancelConversationSelection,
  selectedConversationIds,
  handleSelectAllConversations,
  bulkConversationLoading,
  setShowBulkConversationDelete,
  chatSearch,
  setChatSearch,
  STRINGS,
  searchText,
  filteredUsers,
  startChat,
  filteredConversations,
  isGroupConversation,
  getOtherParticipant,
  getConversationDisplayName,
  currentConversationId,
  handleToggleConversationSelection,
  openConversation,
  getConversationSubtitle,
}) => {
  return (
    <div className="messages-sidebar whatsapp-sidebar">
      {!isSelectingConversations ? (
        <div className="chat-sidebar-header">
          <div
            className="chat-sidebar-profile"
            onClick={handleOpenMyProfile}
            role="button"
            tabIndex={0}
            title="My Profile"
          >
            {renderAvatar(profile, "chat-sidebar-avatar")}

            <div className="chat-sidebar-user-info">
              <h3>
                {profile?.name || loggedInUser.username || "My Profile"}
              </h3>
              <p>My Profile</p>
            </div>
          </div>

          <div className="chat-sidebar-actions">
            <button
              type="button"
              title="My Profile"
              onClick={handleOpenMyProfile}
            >
              👤
            </button>

            <button
              type="button"
              title="Create New Group"
              onClick={() => {
                setShowCreateGroupModal(true);
                setGroupName("");
                setGroupImage(null);
                setSelectedGroupMembers([]);
              }}
            >
              👥
            </button>

            <div className="whatsapp-header-menu-wrapper" ref={headerMenuRef}>
              <button
                type="button"
                className="whatsapp-header-menu-button"
                title="Menu"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenConversationMenuId(
                    openConversationMenuId === "sidebar-menu"
                      ? null
                      : "sidebar-menu"
                  );
                }}
              >
                ⋮
              </button>

              {openConversationMenuId === "sidebar-menu" && (
                <div className="whatsapp-header-dropdown">
                  <button
                    type="button"
                    className="whatsapp-select-chats"
                    onClick={() => {
                      setSelectedConversationIds([]);
                      setIsSelectingConversations(true);
                      setOpenConversationMenuId(null);
                    }}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8 6h12M8 12h12M8 18h12" />
                      <path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2" />
                    </svg>
                    <span>Select chats</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="whatsapp-selection-header">
          <button
            type="button"
            className="whatsapp-selection-back"
            onClick={handleCancelConversationSelection}
            title="Back"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="whatsapp-selection-title">
            <strong>{selectedConversationIds.length}</strong>
          </div>

          <div className="whatsapp-selection-actions">
            <button
              type="button"
              onClick={handleSelectAllConversations}
              title="Select all chats"
              aria-label="Select all chats"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="4" width="16" height="16" rx="3" />
                <path d="M8 12l3 3 5-6" />
              </svg>
            </button>

            <button
              type="button"
              disabled={
                selectedConversationIds.length === 0 ||
                bulkConversationLoading
              }
              onClick={() => setShowBulkConversationDelete(true)}
              title="Delete selected chats"
              aria-label="Delete selected chats"
            >
              {bulkConversationLoading ? (
                <span className="whatsapp-delete-loading">...</span>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M5 7l1 13h12l1-13" />
                  <path d="M9 7V4h6v3" />
                </svg>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="chat-search">
        <div className="chat-search-box">
          <span className="chat-search-icon">⌕</span>

          <input
            type="text"
            placeholder={STRINGS.SEARCH_OR_START_CHAT}
            value={chatSearch}
            onChange={(e) => setChatSearch(e.target.value)}
            aria-label={STRINGS.SEARCH_CHATS_EMPLOYEES}
          />

          {chatSearch && (
            <button
              type="button"
              className="chat-search-clear"
              onClick={() => setChatSearch("")}
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* New Chat Search Results */}
      {searchText &&
        filteredUsers.map((user) => (
          <div
            key={`new-chat-${user.id}`}
            className="chat-user"
            onClick={() => {
              if (!isSelectingConversations) startChat(user);
            }}
          >
            {renderAvatar(user)}

            <div className="chat-user-info">
              <h4>{user.name}</h4>
              <p>{user.designation || STRINGS.EMPLOYEE}</p>
            </div>
          </div>
        ))}

      {/* Existing Conversations */}
      <div className="whatsapp-chat-list">
        {filteredConversations.map((conversation) => {
          const isGroup = isGroupConversation(conversation);
          const person = getOtherParticipant(conversation);
          const displayName = getConversationDisplayName(conversation);

          const avatarImage = isGroup
            ? conversation.group_image
            : person?.profile_image;

          const isSelected = selectedConversationIds.some(
            (id) => String(id) === String(conversation.id)
          );

          return (
            <div
              key={conversation.id}
              className={`chat-user whatsapp-chat-row ${
                String(currentConversationId) === String(conversation.id)
                  ? "selected"
                  : ""
              } ${isSelected ? "whatsapp-chat-selected" : ""} ${
                isSelectingConversations ? "selection-active" : ""
              }`}
              onClick={() => {
                if (isSelectingConversations) {
                  handleToggleConversationSelection(conversation.id);
                  return;
                }

                openConversation(conversation);
              }}
            >
              <button
                type="button"
                className={`whatsapp-chat-checkbox ${
                  isSelected ? "checked" : ""
                }`}
                title={isSelected ? "Deselect chat" : "Select chat"}
                aria-label={
                  isSelected
                    ? `Deselect ${displayName}`
                    : `Select ${displayName}`
                }
                onClick={(e) => {
                  e.stopPropagation();

                  if (!isSelectingConversations) {
                    setSelectedConversationIds([conversation.id]);
                    setIsSelectingConversations(true);
                    setOpenConversationMenuId(null);
                  } else {
                    handleToggleConversationSelection(conversation.id);
                  }
                }}
              >
                {isSelected && (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12l4 4L19 6" />
                  </svg>
                )}
              </button>

              <div className="chat-avatar">
                {avatarImage ? (
                  <img src={avatarImage} alt={displayName} />
                ) : (
                  displayName?.charAt(0).toUpperCase() || "?"
                )}
              </div>

              <div className="chat-user-info">
                <h4>{displayName}</h4>
                <p>
                  {conversation.last_message?.message ||
                    (isGroup
                      ? getConversationSubtitle(conversation)
                      : STRINGS.START_CONVERSATION)}
                </p>
              </div>

              <div className="whatsapp-chat-meta">
                {conversation.is_muted && (
                  <span title="Notifications muted">🔕</span>
                )}

                {conversation.unread_count > 0 && (
                  <span className="unread-badge">
                    {conversation.unread_count}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {filteredConversations.length === 0 && !searchText && (
          <div className="whatsapp-empty-chats">
            <span>☏</span>
            <p>No conversations yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;
