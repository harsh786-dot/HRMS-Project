import React from "react";
import { STRINGS } from "../../constants/strings";
import VoiceMessagePlayer from "./VoiceMessagePlayer";
import EmojiPicker from "./EmojiPicker";

const MessageBubble = ({
  msg,
  currentEmployeeId,
  selectedMessageIds,
  messageRefs,
  handleMessageContextMenu,
  handleToggleMessageSelection,
  setContextMenu,
  getAttachmentUrl,
  handleOpenImagePreview,
  handleOpenVideoPreview,
  normalizedMessageSearch,
  highlightSearchText,
  reactionPickerMessageId,
  setReactionPickerMessageId,
  handleMessageReaction,
  isGroup,
  CHAT_MESSAGE_STATUS,
}) => {
  const groupedReactions = Object.values(
    (msg.reactions || []).reduce((groups, reaction) => {
      if (!groups[reaction.emoji]) {
        groups[reaction.emoji] = {
          emoji: reaction.emoji,
          count: 0,
          employees: [],
          reactedByMe: false,
        };
      }

      groups[reaction.emoji].count += 1;
      groups[reaction.emoji].employees.push(reaction.employee_name);

      if (Number(reaction.employee) === Number(currentEmployeeId)) {
        groups[reaction.emoji].reactedByMe = true;
      }

      return groups;
    }, {}),
  );

  const isOwnMessage = Number(msg.sender) === Number(currentEmployeeId);

  const openReactionPicker = (e) => {
    e.stopPropagation();
    setReactionPickerMessageId(
      reactionPickerMessageId === msg.id ? null : msg.id,
    );
  };

  return (
    <div
      className={`message-row ${
        isOwnMessage ? "own-message" : "received-message"
      } ${selectedMessageIds.includes(msg.id) ? "message-selected" : ""}`}
      key={msg.id}
      ref={(element) => {
        messageRefs.current[msg.id] = element;
      }}
      onContextMenu={(e) => handleMessageContextMenu(e, msg)}
      onClick={() => {
        if (selectedMessageIds.length > 0) {
          handleToggleMessageSelection(msg.id);
        }
      }}
    >
      <div className="message-bubble">
        {msg.is_pinned && (
          <div className="pinned-label">
            <span>📌</span>
            <small>{STRINGS.PINNED}</small>
          </div>
        )}

        {/* WhatsApp-style message hover actions */}
        {!msg.is_deleted_for_everyone && (
          <div
            className="message-hover-actions"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="message-reaction-trigger"
              title="React to message"
              onClick={openReactionPicker}
            >
              ☺
            </button>

            <button
              type="button"
              className="message-menu-trigger"
              title={STRINGS.MESSAGE_OPTIONS}
              onClick={(e) => {
                e.stopPropagation();
                const rect = e.currentTarget.getBoundingClientRect();

                setContextMenu({
                  visible: true,
                  x: rect.right,
                  y: rect.bottom,
                  message: msg,
                });
              }}
            >
              ⋮
            </button>
          </div>
        )}

        {!isOwnMessage && <small>{msg.sender_name}</small>}

        {msg.forwarded_from && (
          <div className="forwarded-label">
            <span>➦</span>
            <em>{STRINGS.FORWARDED}</em>
          </div>
        )}

        {msg.reply_to_data && (
          <div className="message-reply-reference">
            <strong>
              {Number(msg.reply_to_data.sender) === Number(currentEmployeeId)
                ? STRINGS.YOU
                : msg.reply_to_data.sender_name || "Employee"}
            </strong>
            <p>{msg.reply_to_data.message}</p>
          </div>
        )}

        {!msg.is_deleted_for_everyone && msg.attachments?.length > 0 && (
          <div className="message-attachments">
            {msg.attachments.map((attachment) => (
              <div className="message-attachment-item" key={attachment.id}>
                {attachment.file_type === "IMAGE" && (
                  <img
                    src={getAttachmentUrl(attachment.file)}
                    alt={attachment.original_filename || "Chat image"}
                    className="message-attachment-image"
                    onClick={() => handleOpenImagePreview(attachment)}
                    loading="lazy"
                  />
                )}

                {attachment.file_type === "VIDEO" && (
                  <div className="message-video-wrapper">
                    <video
                      src={getAttachmentUrl(attachment.file)}
                      controls
                      preload="metadata"
                      className="message-attachment-video"
                    />
                    <button
                      type="button"
                      className="message-video-expand"
                      title="Open full screen"
                      onClick={() => handleOpenVideoPreview(attachment)}
                    >
                      ⛶
                    </button>
                  </div>
                )}

                {attachment.file_type === "AUDIO" && (
                  <VoiceMessagePlayer
                    src={getAttachmentUrl(attachment.file)}
                    fileName={attachment.original_filename}
                  />
                )}

                {attachment.file_type === "DOCUMENT" && (
                  <a
                    href={getAttachmentUrl(attachment.file)}
                    download={attachment.original_filename}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="message-attachment-document"
                  >
                    <span>📄</span>
                    <span className="message-document-info">
                      <strong>{attachment.original_filename}</strong>
                      <small>Download / Open document</small>
                    </span>
                    <span className="message-document-download">⬇</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        <p>
          {msg.is_deleted_for_everyone
            ? isOwnMessage
              ? STRINGS.YOU_DELETED_MESSAGE
              : STRINGS.MESSAGE_DELETED_FOR_EVERYONE
            : normalizedMessageSearch
              ? highlightSearchText(msg.message || "", normalizedMessageSearch)
              : msg.message}
        </p>

        {/* Full Emoji Picker */}
        {reactionPickerMessageId === msg.id && (
          <div
            className="message-reaction-picker"
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
          >
            <EmojiPicker
              onSelect={(emoji) => {
                handleMessageReaction(msg, emoji);
                setReactionPickerMessageId(null);
              }}
            />
          </div>
        )}

        {/* Message reactions */}
        {groupedReactions.length > 0 && (
          <div className="message-reactions">
            {groupedReactions.map((reaction) => (
              <button
                type="button"
                key={reaction.emoji}
                className={reaction.reactedByMe ? "my-reaction" : ""}
                title={reaction.employees.join(", ")}
                onClick={(e) => {
                  e.stopPropagation();
                  handleMessageReaction(msg, reaction.emoji);
                }}
              >
                {reaction.emoji}
                {reaction.count > 1 && <span>{reaction.count}</span>}
              </button>
            ))}
          </div>
        )}

        {msg.is_edited && !msg.is_deleted_for_everyone && (
          <small className="edited-label">{STRINGS.EDIT}</small>
        )}

        <div className="message-meta">
          <span>
            {new Date(msg.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>

          {isOwnMessage && !msg.is_deleted_for_everyone && (
            <span
              className={`message-status ${
                isGroup
                  ? msg.all_read
                    ? "read"
                    : msg.status === CHAT_MESSAGE_STATUS.DELIVERED
                      ? "delivered"
                      : "sent"
                  : msg.status?.toLowerCase() ||
                    CHAT_MESSAGE_STATUS.SENT.toLowerCase()
              }`}
              title={
                isGroup
                  ? `Seen by ${msg.read_count || 0} of ${
                      msg.recipient_count || 0
                    } members${
                      msg.read_receipts?.length
                        ? ": " +
                          msg.read_receipts
                            .map((receipt) => receipt.employee_name)
                            .join(", ")
                        : ""
                    }`
                  : msg.status || CHAT_MESSAGE_STATUS.SENT
              }
            >
              {isGroup
                ? msg.all_read
                  ? "\u2713\u2713"
                  : msg.status === CHAT_MESSAGE_STATUS.DELIVERED ||
                      Number(msg.read_count) > 0
                    ? "\u2713\u2713"
                    : "\u2713"
                : msg.status === CHAT_MESSAGE_STATUS.READ ||
                    msg.status === CHAT_MESSAGE_STATUS.DELIVERED
                  ? "\u2713\u2713"
                  : "\u2713"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
