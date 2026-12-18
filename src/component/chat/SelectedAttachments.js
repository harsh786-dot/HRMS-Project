import React from "react";

const SelectedAttachments = ({
  selectedAttachments,
  setSelectedAttachments,
}) => {
  if (!selectedAttachments.length) return null;

  return (
    <div className="chat-selected-attachments">
      {selectedAttachments.map((file, index) => (
        <div
          className="chat-selected-attachment"
          key={`${file.name}-${index}`}
        >
          <span>{file.name}</span>

          <button
            type="button"
            onClick={() =>
              setSelectedAttachments((prev) =>
                prev.filter((_, i) => i !== index),
              )
            }
            title="Remove attachment"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default SelectedAttachments;