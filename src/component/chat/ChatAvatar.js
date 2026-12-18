
import React from "react";

const ChatAvatar = ({ user, className = "chat-avatar" }) => {
  const imageUrl = user?.profile_image;

  return (
    <div className={className}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={user?.name || "Employee"}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        user?.name?.charAt(0).toUpperCase() || "?"
      )}
    </div>
  );
};

export default ChatAvatar;
