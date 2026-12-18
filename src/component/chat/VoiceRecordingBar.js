import React from "react";

const VoiceRecordingBar = ({
  isRecording,
  recordingDuration,
  formatRecordingTime,
  handleCancelRecording,
  handleStopRecording,
}) => {
  if (!isRecording) return null;

  return (
    <div className="voice-recording-bar">
      <button
        type="button"
        className="voice-recording-cancel"
        onClick={handleCancelRecording}
        title="Cancel recording"
      >
        ×
      </button>

      <div className="voice-recording-live">
        <span className="voice-recording-dot"></span>
        <strong>{formatRecordingTime(recordingDuration)}</strong>
      </div>

      <div className="voice-recording-wave">
        {Array.from({ length: 28 }).map((_, index) => (
          <span
            key={index}
            style={{
              height: `${8 + ((index * 17 + recordingDuration * 3) % 23)}px`,
              animationDelay: `${index * 0.035}s`,
            }}
          />
        ))}
      </div>

      <button
        type="button"
        className="voice-recording-stop"
        onClick={handleStopRecording}
        title="Stop recording"
      >
        <span></span>
      </button>
    </div>
  );
};

export default VoiceRecordingBar;