import React from "react";

import MessageSearchBar from "./MessageSearchBar";
import PinnedMessageBanner from "./PinnedMessageBanner";
import CallActivity from "./CallActivity";
import MessageBubble from "./MessageBubble";
import DeleteUndoBar from "./DeleteUndoBar";
import ReplyPreview from "./ReplyPreview";
import ChatBlockedNotice from "./ChatBlockedNotice";
import SelectedAttachments from "./SelectedAttachments";
import ChatAttachmentMenu from "./ChatAttachmentMenu";
import ChatPickers from "./ChatPickers";
import VoiceRecordingBar from "./VoiceRecordingBar";
import RecordedVoicePreview from "./RecordedVoicePreview";

const ChatArea = ({
  currentConversationId,
  activeConversation,
  isGroupConversation,
  handleOpenGroupInfo,
  setShowContactInfo,
  renderAvatar,
  selectedUser,
  getConversationDisplayName,
  getConversationSubtitle,
  handleStartCall,
  callSocketStatus,
  isConversationBlocked,
  activeCall,
  incomingCall,
  callError,
  isMessageSearchOpen,
  messageSearch,
  setMessageSearch,
  setIsMessageSearchOpen,
  filteredMessages,
  selectedMessageIds,
  STRINGS,
  setShowBulkDeleteOptions,
  setReactionPickerMessageId,
  handleCancelSelection,
  pinnedMessages,
  handlePinnedMessageClick,
  loading,
  safeMessages,
  chatTimeline,
  currentEmployeeId,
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
  CHAT_REACTION_EMOJIS,
  handleMessageReaction,
  CHAT_MESSAGE_STATUS,
  pendingDeleteMessage,
  handleUndoDelete,
  replyMessage,
  setReplyMessage,
  isBlockedBySelectedUser,
  handleToggleBlockUser,
  selectedAttachments,
  setSelectedAttachments,
  showAttachmentMenu,
  attachmentMenuRef,
  setShowAttachmentMenu,
  setShowEmojiPicker,
  setShowGIFPicker,
  showEmojiPicker,
  showGIFPicker,
  editingMessageId,
  handleSelectEmoji,
  handleSelectGIF,
  EmojiPickerComponent,
  GIFPickerComponent,
  isRecording,
  recordingDuration,
  formatRecordingTime,
  handleCancelRecording,
  handleStopRecording,
  recordedAudioFile,
  recordedAudioUrl,
  handleSendVoiceMessage,
  handleSendMessage,
  attachmentMenuTriggerRef,
  messageInputRef,
  setMessageText,
  messageText,
  handleStartRecording,
  handleCancelEdit,
}) => {
  return (
    <div className="messages-chat-area">
      {currentConversationId && activeConversation ? (
        <>
          <div className="chat-header">
            <div
              className="chat-header-profile"
              onClick={() => {
                if (isGroupConversation(activeConversation)) {
                  handleOpenGroupInfo();
                } else {
                  setShowContactInfo(true);
                }
              }}
              role="button"
              tabIndex={0}
              title={
                isGroupConversation(activeConversation)
                  ? "Group Info"
                  : "View Contact Info"
              }
            >
              {isGroupConversation(activeConversation) ? (
                <div className="chat-avatar">
                  {activeConversation.group_image ? (
                    <img
                      src={activeConversation.group_image}
                      alt={activeConversation.group_name || "Group"}
                    />
                  ) : (
                    activeConversation.group_name?.charAt(0).toUpperCase() ||
                    "G"
                  )}
                </div>
              ) : (
                renderAvatar(selectedUser)
              )}

              <div className="chat-header-info">
                <h3>{getConversationDisplayName(activeConversation)}</h3>
                <p>{getConversationSubtitle(activeConversation)}</p>
              </div>
            </div>

            <div className="chat-call-actions">
              <button
                type="button"
                title="Audio Call"
                onClick={() => handleStartCall("audio")}
                disabled={
                  callSocketStatus !== "connected" ||
                  isConversationBlocked ||
                  !!activeCall ||
                  !!incomingCall
                }
              >
                <i className="fas fa-phone"></i>
              </button>

              <button
                type="button"
                title="Video Call"
                onClick={() => handleStartCall("video")}
                disabled={
                  callSocketStatus !== "connected" ||
                  isConversationBlocked ||
                  !!activeCall ||
                  !!incomingCall
                }
              >
                <i className="fas fa-video"></i>
              </button>
            </div>

            <button
              type="button"
              className="chat-header-menu-button"
              onClick={(e) => {
                e.stopPropagation();
                // Header menu state is handled by ChatHeaderMenu.
              }}
              title={STRINGS.MORE_OPTIONS}
            >
              ⋮
            </button>
          </div>

          {activeCall && (
            <div className="chat-call-status">
              {activeCall.status === "RINGING" ? "Calling..." : "Call accepted"}
            </div>
          )}

          {callError && <div className="chat-call-error">{callError}</div>}

          <MessageSearchBar
            isOpen={isMessageSearchOpen}
            search={messageSearch}
            onSearchChange={setMessageSearch}
            resultCount={filteredMessages.length}
            onClose={() => {
              setMessageSearch("");
              setIsMessageSearchOpen(false);
            }}
          />

          {selectedMessageIds.length > 0 && (
            <div className="bulk-selection-toolbar">
              <div>
                <strong>{selectedMessageIds.length}</strong>{" "}
                {STRINGS.MESSAGES_SELECTED}
              </div>

              <div className="bulk-selection-actions">
                <button
                  type="button"
                  onClick={() => setShowBulkDeleteOptions(true)}
                >
                  {STRINGS.DELETE}
                </button>

                <button type="button" onClick={handleCancelSelection}>
                  {STRINGS.CANCEL}
                </button>
              </div>
            </div>
          )}

          <PinnedMessageBanner
            pinnedMessages={pinnedMessages}
            handlePinnedMessageClick={handlePinnedMessageClick}
          />

          <div className="chat-messages">
            {chatTimeline.map((item) => {
              if (item.timelineType === "call") {
                return <CallActivity item={item} key={`call-${item.id}`} />;
              }

              if (item.timelineType === "activity") {
                return (
                  <div
                    className="chat-activity-row"
                    key={`activity-${item.id}`}
                  >
                    <div className="chat-activity-bubble">
                      {item.description}
                    </div>
                  </div>
                );
              }

              return (
                <MessageBubble
                  key={item.id}
                  msg={item}
                  currentEmployeeId={currentEmployeeId}
                  selectedMessageIds={selectedMessageIds}
                  messageRefs={messageRefs}
                  handleMessageContextMenu={handleMessageContextMenu}
                  handleToggleMessageSelection={handleToggleMessageSelection}
                  setContextMenu={setContextMenu}
                  getAttachmentUrl={getAttachmentUrl}
                  handleOpenImagePreview={handleOpenImagePreview}
                  handleOpenVideoPreview={handleOpenVideoPreview}
                  normalizedMessageSearch={normalizedMessageSearch}
                  highlightSearchText={highlightSearchText}
                  reactionPickerMessageId={reactionPickerMessageId}
                  setReactionPickerMessageId={setReactionPickerMessageId}
                  handleMessageReaction={handleMessageReaction}
                  isGroup={isGroupConversation(activeConversation)}
                  CHAT_MESSAGE_STATUS={CHAT_MESSAGE_STATUS}
                />
              );
            })}

            {normalizedMessageSearch && filteredMessages.length === 0 && (
              <div className="message-search-empty">
                <span>⌕</span>
                <p>No matching messages found</p>
                <small>Try searching with another keyword.</small>
              </div>
            )}

            <DeleteUndoBar
              pendingDeleteMessage={pendingDeleteMessage}
              currentConversationId={currentConversationId}
              handleUndoDelete={handleUndoDelete}
            />
          </div>

          <ReplyPreview
            replyMessage={replyMessage}
            currentEmployeeId={currentEmployeeId}
            setReplyMessage={setReplyMessage}
          />

          {isConversationBlocked ? (
            <ChatBlockedNotice
              isConversationBlocked={isConversationBlocked}
              isBlockedBySelectedUser={isBlockedBySelectedUser}
              selectedUser={selectedUser}
              handleToggleBlockUser={handleToggleBlockUser}
            />
          ) : (
            <>
              <SelectedAttachments
                selectedAttachments={selectedAttachments}
                setSelectedAttachments={setSelectedAttachments}
              />

              <div className="chat-composer-wrapper">
                <ChatAttachmentMenu
                  showAttachmentMenu={showAttachmentMenu}
                  attachmentMenuRef={attachmentMenuRef}
                  setShowAttachmentMenu={setShowAttachmentMenu}
                  setShowEmojiPicker={setShowEmojiPicker}
                  setShowGIFPicker={setShowGIFPicker}
                />

                <ChatPickers
                  showEmojiPicker={showEmojiPicker}
                  showGIFPicker={showGIFPicker}
                  editingMessageId={editingMessageId}
                  handleSelectEmoji={handleSelectEmoji}
                  handleSelectGIF={handleSelectGIF}
                  setShowEmojiPicker={setShowEmojiPicker}
                  setShowGIFPicker={setShowGIFPicker}
                  EmojiPickerComponent={EmojiPickerComponent}
                  GIFPickerComponent={GIFPickerComponent}
                />

                <VoiceRecordingBar
                  isRecording={isRecording}
                  recordingDuration={recordingDuration}
                  formatRecordingTime={formatRecordingTime}
                  handleCancelRecording={handleCancelRecording}
                  handleStopRecording={handleStopRecording}
                />

                <RecordedVoicePreview
                  recordedAudioFile={recordedAudioFile}
                  recordedAudioUrl={recordedAudioUrl}
                  recordingDuration={recordingDuration}
                  formatRecordingTime={formatRecordingTime}
                  handleCancelRecording={handleCancelRecording}
                  handleSendVoiceMessage={handleSendVoiceMessage}
                />

                <form className="chat-input-area" onSubmit={handleSendMessage}>
                  {!editingMessageId && (
                    <>
                      <button
                        ref={attachmentMenuTriggerRef}
                        type="button"
                        className="chat-plus-button"
                        title="Attachments"
                        onClick={() => {
                          setShowAttachmentMenu((prev) => !prev);
                          setShowEmojiPicker(false);
                          setShowGIFPicker(false);
                        }}
                        disabled={isConversationBlocked}
                      >
                        +
                      </button>

                      <input
                        type="file"
                        id="chat-attachment-input"
                        multiple
                        accept="image/*,video/*,.gif,.pdf,.doc,.docx,.xls,.xlsx,.txt,.ppt,.pptx"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setSelectedAttachments((prev) => [...prev, ...files]);
                          e.target.value = "";
                        }}
                      />
                    </>
                  )}

                  <textarea
                    ref={messageInputRef}
                    className="chat-message-input"
                    placeholder={
                      isConversationBlocked
                        ? "You cannot send messages"
                        : "Type a message..."
                    }
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    rows={1}
                    disabled={isConversationBlocked}
                  />

                  {!editingMessageId && !recordedAudioFile && !isRecording && (
                    <button
                      type={
                        messageText.trim() || selectedAttachments.length > 0
                          ? "submit"
                          : "button"
                      }
                      className="chat-send-mic-button"
                      disabled={isConversationBlocked}
                      onClick={() => {
                        if (
                          !messageText.trim() &&
                          selectedAttachments.length === 0
                        ) {
                          handleStartRecording();
                        }
                      }}
                      title={
                        messageText.trim() || selectedAttachments.length > 0
                          ? "Send message"
                          : "Record voice message"
                      }
                    >
                      {messageText.trim() || selectedAttachments.length > 0 ? (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M22 2 11 13" />
                          <path d="m22 2-7 20-4-9-9-4Z" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <rect x="9" y="2" width="6" height="13" rx="3" />
                          <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                          <path d="M12 19v3M8 22h8" />
                        </svg>
                      )}
                    </button>
                  )}

                  {editingMessageId && (
                    <>
                      <button type="submit" disabled={!messageText.trim()}>
                        {STRINGS.SAVE_EDIT}
                      </button>

                      <button type="button" onClick={handleCancelEdit}>
                        {STRINGS.CANCEL}
                      </button>
                    </>
                  )}
                </form>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="empty-chat">
          <h2>{STRINGS.WELCOME_MESSAGES}</h2>
          <p>{STRINGS.SELECT_EMPLOYEE}</p>
        </div>
      )}
    </div>
  );
};

export default ChatArea;
