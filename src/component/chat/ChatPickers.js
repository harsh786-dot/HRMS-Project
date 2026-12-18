
import React from "react";

const ChatPickers = ({
  showEmojiPicker,
  showGIFPicker,
  editingMessageId,
  handleSelectEmoji,
  handleSelectGIF,
  setShowEmojiPicker,
  setShowGIFPicker,
  EmojiPickerComponent,
  GIFPickerComponent,
}) => {
  return (
    <>
      {/* Emoji Picker */}
      {showEmojiPicker && !editingMessageId && (
        <EmojiPickerComponent
          onSelect={handleSelectEmoji}
          onClose={() => setShowEmojiPicker(false)}
        />
      )}

      {/* GIF Picker */}
      {showGIFPicker && !editingMessageId && (
        <GIFPickerComponent
          onSelect={handleSelectGIF}
          onClose={() => setShowGIFPicker(false)}
        />
      )}
    </>
  );
};

export default ChatPickers;
