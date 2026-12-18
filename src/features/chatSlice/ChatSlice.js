import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";
import { STRINGS } from "../../constants/strings";
import { CHAT_ENDPOINTS } from "../../constants/chatEndpoints";
import { CHAT_DELETE_TYPES } from "../../constants/chatConstants";

// Common API error handling
const createChatThunk = (type, request) =>
  createAsyncThunk(type, async (payload, { rejectWithValue }) => {
    try {
      return await request(payload);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message || STRINGS.SOMETHING_WENT_WRONG,
      );
    }
  });

// Prevent duplicate initial API requests
const createInitialLoadThunk = (type, request, requestKey) =>
  createAsyncThunk(
    type,
    async (payload, { rejectWithValue }) => {
      try {
        return await request();
      } catch (error) {
        return rejectWithValue(
          error.response?.data || error.message || STRINGS.SOMETHING_WENT_WRONG,
        );
      }
    },
    {
      condition: (payload, { getState }) => {
        // Normal refresh requests should always be allowed
        if (!payload?.initialLoad) {
          return true;
        }

        const requestStatus = getState().chat?.initialRequests?.[requestKey];

        // Skip if already pending or successfully loaded
        return !requestStatus?.pending && !requestStatus?.loaded;
      },
    },
  );

// Helper: build multipart data for optional image uploads
const createImageFormData = (fields, imageField, imageFile) => {
  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  if (imageFile) {
    formData.append(imageField, imageFile);
  }

  return formData;
};

// 1. Fetch employees
export const fetchChatUsers = createInitialLoadThunk(
  "chat/fetchChatUsers",
  async () => {
    const response = await api.get(CHAT_ENDPOINTS.USERS);
    return response.data.users || [];
  },
  "users",
);

// 2. Fetch conversations
export const fetchConversations = createInitialLoadThunk(
  "chat/fetchConversations",
  async () => {
    const response = await api.get(CHAT_ENDPOINTS.CONVERSATIONS);
    return response.data.conversations || [];
  },
  "conversations",
);

// 3. Create direct conversation
export const createConversation = createChatThunk(
  "chat/createConversation",
  async (receiverId) => {
    const response = await api.post(CHAT_ENDPOINTS.CREATE_CONVERSATION, {
      receiver_id: receiverId,
    });

    return response.data;
  },
);

// 4. Create group
export const createGroup = createChatThunk(
  "chat/createGroup",
  async ({ groupName, participantIds, groupImage }) => {
    const fields = {
      group_name: groupName,
      participant_ids: participantIds.join(","),
    };

    const payload = groupImage
      ? createImageFormData(fields, "group_image", groupImage)
      : fields;

    const response = await api.post(CHAT_ENDPOINTS.CREATE_GROUP, payload);
    return response.data.data;
  },
);

// 5. Manage group participants
export const manageGroupParticipants = createChatThunk(
  "chat/manageGroupParticipants",
  async ({ conversationId, action, participantIds }) => {
    const response = await api.post(
      CHAT_ENDPOINTS.MANAGE_GROUP_PARTICIPANTS(conversationId),
      {
        action,
        participant_ids: participantIds,
      },
    );

    return { conversationId, data: response.data };
  },
);

// 6. Change group member role
export const changeGroupRole = createChatThunk(
  "chat/changeGroupRole",
  async ({ conversationId, employeeId, role }) => {
    const response = await api.patch(
      CHAT_ENDPOINTS.CHANGE_GROUP_ROLE(conversationId),
      {
        employee_id: employeeId,
        role,
      },
    );

    return { conversationId, data: response.data };
  },
);

// 7. Leave group
export const leaveGroup = createChatThunk(
  "chat/leaveGroup",
  async (conversationId) => {
    const response = await api.post(CHAT_ENDPOINTS.LEAVE_GROUP(conversationId));

    return { conversationId, data: response.data };
  },
);

// 8. Update group details
export const updateGroupDetails = createChatThunk(
  "chat/updateGroupDetails",
  async ({ conversationId, groupName, groupImage }) => {
    const fields = {
      group_name: groupName,
    };

    const payload = groupImage
      ? createImageFormData(fields, "group_image", groupImage)
      : fields;

    const response = await api.patch(
      CHAT_ENDPOINTS.UPDATE_GROUP(conversationId),
      payload,
    );

    return response.data.data;
  },
);

// 9. Delete group
export const deleteGroup = createChatThunk(
  "chat/deleteGroup",
  async (conversationId) => {
    const response = await api.delete(
      CHAT_ENDPOINTS.DELETE_GROUP(conversationId),
    );

    return { conversationId, data: response.data };
  },
);

// 10. Send message with optional attachments
export const sendChatMessage = createChatThunk(
  "chat/sendChatMessage",
  async (messageData) => {
    const formData = new FormData();

    formData.append("conversation_id", messageData.conversation_id);

    if (messageData.message) {
      formData.append("message", messageData.message);
    }

    if (messageData.reply_to) {
      formData.append("reply_to", messageData.reply_to);
    }

    if (messageData.attachments?.length) {
      messageData.attachments.forEach((file) => {
        formData.append("attachments", file);
      });
    }

    const response = await api.post(CHAT_ENDPOINTS.SEND_MESSAGE, formData);

    return response.data.data || response.data.message_data || response.data;
  },
);

// 11. Fetch messages and group activities
export const fetchChatMessages = createAsyncThunk(
  "chat/fetchChatMessages",
  async (conversationId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        CHAT_ENDPOINTS.GET_MESSAGES(conversationId),
      );

      const data = response.data;

      return {
        conversationId,
        messages: data.messages || [],
        activities: data.activities || [],
        calls: data.calls || [],
        isBlocked: data.is_blocked || false,
        blockedByMe: data.blocked_by_me || false,
        blockedByOther: data.blocked_by_other || false,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message || STRINGS.SOMETHING_WENT_WRONG,
      );
    }
  },
  {
    // Same conversation ki request already pending ho to duplicate request skip
    condition: (conversationId, { getState }) => {
      const chatState = getState().chat;
      const requestKey = String(conversationId);

      return !chatState?.messageRequests?.[requestKey];
    },
  },
);

// 12. Mark messages as read
export const markMessagesRead = createChatThunk(
  "chat/markMessagesRead",
  async (conversationId) => {
    const response = await api.post(
      CHAT_ENDPOINTS.READ_MESSAGES(conversationId),
    );

    return { conversationId, data: response.data };
  },
);

// 13. Delete one message
export const deleteChatMessage = createChatThunk(
  "chat/deleteChatMessage",
  async ({ messageId, deleteType }) => {
    const response = await api.delete(
      CHAT_ENDPOINTS.DELETE_MESSAGE(messageId),
      {
        data: { delete_type: deleteType },
      },
    );

    return {
      messageId,
      deleteType,
      data: response.data,
    };
  },
);

// 14. Bulk delete messages
export const bulkDeleteChatMessages = createChatThunk(
  "chat/bulkDeleteChatMessages",
  async ({ messageIds, deleteType }) => {
    const response = await api.post(CHAT_ENDPOINTS.BULK_DELETE_MESSAGES, {
      message_ids: messageIds,
      delete_type: deleteType,
    });

    return {
      messageIds,
      deleteType,
      data: response.data,
    };
  },
);

// 15. Bulk delete conversations (for current user)
export const bulkDeleteChatConversations = createChatThunk(
  "chat/bulkDeleteChatConversations",
  async (conversationIds) => {
    const response = await api.post(CHAT_ENDPOINTS.BULK_DELETE_CONVERSATIONS, {
      conversation_ids: conversationIds,
    });

    return response.data;
  },
);

// 16. Clear chat
export const clearChatMessages = createChatThunk(
  "chat/clearChatMessages",
  async (conversationId) => {
    const response = await api.post(CHAT_ENDPOINTS.CLEAR_CHAT(conversationId));

    return { conversationId, data: response.data };
  },
);

// 17. Edit message
export const editChatMessage = createChatThunk(
  "chat/editChatMessage",
  async ({ messageId, message }) => {
    const response = await api.patch(CHAT_ENDPOINTS.EDIT_MESSAGE(messageId), {
      message,
    });

    return response.data.data;
  },
);

// 18. Forward message
export const forwardChatMessage = createChatThunk(
  "chat/forwardChatMessage",
  async ({ messageId, conversationId }) => {
    const response = await api.post(CHAT_ENDPOINTS.FORWARD_MESSAGE, {
      message_id: messageId,
      conversation_id: conversationId,
    });

    return response.data.data;
  },
);

// 19. Pin / Unpin message
export const pinChatMessage = createChatThunk(
  "chat/pinChatMessage",
  async ({ messageId, isPinned }) => {
    const response = await api.patch(CHAT_ENDPOINTS.PIN_MESSAGE(messageId), {
      is_pinned: isPinned,
    });

    return response.data.data;
  },
);

// 20. Add / Remove reaction
export const reactToChatMessage = createChatThunk(
  "chat/reactToChatMessage",
  async ({ messageId, emoji }) => {
    const endpoint = CHAT_ENDPOINTS.MESSAGE_REACTION(messageId);

    const response =
      emoji === null
        ? await api.delete(endpoint)
        : await api.post(endpoint, { emoji });

    return {
      messageId,
      emoji,
      data: response.data,
    };
  },
);

// 21. Block user
export const blockChatUser = createChatThunk(
  "chat/blockChatUser",
  async (employeeId) => {
    const response = await api.post(CHAT_ENDPOINTS.BLOCKED_USERS, {
      employee_id: employeeId,
    });

    return response.data;
  },
);

// 22. Unblock user
export const unblockChatUser = createChatThunk(
  "chat/unblockChatUser",
  async (employeeId) => {
    const response = await api.delete(CHAT_ENDPOINTS.UNBLOCK_USER(employeeId));

    return { employeeId, data: response.data };
  },
);

// 23. Fetch blocked users
export const fetchBlockedUsers = createInitialLoadThunk(
  "chat/fetchBlockedUsers",
  async () => {
    const response = await api.get(CHAT_ENDPOINTS.BLOCKED_USERS);
    return response.data.blocked_users || [];
  },
  "blockedUsers",
);

// 24. Fetch my profile
export const fetchMyProfile = createInitialLoadThunk(
  "chat/fetchMyProfile",
  async () => {
    const response = await api.get(CHAT_ENDPOINTS.PROFILE);
    return response.data.profile;
  },
  "profile",
);

// 25. Update my profile (supports profile image upload)
export const updateMyProfile = createChatThunk(
  "chat/updateMyProfile",
  async (profileData) => {
    const response = await api.patch(CHAT_ENDPOINTS.PROFILE, profileData);

    return response.data.profile;
  },
);

// 26. Mute / Unmute conversation
export const toggleMuteConversation = createChatThunk(
  "chat/toggleMuteConversation",
  async ({ conversationId, isMuted }) => {
    const response = await api.post(
      CHAT_ENDPOINTS.MUTE_CONVERSATION(conversationId),
      { is_muted: isMuted },
    );

    return response.data;
  },
);

// Initial state
const initialState = {
  users: [],
  conversations: [],
  messages: [],
  activities: [],
  calls: [],
  blockedUsers: [],

  messageRequests: {},
  initialRequests: {
    users: {
      pending: false,
      loaded: false,
    },
    conversations: {
      pending: false,
      loaded: false,
    },
    blockedUsers: {
      pending: false,
      loaded: false,
    },
    profile: {
      pending: false,
      loaded: false,
    },
  },

  isBlocked: false,
  blockedByMe: false,
  blockedByOther: false,

  currentConversationId: null,

  loading: false,
  error: null,

  profile: null,
  profileLoading: false,
  profileUpdating: false,
  profileError: null,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,

  reducers: {
    setCurrentConversation: (state, action) => {
      state.currentConversationId = action.payload;
      state.messages = [];
      state.activities = [];
      state.calls = [];
      state.isBlocked = false;
      state.blockedByMe = false;
      state.blockedByOther = false;
      state.error = null;
    },

    clearChatError: (state) => {
      state.error = null;
    },

    clearProfileError: (state) => {
      state.profileError = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Fetch users
      .addCase(fetchChatUsers.pending, (state) => {
        state.initialRequests.users.pending = true;
      })

      .addCase(fetchChatUsers.fulfilled, (state, action) => {
        state.users = action.payload;
        state.initialRequests.users.pending = false;
        state.initialRequests.users.loaded = true;
      })

      .addCase(fetchChatUsers.rejected, (state, action) => {
        state.initialRequests.users.pending = false;
      })

      // Fetch conversations
      .addCase(fetchConversations.pending, (state) => {
        state.initialRequests.conversations.pending = true;
      })

      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.conversations = Array.isArray(action.payload)
          ? action.payload
          : [];

        state.initialRequests.conversations.pending = false;
        state.initialRequests.conversations.loaded = true;
      })

      .addCase(fetchConversations.rejected, (state) => {
        state.initialRequests.conversations.pending = false;
      })

      // Create direct conversation
      .addCase(createConversation.fulfilled, (state, action) => {
        const conversation = action.payload.conversation || action.payload.data;

        if (conversation?.id) {
          state.currentConversationId = conversation.id;

          const exists = state.conversations.some(
            (item) => Number(item.id) === Number(conversation.id),
          );

          if (!exists) {
            state.conversations.unshift(conversation);
          }
        }
      })

      // Create group
      .addCase(createGroup.fulfilled, (state, action) => {
        const group = action.payload;

        if (group?.id) {
          state.currentConversationId = group.id;
          state.conversations.unshift(group);
        }
      })

      // Update group
      .addCase(updateGroupDetails.fulfilled, (state, action) => {
        const updatedGroup = action.payload;

        if (updatedGroup?.id) {
          state.conversations = state.conversations.map((item) =>
            Number(item.id) === Number(updatedGroup.id)
              ? { ...item, ...updatedGroup }
              : item,
          );
        }
      })

      // Remove group from current user's conversation list
      .addCase(deleteGroup.fulfilled, (state, action) => {
        const { conversationId } = action.payload;

        state.conversations = state.conversations.filter(
          (item) => Number(item.id) !== Number(conversationId),
        );

        if (Number(state.currentConversationId) === Number(conversationId)) {
          state.currentConversationId = null;
          state.messages = [];
        }
      })

      // Leave group
      .addCase(leaveGroup.fulfilled, (state, action) => {
        const { conversationId } = action.payload;

        state.conversations = state.conversations.filter(
          (item) => Number(item.id) !== Number(conversationId),
        );

        if (Number(state.currentConversationId) === Number(conversationId)) {
          state.currentConversationId = null;
          state.messages = [];
        }
      })

      // Bulk delete conversations
      .addCase(bulkDeleteChatConversations.fulfilled, (state, action) => {
        const deletedIds = action.payload.deleted_conversation_ids || [];

        state.conversations = state.conversations.filter(
          (item) => !deletedIds.some((id) => Number(id) === Number(item.id)),
        );

        if (
          deletedIds.some(
            (id) => Number(id) === Number(state.currentConversationId),
          )
        ) {
          state.currentConversationId = null;
          state.messages = [];
        }
      })

      // Mute / Unmute
      .addCase(toggleMuteConversation.fulfilled, (state, action) => {
        const { conversation_id, is_muted } = action.payload;

        const conversation = state.conversations.find(
          (item) => Number(item.id) === Number(conversation_id),
        );

        if (conversation) {
          conversation.is_muted = is_muted;
        }
      })

      // Fetch messages
      .addCase(fetchChatMessages.pending, (state, action) => {
        const requestKey = String(action.meta.arg);

        state.messageRequests[requestKey] = true;

        if (Number(action.meta.arg) === Number(state.currentConversationId)) {
          state.loading = true;
          state.error = null;
        }
      })

      .addCase(fetchChatMessages.fulfilled, (state, action) => {
        const requestKey = String(action.meta.arg);

        delete state.messageRequests[requestKey];

        if (Number(action.meta.arg) !== Number(state.currentConversationId)) {
          return;
        }

        state.loading = false;
        state.messages = action.payload.messages || [];
        state.activities = action.payload.activities || [];
        state.calls = action.payload.calls || [];

        state.isBlocked = action.payload.isBlocked;
        state.blockedByMe = action.payload.blockedByMe;
        state.blockedByOther = action.payload.blockedByOther;
      })

      .addCase(fetchChatMessages.rejected, (state, action) => {
        const requestKey = String(action.meta.arg);

        delete state.messageRequests[requestKey];

        if (Number(action.meta.arg) !== Number(state.currentConversationId)) {
          return;
        }

        state.loading = false;

        if (!action.meta.condition) {
          state.error = action.payload || action.error.message;
        }
      })

      // Send message
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        const newMessage = action.payload;

        if (
          !newMessage?.id ||
          Number(newMessage.conversation) !==
            Number(state.currentConversationId)
        ) {
          return;
        }

        const alreadyExists = state.messages.some(
          (item) => Number(item.id) === Number(newMessage.id),
        );

        if (!alreadyExists) {
          state.messages.push(newMessage);
        }
      })

      .addCase(sendChatMessage.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Edit message - use complete server response
      .addCase(editChatMessage.fulfilled, (state, action) => {
        const updatedMessage = action.payload;

        if (!updatedMessage?.id) return;

        state.messages = state.messages.map((item) =>
          Number(item.id) === Number(updatedMessage.id) ? updatedMessage : item,
        );
      })

      .addCase(editChatMessage.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Delete one message
      .addCase(deleteChatMessage.fulfilled, (state, action) => {
        const { messageId, deleteType } = action.payload;

        if (deleteType === CHAT_DELETE_TYPES.FOR_ME) {
          state.messages = state.messages.filter(
            (item) => Number(item.id) !== Number(messageId),
          );
        } else if (deleteType === CHAT_DELETE_TYPES.FOR_EVERYONE) {
          state.messages = state.messages.map((item) =>
            Number(item.id) === Number(messageId)
              ? {
                  ...item,
                  message: STRINGS.MESSAGE_DELETED_FOR_EVERYONE,
                  is_deleted_for_everyone: true,
                }
              : item,
          );
        }
      })

      .addCase(deleteChatMessage.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Bulk delete messages
      .addCase(bulkDeleteChatMessages.fulfilled, (state, action) => {
        const { messageIds, deleteType } = action.payload;
        const selectedIds = messageIds.map(Number);

        if (deleteType === CHAT_DELETE_TYPES.FOR_ME) {
          state.messages = state.messages.filter(
            (item) => !selectedIds.includes(Number(item.id)),
          );
        } else if (deleteType === CHAT_DELETE_TYPES.FOR_EVERYONE) {
          state.messages = state.messages.map((item) =>
            selectedIds.includes(Number(item.id))
              ? {
                  ...item,
                  message: STRINGS.MESSAGE_DELETED_FOR_EVERYONE,
                  is_deleted_for_everyone: true,
                }
              : item,
          );
        }
      })

      .addCase(bulkDeleteChatMessages.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Clear chat
      .addCase(clearChatMessages.fulfilled, (state, action) => {
        const { conversationId } = action.payload;

        if (Number(state.currentConversationId) === Number(conversationId)) {
          state.messages = [];
        }

        state.conversations = state.conversations.map((item) =>
          Number(item.id) === Number(conversationId)
            ? { ...item, last_message: null, unread_count: 0 }
            : item,
        );
      })

      .addCase(clearChatMessages.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Forward message
      .addCase(forwardChatMessage.fulfilled, (state, action) => {
        const forwardedMessage = action.payload;

        if (
          !forwardedMessage?.id ||
          Number(forwardedMessage.conversation) !==
            Number(state.currentConversationId)
        ) {
          return;
        }

        const exists = state.messages.some(
          (item) => Number(item.id) === Number(forwardedMessage.id),
        );

        if (!exists) {
          state.messages.push(forwardedMessage);
        }
      })

      .addCase(forwardChatMessage.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Pin / Unpin message
      .addCase(pinChatMessage.fulfilled, (state, action) => {
        const updatedMessage = action.payload;

        if (!updatedMessage?.id) return;

        state.messages = state.messages.map((item) =>
          Number(item.id) === Number(updatedMessage.id) ? updatedMessage : item,
        );
      })

      .addCase(pinChatMessage.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Reactions are returned in a compact response by the API.
      // Refresh the conversation messages after a reaction to get full reaction data.
      .addCase(reactToChatMessage.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Block user
      .addCase(blockChatUser.fulfilled, (state, action) => {
        const blockedUser = action.payload.blocked_user;

        if (
          blockedUser &&
          !state.blockedUsers.some(
            (item) => Number(item.id) === Number(blockedUser.id),
          )
        ) {
          state.blockedUsers.push(blockedUser);
        }
      })

      .addCase(blockChatUser.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Unblock user
      .addCase(unblockChatUser.fulfilled, (state, action) => {
        state.blockedUsers = state.blockedUsers.filter(
          (item) => Number(item.id) !== Number(action.payload.employeeId),
        );
      })

      .addCase(unblockChatUser.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Fetch blocked users
      .addCase(fetchBlockedUsers.pending, (state) => {
        state.initialRequests.blockedUsers.pending = true;
      })

      .addCase(fetchBlockedUsers.fulfilled, (state, action) => {
        state.blockedUsers = action.payload;

        state.initialRequests.blockedUsers.pending = false;
        state.initialRequests.blockedUsers.loaded = true;
      })

      .addCase(fetchBlockedUsers.rejected, (state) => {
        state.initialRequests.blockedUsers.pending = false;
      })

      // Fetch profile
      .addCase(fetchMyProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
        state.initialRequests.profile.pending = true;
      })

      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.profile = action.payload;

        state.initialRequests.profile.pending = false;
        state.initialRequests.profile.loaded = true;
      })

      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.profileLoading = false;
        state.profileError = action.payload;

        state.initialRequests.profile.pending = false;
      })

      // Update profile
      .addCase(updateMyProfile.pending, (state) => {
        state.profileUpdating = true;
        state.profileError = null;
      })

      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.profileUpdating = false;
        state.profile = action.payload;
      })

      .addCase(updateMyProfile.rejected, (state, action) => {
        state.profileUpdating = false;
        state.profileError = action.payload;
      });
  },
});

export const { setCurrentConversation, clearChatError, clearProfileError } =
  chatSlice.actions;

export default chatSlice.reducer;
