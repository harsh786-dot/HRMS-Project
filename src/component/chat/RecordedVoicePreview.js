import React from "react";

const RecordedVoicePreview = ({
  recordedAudioFile,
  recordedAudioUrl,
  recordingDuration,
  formatRecordingTime,
  handleCancelRecording,
  handleSendVoiceMessage,
}) => {
  if (!recordedAudioFile) return null;

  return (
    <div className="voice-preview-bar">
      <button
        type="button"
        className="voice-preview-cancel"
        onClick={handleCancelRecording}
        title="Delete recording"
      >
        ×
      </button>

      <div className="voice-preview-icon">♫</div>

      <div className="voice-preview-details">
        <audio src={recordedAudioUrl} controls preload="metadata" />
        <small>{formatRecordingTime(recordingDuration)}</small>
      </div>

      <button
        type="button"
        className="voice-preview-send"
        onClick={handleSendVoiceMessage}
        disabled={!recordedAudioFile}
        title="Send voice message"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 2 11 13" />
          <path d="m22 2-7 20-4-9-9-4Z" />
        </svg>
      </button>
    </div>
  );
};

export default RecordedVoicePreview;