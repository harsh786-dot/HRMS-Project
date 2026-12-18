import React from "react";

const ChatAttachmentMenu = ({
  showAttachmentMenu,
  attachmentMenuRef,
  setShowAttachmentMenu,
  setShowEmojiPicker,
  setShowGIFPicker,
}) => {
  if (!showAttachmentMenu) return null;

  return (
    <div className="chat-attachment-menu" ref={attachmentMenuRef}>
      <button
        type="button"
        onClick={() => {
          setShowAttachmentMenu(false);
          setShowEmojiPicker(true);
          setShowGIFPicker(false);
        }}
      >
        <span className="attachment-menu-icon">
          <svg viewBox="0 0 24 24" width="23" height="23" fill="none">
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M8.5 14.2c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8M9 9.5h.01M15 9.5h.01"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span>Emoji</span>
      </button>

      <button
        type="button"
        onClick={() => {
          setShowAttachmentMenu(false);
          setShowGIFPicker(true);
          setShowEmojiPicker(false);
        }}
      >
        <span className="attachment-menu-icon gif-menu-icon">GIF</span>
        <span>GIF</span>
      </button>

      <label
        htmlFor="chat-attachment-input"
        className="chat-attachment-menu-item"
        onClick={() => setShowAttachmentMenu(false)}
      >
        <span className="attachment-menu-icon">
          <svg viewBox="0 0 24 24" width="23" height="23" fill="none">
            <path
              d="M6 3.8h8l4 4v12.4H6V3.8Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M14 3.8v4h4M9 12h6M9 15.5h6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span>Document</span>
      </label>
    </div>
  );
};

export default ChatAttachmentMenu;