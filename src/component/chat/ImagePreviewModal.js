
import React from "react";

const ImagePreviewModal = ({
  selectedImageIndex,
  conversationImages,
  getAttachmentUrl,
  handleCloseImagePreview,
  handlePreviousImage,
  handleNextImage,
}) => {
  if (
    selectedImageIndex === null ||
    !conversationImages[selectedImageIndex]
  ) {
    return null;
  }

  const selectedImage = conversationImages[selectedImageIndex];

  const imageUrl = getAttachmentUrl(selectedImage.file);

  const fileName = selectedImage.original_filename || "Chat image";

  return (
    <div
      className="chat-image-viewer-overlay"
      onClick={handleCloseImagePreview}
    >
      <button
        type="button"
        className="chat-image-viewer-close"
        onClick={handleCloseImagePreview}
        title="Close"
      >
        ×
      </button>

      {conversationImages.length > 1 && (
        <>
          <button
            type="button"
            className="chat-image-viewer-nav previous"
            onClick={(e) => {
              e.stopPropagation();
              handlePreviousImage();
            }}
            title="Previous image"
          >
            ‹
          </button>

          <button
            type="button"
            className="chat-image-viewer-nav next"
            onClick={(e) => {
              e.stopPropagation();
              handleNextImage();
            }}
            title="Next image"
          >
            ›
          </button>
        </>
      )}

      <div
        className="chat-image-viewer-content"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt={fileName}
          className="chat-image-viewer-image"
        />

        <div className="chat-image-viewer-footer">
          <span>
            {selectedImageIndex + 1} / {conversationImages.length}
          </span>

          <a
            href={imageUrl}
            download={fileName}
            target="_blank"
            rel="noopener noreferrer"
            className="chat-image-viewer-download"
          >
            Download ↓
          </a>
        </div>
      </div>
    </div>
  );
};

export default ImagePreviewModal;
