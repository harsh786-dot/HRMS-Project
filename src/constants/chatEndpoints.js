
export const CHAT_ENDPOINTS = {
  USERS: "chat/users/",
  CONVERSATIONS: "chat/conversations/",
  CREATE_CONVERSATION: "chat/conversations/create/",

  // Groups
  CREATE_GROUP: "chat/groups/create/",
  MANAGE_GROUP_PARTICIPANTS: (conversationId) =>
    `chat/groups/${conversationId}/participants/manage/`,
  CHANGE_GROUP_ROLE: (conversationId) =>
    `chat/groups/${conversationId}/role/`,
  LEAVE_GROUP: (conversationId) =>
    `chat/groups/${conversationId}/leave/`,
  UPDATE_GROUP: (conversationId) =>
    `chat/groups/${conversationId}/update/`,
  DELETE_GROUP: (conversationId) =>
    `chat/groups/${conversationId}/delete/`,

  // Messages
  SEND_MESSAGE: "chat/messages/send/",
  BULK_DELETE_MESSAGES: "chat/messages/bulk-delete/",
  FORWARD_MESSAGE: "chat/messages/forward/",

  GET_MESSAGES: (conversationId) =>
    `chat/conversations/${conversationId}/messages/`,
  READ_MESSAGES: (conversationId) =>
    `chat/conversations/${conversationId}/read/`,
  DELETE_MESSAGE: (messageId) =>
    `chat/messages/${messageId}/delete/`,
  EDIT_MESSAGE: (messageId) =>
    `chat/messages/${messageId}/edit/`,
  PIN_MESSAGE: (messageId) =>
    `chat/messages/${messageId}/pin/`,
  MESSAGE_REACTION: (messageId) =>
    `chat/messages/${messageId}/reaction/`,

  // Conversation management
  BULK_DELETE_CONVERSATIONS: "chat/conversations/bulk-delete/",
  CLEAR_CHAT: (conversationId) =>
    `chat/conversations/${conversationId}/clear/`,
  MUTE_CONVERSATION: (conversationId) =>
    `chat/conversations/${conversationId}/mute/`,

  // Block users
  BLOCKED_USERS: "chat/blocked-users/",
  UNBLOCK_USER: (employeeId) =>
    `chat/blocked-users/${employeeId}/`,

  // Profile
  PROFILE: "chat/profile/",
};
