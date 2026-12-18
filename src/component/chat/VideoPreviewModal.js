
import React from "react";

const VideoPreviewModal = ({
  selectedVideoAttachment,
  handleCloseVideoPreview,
  getAttachmentUrl,
}) => {
  if (!selectedVideoAttachment) return null;

  const videoUrl = getAttachmentUrl(selectedVideoAttachment.file);
  const fileName =
    selectedVideoAttachment.original_filename || "Chat video";

  return (
    <div
      className="chat-video-viewer-overlay"
      onClick={handleCloseVideoPreview}
    >
      <button
        type="button"
        className="chat-video-viewer-close"
        onClick={handleCloseVideoPreview}
        title="Close"
      >
        ×
      </button>

      <div
        className="chat-video-viewer-content"
        onClick={(e) => e.stopPropagation()}
      >
        <video
          src={videoUrl}
          controls
          autoPlay
          className="chat-video-viewer-player"
        />

        <div className="chat-video-viewer-footer">
          <span>{fileName}</span>

          <a
            href={videoUrl}
            download={fileName}
            target="_blank"
            rel="noopener noreferrer"
            className="chat-video-viewer-download"
          >
            Download ↓
          </a>
        </div>
      </div>
    </div>
  );
};

export default VideoPreviewModal;
