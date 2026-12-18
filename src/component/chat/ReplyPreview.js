import React from "react";
import { STRINGS } from "../../constants/strings";

const ReplyPreview = ({
  replyMessage,
  currentEmployeeId,
  setReplyMessage,
}) => {
  if (!replyMessage) return null;

  return (
    <div className="reply-preview">
      <div className="reply-preview-content">
        <strong>
          {STRINGS.REPLYING_TO}{" "}
          {Number(replyMessage.sender) === Number(currentEmployeeId)
            ? STRINGS.YOU
            : replyMessage.sender_name || "Employee"}
        </strong>

        <p>{replyMessage.message}</p>
      </div>

      <button
        type="button"
        onClick={() => setReplyMessage(null)}
        title={STRINGS.CANCEL_REPLY}
      >
        ×
      </button>
    </div>
  );
};

export default ReplyPreview;