
import { useEffect, useMemo, useState } from "react";

const useMessageSearch = ({
  safeMessages,
  pendingDeleteMessage,
  currentConversationId,
  messageRefs,
}) => {
  const [messageSearch, setMessageSearch] = useState("");
  const [isMessageSearchOpen, setIsMessageSearchOpen] = useState(false);

  const normalizedMessageSearch = messageSearch.trim().toLowerCase();

  // Filter messages in current conversation
  const filteredMessages = useMemo(() => {
    return safeMessages.filter((msg) => {
      if (pendingDeleteMessage?.message.id === msg.id) {
        return false;
      }

      if (!normalizedMessageSearch) {
        return true;
      }

      if (msg.is_deleted_for_everyone) {
        return false;
      }

      return (msg.message || "")
        .toLowerCase()
        .includes(normalizedMessageSearch);
    });
  }, [safeMessages, pendingDeleteMessage, normalizedMessageSearch]);

  // Highlight matching search text
  const highlightSearchText = (text, search) => {
    if (!search.trim()) return text;

    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );

    const parts = text.split(
      new RegExp(`(${escapedSearch})`, "gi"),
    );

    return parts.map((part, index) =>
      part.toLowerCase() === search.toLowerCase() ? (
        <mark key={index} className="message-search-highlight">
          {part}
        </mark>
      ) : (
        part
      ),
    );
  };

  // Scroll to first matching message
  useEffect(() => {
    if (!normalizedMessageSearch || !filteredMessages.length) return;

    const firstMatchingMessage = filteredMessages[0];

    const timer = setTimeout(() => {
      const messageElement =
        messageRefs.current[firstMatchingMessage.id];

      messageElement?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [
    normalizedMessageSearch,
    filteredMessages,
    currentConversationId,
    messageRefs,
  ]);

  // Reset search when conversation changes
  useEffect(() => {
    setMessageSearch("");
    setIsMessageSearchOpen(false);
  }, [currentConversationId]);

  return {
    messageSearch,
    setMessageSearch,
    isMessageSearchOpen,
    setIsMessageSearchOpen,
    normalizedMessageSearch,
    filteredMessages,
    highlightSearchText,
  };
};

export default useMessageSearch;
