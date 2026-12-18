import React from "react";
import Button from "../button/Button";
import { STRINGS } from "../../constants/strings";
import { COLORS } from "../../constants/colors";

const ChatBlockedNotice = ({
  isConversationBlocked,
  isBlockedBySelectedUser,
  selectedUser,
  handleToggleBlockUser,
}) => {
  if (!isConversationBlocked) return null;

  return (
    <div className="chat-blocked-notice">
      {isBlockedBySelectedUser ? (
        <p>
          {selectedUser?.name} {STRINGS.HAS_BLOCKED_YOU}
        </p>
      ) : (
        <p>
          {STRINGS.YOU_BLOCKED_USER} {selectedUser?.name}.
        </p>
      )}

      {!isBlockedBySelectedUser && (
        <Button
          text={STRINGS.UNBLOCK}
          backgroundColor={COLORS.primary}
          color={COLORS.white}
          border="none"
          borderRadius="6px"
          height="38px"
          onClick={handleToggleBlockUser}
        />
      )}
    </div>
  );
};

export default ChatBlockedNotice;