
import React from "react";
import Button from "../button/Button";
import { STRINGS } from "../../constants/strings";
import { COLORS } from "../../constants/colors";

const ChatHeaderMenu = ({
  showHeaderMenu,
  setShowHeaderMenu,
  activeConversation,
  isGroupConversation,
  handleOpenGroupInfo,
  setShowContactInfo,
  setIsMessageSearchOpen,
  setMessageSearch,
  muteLoading,
  handleToggleMute,
  setShowClearChatModal,
  isSelectedUserBlocked,
  handleToggleBlockUser,
}) => {
  if (!showHeaderMenu) return null;

  return (
    <div className="chat-header-menu">
      <button
        type="button"
        onClick={() => {
          if (isGroupConversation(activeConversation)) {
            handleOpenGroupInfo();
          } else {
            setShowContactInfo(true);
          }

          setShowHeaderMenu(false);
        }}
      >
        {isGroupConversation(activeConversation)
          ? "Group Info"
          : STRINGS.CONTACT_INFO}
      </button>

      <button
        type="button"
        onClick={() => {
          setIsMessageSearchOpen(true);
          setMessageSearch("");
          setShowHeaderMenu(false);
        }}
      >
        Search Messages
      </button>

      <button
        type="button"
        disabled={muteLoading}
        onClick={() => handleToggleMute(activeConversation)}
      >
        {muteLoading
          ? "Updating..."
          : activeConversation?.is_muted
            ? "Unmute Notifications"
            : "Mute Notifications"}
      </button>

      <button
        type="button"
        onClick={() => {
          setShowHeaderMenu(false);
          setShowClearChatModal(true);
        }}
      >
        {STRINGS.CLEAR_CHAT}
      </button>

      {!isGroupConversation(activeConversation) && (
        <Button
          text={isSelectedUserBlocked ? STRINGS.UNBLOCK : STRINGS.BLOCK}
          width="100%"
          height="40px"
          backgroundColor="transparent"
          color={isSelectedUserBlocked ? COLORS.primary : COLORS.status_red}
          border="none"
          borderRadius="6px"
          onClick={handleToggleBlockUser}
        />
      )}

      <button
        type="button"
        onClick={() => {
          alert(STRINGS.REPORT_FEATURE_PENDING);
          setShowHeaderMenu(false);
        }}
      >
        {STRINGS.REPORT}
      </button>
    </div>
  );
};

export default ChatHeaderMenu;
