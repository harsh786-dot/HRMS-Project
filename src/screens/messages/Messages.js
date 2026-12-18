import React, { useEffect, useState, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import EmojiPicker from "../../component/chat/EmojiPicker";
import GIFPicker from "../../component/chat/GIFPicker";
import ChatAvatar from "../../component/chat/ChatAvatar";
import ChatHeaderMenu from "../../component/chat/ChatHeaderMenu";
import CallingWindow from "../../component/chat/CallingWindow";
import GroupSettingsModal from "../../component/chat/GroupSettingsModal";
import CreateGroupModal from "../../component/chat/CreateGroupModal";
import ForwardMessageModal from "../../component/chat/ForwardMessageModal";
import MessageContextMenu from "../../component/chat/MessageContextMenu";
import DeleteMessageModal from "../../component/chat/DeleteMessageModal";
import ClearChatConfirmationModal from "../../component/chat/ClearChatConfirmationModal";
import BulkDeleteModal from "../../component/chat/BulkDeleteModal";
import BulkConversationDeleteModal from "../../component/chat/BulkConversationDeleteModal";
import VideoPreviewModal from "../../component/chat/VideoPreviewModal";
import ImagePreviewModal from "../../component/chat/ImagePreviewModal";
import ContactInfoPanel from "../../component/chat/ContactInfoPanel";
import GroupInfoPanel from "../../component/chat/GroupInfoPanel";
import MyProfilePanel from "../../component/chat/MyProfilePanel";
import ChatSidebar from "../../component/chat/ChatSidebar";
import ChatArea from "../../component/chat/ChatArea";
import useChatCalling from "../../hooks/useChatCalling";
import useVoiceRecording from "../../hooks/useVoiceRecording";
import useMessageSearch from "../../hooks/useMessageSearch";

import {
  fetchChatUsers,
  fetchConversations,
  createConversation,
  createGroup,
  manageGroupParticipants,
  changeGroupRole,
  leaveGroup,
  updateGroupDetails,
  deleteGroup,
  fetchChatMessages,
  sendChatMessage,
  markMessagesRead,
  deleteChatMessage,
  bulkDeleteChatMessages,
  bulkDeleteChatConversations,
  clearChatMessages,
  editChatMessage,
  forwardChatMessage,
  pinChatMessage,
  reactToChatMessage,
  setCurrentConversation,
  blockChatUser,
  unblockChatUser,
  fetchBlockedUsers,
  fetchMyProfile,
  updateMyProfile,
  toggleMuteConversation,
} from "../../features/chatSlice/ChatSlice";

import { STRINGS } from "../../constants/strings";
import {
  CHAT_DELETE_TYPES,
  CHAT_MESSAGE_STATUS,
  CHAT_CONFIG,
} from "../../constants/chatConstants";

import "./Messages.css";

const BACKEND_BASE_URL = "http://192.168.29.93:8000";

const getAttachmentUrl = (fileUrl) => {
  if (!fileUrl) return "";

  if (fileUrl.startsWith("/")) {
    return `${BACKEND_BASE_URL}${fileUrl}`;
  }

  if (fileUrl.startsWith("http://localhost:3000/")) {
    return fileUrl.replace("http://localhost:3000", BACKEND_BASE_URL);
  }

  return fileUrl;
};

const Messages = () => {
  const dispatch = useDispatch();

  const {
    users,
    conversations,
    messages,
    activities,
    calls,
    currentConversationId,
    loading,
    error,
    blockedUsers,
    isBlocked,
    blockedByMe,
    blockedByOther,
    profile,
    profileLoading,
    profileUpdating,
    profileError,
  } = useSelector((state) => state.chat);

  const safeConversations = Array.isArray(conversations) ? conversations : [];
  const safeUsers = Array.isArray(users) ? users : [];
  const safeMessages = useMemo(
    () => (Array.isArray(messages) ? messages : []),
    [messages],
  );
  const safeActivities = Array.isArray(activities) ? activities : [];

  // Image preview
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);

  // Video preview
  const [selectedVideoAttachment, setSelectedVideoAttachment] = useState(null);

  // Emoji Picker
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messageInputRef = useRef(null);
  const attachmentMenuRef = useRef(null);
  const attachmentMenuTriggerRef = useRef(null);

  // GIF Picker
  const [showGIFPicker, setShowGIFPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);

  const conversationImages = useMemo(() => {
    return safeMessages.flatMap((msg) =>
      (msg.attachments || [])
        .filter(
          (attachment) => attachment.file_type === "IMAGE" && attachment.file,
        )
        .map((attachment) => ({
          ...attachment,
          messageId: msg.id,
        })),
    );
  }, [safeMessages]);

  // Pinned messages
  const messageRefs = useRef({});

  const pinnedMessages = safeMessages.filter(
    (msg) => msg.is_pinned && !msg.is_deleted_for_everyone,
  );

  // Scroll to pinned message
  const handlePinnedMessageClick = (messageId) => {
    messageRefs.current[messageId]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  // Open image preview
  const handleOpenImagePreview = (attachment) => {
    const imageIndex = conversationImages.findIndex(
      (image) => image.id === attachment.id,
    );

    if (imageIndex !== -1) {
      setSelectedImageIndex(imageIndex);
    }
  };

  // Open video preview
  const handleOpenVideoPreview = (attachment) => {
    setSelectedVideoAttachment(attachment);
  };

  // Close video preview
  const handleCloseVideoPreview = () => {
    setSelectedVideoAttachment(null);
  };

  // Close image preview
  const handleCloseImagePreview = () => {
    setSelectedImageIndex(null);
  };

  // Navigate between images
  const handlePreviousImage = () => {
    setSelectedImageIndex((currentIndex) =>
      currentIndex > 0 ? currentIndex - 1 : conversationImages.length - 1,
    );
  };

  const handleNextImage = () => {
    setSelectedImageIndex((currentIndex) =>
      currentIndex < conversationImages.length - 1 ? currentIndex + 1 : 0,
    );
  };

  // Keyboard navigation
  useEffect(() => {
    if (selectedImageIndex === null) return;

    const handleImageKeyboard = (event) => {
      if (event.key === "Escape") {
        setSelectedImageIndex(null);
      }

      if (event.key === "ArrowLeft") {
        setSelectedImageIndex((currentIndex) =>
          currentIndex > 0 ? currentIndex - 1 : conversationImages.length - 1,
        );
      }

      if (event.key === "ArrowRight") {
        setSelectedImageIndex((currentIndex) =>
          currentIndex < conversationImages.length - 1 ? currentIndex + 1 : 0,
        );
      }
    };

    document.addEventListener("keydown", handleImageKeyboard);

    return () => {
      document.removeEventListener("keydown", handleImageKeyboard);
    };
  }, [selectedImageIndex, conversationImages.length]);

  // Reactions
  const [reactionPickerMessageId, setReactionPickerMessageId] = useState(null);

  // Delete and undo
  const [pendingDeleteMessage, setPendingDeleteMessage] = useState(null);
  const deleteTimerRef = useRef(null);

  const {
    messageSearch,
    setMessageSearch,
    isMessageSearchOpen,
    setIsMessageSearchOpen,
    normalizedMessageSearch,
    filteredMessages,
    highlightSearchText,
  } = useMessageSearch({
    safeMessages,
    pendingDeleteMessage,
    currentConversationId,
    messageRefs,
  });

  useEffect(() => {
    const handleOutsideClick = (event) => {
      const clickedInsideMenu = attachmentMenuRef.current?.contains(
        event.target,
      );

      const clickedTrigger = attachmentMenuTriggerRef.current?.contains(
        event.target,
      );

      if (!clickedInsideMenu && !clickedTrigger) {
        setShowAttachmentMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current);
      }
    };
  }, []);

  const [selectedUser, setSelectedUser] = useState(null);

  const [messageText, setMessageText] = useState("");
  const [selectedAttachments, setSelectedAttachments] = useState([]);
  const [chatSearch, setChatSearch] = useState("");
  // Search messages inside current conversation
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [showDeleteOptions, setShowDeleteOptions] = useState(false);
  const [deleteTargetMessage, setDeleteTargetMessage] = useState(null);

  // Multiple message selection
  const [selectedMessageIds, setSelectedMessageIds] = useState([]);
  const [showBulkDeleteOptions, setShowBulkDeleteOptions] = useState(false);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);
  const pollingRef = useRef(false);

  // Multiple conversation selection
  const [selectedConversationIds, setSelectedConversationIds] = useState([]);
  const [isSelectingConversations, setIsSelectingConversations] =
    useState(false);
  const [openConversationMenuId, setOpenConversationMenuId] = useState(null);
  const headerMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        headerMenuRef.current &&
        !headerMenuRef.current.contains(event.target)
      ) {
        setOpenConversationMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);
  const [showBulkConversationDelete, setShowBulkConversationDelete] =
    useState(false);
  const [bulkConversationLoading, setBulkConversationLoading] = useState(false);

  // Group chat
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupImage, setGroupImage] = useState(null);
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);
  const [groupLoading, setGroupLoading] = useState(false);

  // Group management
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [groupMemberActionLoading, setGroupMemberActionLoading] =
    useState(false);
  const [selectedExistingGroupMembers, setSelectedExistingGroupMembers] =
    useState([]);

  // Message context menu
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    message: null,
  });

  // Chat header menu
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [muteLoading, setMuteLoading] = useState(false);
  const [showClearChatModal, setShowClearChatModal] = useState(false);
  const [clearChatLoading, setClearChatLoading] = useState(false);
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);

  // My Profile
  const [showMyProfile, setShowMyProfile] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    designation: "",
    department: "",
  });

  const [profileImageFile, setProfileImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);

  // Hidden profile image input reference
  const profileImageInputRef = useRef(null);
  // Reply message
  const [replyMessage, setReplyMessage] = useState(null);

  // Forward message
  const [forwardMessage, setForwardMessage] = useState(null);
  const [selectedForwardConversationIds, setSelectedForwardConversationIds] =
    useState([]);
  const [forwardSearch, setForwardSearch] = useState("");
  const [forwardLoading, setForwardLoading] = useState(false);

  // Logged-in user
  const loggedInUser = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("user") || "{}");
    } catch (error) {
      console.error("Unable to read logged-in user:", error);
      return {};
    }
  })();

  const activeConversation = safeConversations.find(
    (conversation) => String(conversation.id) === String(currentConversationId),
  );

  const getConversationParticipants = (conversation) => {
    return (conversation?.participants || []).filter(
      (person) => person.email !== loggedInUser.email,
    );
  };

  const isGroupConversation = (conversation) =>
    conversation?.conversation_type === "GROUP";

  const getOtherParticipant = (conversation) =>
    getConversationParticipants(conversation)[0] || null;

  const contactInfoUser =
    getOtherParticipant(activeConversation) || selectedUser;

  const getConversationDisplayName = (conversation) => {
    if (isGroupConversation(conversation)) {
      return conversation.group_name || "Group";
    }

    return getOtherParticipant(conversation)?.name || "Unknown";
  };

  const getConversationSubtitle = (conversation) => {
    if (isGroupConversation(conversation)) {
      const count = conversation.participants?.length || 0;
      return `${count} participants`;
    }

    return getOtherParticipant(conversation)?.designation || "";
  };

  const renderAvatar = (user, className = "chat-avatar") => {
    return <ChatAvatar user={user} className={className} />;
  };

  const currentEmployee = activeConversation?.participants?.find((person) => {
    const participantEmail =
      person.email || person.employee?.email || person.user?.email;

    return (
      participantEmail?.toLowerCase() === loggedInUser?.email?.toLowerCase()
    );
  });

  const currentEmployeeId =
    currentEmployee?.employee_id ||
    currentEmployee?.employee?.id ||
    currentEmployee?.user_id ||
    currentEmployee?.id;

  // Current user's group role
  const groupParticipantDetails = activeConversation?.participant_details || [];

  const currentGroupMember = groupParticipantDetails.find(
    (item) => Number(item.employee?.id) === Number(currentEmployeeId),
  );

  const isCurrentUserGroupAdmin =
    currentGroupMember?.role === "ADMIN" ||
    Number(activeConversation?.created_by) === Number(currentEmployeeId);

  const groupMembers = groupParticipantDetails.filter(
    (item) => !item.left_at && !item.is_deleted,
  );

  // Initial API calls
  useEffect(() => {
    dispatch(fetchChatUsers({ initialLoad: true }));
    dispatch(fetchConversations({ initialLoad: true }));
    dispatch(fetchBlockedUsers({ initialLoad: true }));
    dispatch(fetchMyProfile({ initialLoad: true }));
  }, [dispatch]);

  // Open My Profile
  const handleOpenMyProfile = () => {
    setProfileForm({
      name: profile?.name || "",
      designation: profile?.designation || "",
      department: profile?.department || "",
    });

    setProfileImageFile(null);
    setProfileImagePreview(null);
    setIsEditingProfile(false);
    setShowMyProfile(true);
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setProfileImageFile(file);

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfileImagePreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  // Save My Profile
  const handleSaveMyProfile = async () => {
    try {
      const formData = new FormData();

      formData.append("name", profileForm.name);
      formData.append("designation", profileForm.designation);
      formData.append("department", profileForm.department);

      if (profileImageFile) {
        formData.append("profile_image", profileImageFile);
      }

      await dispatch(updateMyProfile(formData)).unwrap();

      setIsEditingProfile(false);
      setProfileImageFile(null);
      setProfileImagePreview(null);
    } catch (error) {
      console.error("Profile update failed:", error);
    }
  };

  // Close context menu
  const closeContextMenu = () => {
    setContextMenu({
      visible: false,
      x: 0,
      y: 0,
      message: null,
    });
  };

  // Reset chat-specific states when conversation changes
  useEffect(() => {
    setSelectedMessageIds([]);
    setShowBulkDeleteOptions(false);

    setReplyMessage(null);
    setEditingMessageId(null);
    setMessageText("");

    setReactionPickerMessageId(null);

    setShowDeleteOptions(false);
    setDeleteTargetMessage(null);

    closeContextMenu();
  }, [currentConversationId]);

  // Automatic message refresh
  useEffect(() => {
    if (!currentConversationId) return;

    const conversationId = currentConversationId;
    let isActive = true;

    const refreshMessages = async () => {
      if (
        !isActive ||
        document.visibilityState !== "visible" ||
        pollingRef.current
      ) {
        return;
      }

      pollingRef.current = true;

      try {
        await dispatch(fetchChatMessages(conversationId)).unwrap();
      } catch (error) {
        if (error?.name !== "ConditionError") {
          console.error("Chat auto-refresh error:", error);
        }
      } finally {
        pollingRef.current = false;
      }
    };

    const interval = setInterval(refreshMessages, CHAT_CONFIG.POLLING_INTERVAL);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [currentConversationId, dispatch]);

  // Open existing conversation
  const openConversation = async (conversation) => {
    const otherParticipant = conversation.participants.find(
      (person) => person.email !== loggedInUser.email,
    );

    setSelectedUser(otherParticipant);

    dispatch(setCurrentConversation(conversation.id));

    try {
      await dispatch(markMessagesRead(conversation.id)).unwrap();

      await dispatch(fetchChatMessages(conversation.id)).unwrap();

      dispatch(fetchConversations());
    } catch (error) {
      console.error("Unable to open conversation:", error);
    }
  };

  // Start new conversation
  const startChat = async (user) => {
    try {
      const result = await dispatch(createConversation(user.id)).unwrap();

      const conversation = result.conversation;

      if (!conversation?.id) {
        throw new Error("Conversation could not be created.");
      }

      setSelectedUser(user);

      dispatch(setCurrentConversation(conversation.id));

      await dispatch(fetchConversations()).unwrap();

      await dispatch(fetchChatMessages(conversation.id)).unwrap();
      await dispatch(markMessagesRead(conversation.id)).unwrap();
    } catch (error) {
      console.error("Unable to start conversation:", error);
    }
  };

  const handleSelectEmoji = (emoji) => {
    const input = messageInputRef.current;

    if (!input) {
      setMessageText((prev) => prev + emoji);
      return;
    }

    const start = input.selectionStart ?? messageText.length;
    const end = input.selectionEnd ?? messageText.length;

    const updatedText =
      messageText.slice(0, start) + emoji + messageText.slice(end);

    setMessageText(updatedText);
    setShowEmojiPicker(false);

    requestAnimationFrame(() => {
      input.focus();

      const cursorPosition = start + emoji.length;

      input.setSelectionRange(cursorPosition, cursorPosition);
    });
  };

  const handleSelectGIF = async (gif) => {
    if (!currentConversationId || isConversationBlocked) return;

    try {
      const response = await fetch(gif.src);

      if (!response.ok) {
        throw new Error("Unable to load GIF");
      }

      const blob = await response.blob();

      const fileName = `${gif.name.toLowerCase().replace(/\s+/g, "-")}.gif`;

      const gifFile = new File([blob], fileName, {
        type: "image/gif",
      });

      await dispatch(
        sendChatMessage({
          conversation_id: currentConversationId,
          message: "",
          reply_to: replyMessage?.id || null,
          attachments: [gifFile],
        }),
      ).unwrap();

      setShowGIFPicker(false);
      setReplyMessage(null);

      await dispatch(fetchChatMessages(currentConversationId));
      await dispatch(fetchConversations());
    } catch (error) {
      console.error("GIF sending failed:", error);
    }
  };

  // Send or edit message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (
      (!messageText.trim() && selectedAttachments.length === 0) ||
      !currentConversationId ||
      isConversationBlocked
    ) {
      return;
    }

    try {
      if (editingMessageId) {
        await dispatch(
          editChatMessage({
            messageId: editingMessageId,
            message: messageText.trim(),
          }),
        ).unwrap();

        setEditingMessageId(null);
      } else {
        await dispatch(
          sendChatMessage({
            conversation_id: currentConversationId,
            message: messageText.trim(),
            reply_to: replyMessage?.id || null,
            attachments: selectedAttachments,
          }),
        ).unwrap();
      }

      setMessageText("");
      setSelectedAttachments([]);
      setReplyMessage(null);

      await dispatch(fetchChatMessages(currentConversationId));
      await dispatch(fetchConversations());
    } catch (err) {
      console.error("Message operation failed:", err);
    }
  };

  // Open delete options
  const handleOpenDeleteOptions = (msg) => {
    setDeleteTargetMessage({
      ...msg,
      conversationId: currentConversationId,
    });
    setShowDeleteOptions(true);
  };

  // Select / Deselect message
  const handleToggleMessageSelection = (messageId) => {
    setSelectedMessageIds((prev) =>
      prev.includes(messageId)
        ? prev.filter((id) => id !== messageId)
        : [...prev, messageId],
    );
  };

  // Cancel multiple selection
  const handleCancelSelection = () => {
    setSelectedMessageIds([]);
    setShowBulkDeleteOptions(false);
  };

  // Open message context menu
  const handleMessageContextMenu = (e, msg) => {
    e.preventDefault();

    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      message: msg,
    });
  };

  // Common delete handler

  // Mute / Unmute conversation
  const handleToggleMute = async (conversation) => {
    if (!conversation?.id || muteLoading) return;

    try {
      setMuteLoading(true);

      await dispatch(
        toggleMuteConversation({
          conversationId: conversation.id,
          isMuted: !conversation.is_muted,
        }),
      ).unwrap();

      await dispatch(fetchConversations()).unwrap();

      setShowHeaderMenu(false);
    } catch (error) {
      console.error("Mute conversation failed:", error);

      alert(
        error?.message ||
          error?.detail ||
          "Unable to update notification settings.",
      );
    } finally {
      setMuteLoading(false);
    }
  };

  // Bulk delete conversations (only for me)
  const handleBulkDeleteConversations = async () => {
    if (!selectedConversationIds.length) return;

    try {
      setBulkConversationLoading(true);

      await dispatch(
        bulkDeleteChatConversations(selectedConversationIds),
      ).unwrap();

      if (
        selectedConversationIds.some(
          (id) => String(id) === String(currentConversationId),
        )
      ) {
        dispatch(setCurrentConversation(null));
      }

      setSelectedConversationIds([]);
      setShowBulkConversationDelete(false);

      await dispatch(fetchConversations()).unwrap();
    } catch (error) {
      console.error("Bulk conversation delete failed:", error);
    } finally {
      setBulkConversationLoading(false);
    }
  };

  const handleToggleConversationSelection = (conversationId) => {
    setSelectedConversationIds((prev) =>
      prev.some((id) => String(id) === String(conversationId))
        ? prev.filter((id) => String(id) !== String(conversationId))
        : [...prev, conversationId],
    );
  };

  const handleSelectAllConversations = () => {
    const visibleIds = filteredConversations.map(
      (conversation) => conversation.id,
    );

    const allVisibleSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) =>
        selectedConversationIds.some(
          (selectedId) => String(selectedId) === String(id),
        ),
      );

    setSelectedConversationIds((prev) =>
      allVisibleSelected
        ? prev.filter(
            (id) =>
              !visibleIds.some((visibleId) => String(visibleId) === String(id)),
          )
        : [
            ...prev,
            ...visibleIds.filter(
              (id) =>
                !prev.some((selectedId) => String(selectedId) === String(id)),
            ),
          ],
    );
  };

  const handleCancelConversationSelection = () => {
    setIsSelectingConversations(false);
    setOpenConversationMenuId(null);
    setSelectedConversationIds([]);
    setShowBulkConversationDelete(false);
  };

  const handleCloseCreateGroupModal = () => {
    if (groupLoading) return;

    setShowCreateGroupModal(false);
    setGroupName("");
    setGroupImage(null);
    setSelectedGroupMembers([]);
  };

  // Create group
  const handleCreateGroup = async () => {
    if (!groupName.trim() || !selectedGroupMembers.length) return;

    try {
      setGroupLoading(true);

      const result = await dispatch(
        createGroup({
          groupName: groupName.trim(),
          participantIds: selectedGroupMembers,
          groupImage,
        }),
      ).unwrap();

      const newConversation = result?.conversation || result;

      await dispatch(fetchConversations()).unwrap();

      if (newConversation?.id) {
        dispatch(setCurrentConversation(newConversation.id));
        await dispatch(fetchChatMessages(newConversation.id)).unwrap();
      }

      setShowCreateGroupModal(false);
      setGroupName("");
      setGroupImage(null);
      setSelectedGroupMembers([]);
    } catch (error) {
      console.error("Create group failed:", error);
    } finally {
      setGroupLoading(false);
    }
  };

  // Add / Remove group participants
  const handleGroupParticipants = async (action, participantIds) => {
    if (!currentConversationId || !participantIds.length) return;

    try {
      setGroupMemberActionLoading(true);

      await dispatch(
        manageGroupParticipants({
          conversationId: currentConversationId,
          action,
          participantIds,
        }),
      ).unwrap();

      await dispatch(fetchConversations()).unwrap();
      await dispatch(fetchChatMessages(currentConversationId)).unwrap();
      if (action === "add") {
        setSelectedExistingGroupMembers([]);
      }
    } catch (error) {
      console.error("Group participant update failed:", error);
    } finally {
      setGroupMemberActionLoading(false);
    }
  };

  // Change group member role
  const handleGroupRoleChange = async (employeeId, role) => {
    try {
      setGroupMemberActionLoading(true);

      await dispatch(
        changeGroupRole({
          conversationId: currentConversationId,
          employeeId,
          role,
        }),
      ).unwrap();

      await dispatch(fetchConversations()).unwrap();
      await dispatch(fetchChatMessages(currentConversationId)).unwrap();
    } catch (error) {
      console.error("Group role update failed:", error);
    } finally {
      setGroupMemberActionLoading(false);
    }
  };

  // Update group details
  const handleUpdateGroup = async () => {
    if (!activeConversation?.id || !groupName.trim()) return;

    try {
      setGroupMemberActionLoading(true);

      await dispatch(
        updateGroupDetails({
          conversationId: activeConversation.id,
          groupName: groupName.trim(),
          groupImage,
        }),
      ).unwrap();

      await dispatch(fetchConversations()).unwrap();

      setGroupName("");
    } catch (error) {
      console.error("Group update failed:", error);
    } finally {
      setGroupMemberActionLoading(false);
    }
  };

  const handleOpenGroupSettings = () => {
    if (!activeConversation) return;

    setGroupName(activeConversation.group_name || "");
    setGroupImage(null);
    setShowGroupSettings(true);
  };

  const handleOpenGroupInfo = () => {
    if (!activeConversation || !isGroupConversation(activeConversation)) return;

    setShowGroupInfo(true);
  };

  const handleCloseGroupSettings = () => {
    setShowGroupSettings(false);
    setSelectedExistingGroupMembers([]);
    setGroupName("");
    setGroupImage(null);
  };

  // Leave group
  const handleLeaveGroup = async () => {
    if (!activeConversation?.id) return;

    if (!window.confirm("Are you sure you want to leave this group?")) return;

    try {
      setGroupMemberActionLoading(true);

      await dispatch(leaveGroup(activeConversation.id)).unwrap();

      setShowGroupSettings(false);
      setShowGroupInfo(false);
      dispatch(setCurrentConversation(null));
      setSelectedUser(null);

      await dispatch(fetchConversations()).unwrap();
    } catch (error) {
      console.error("Leave group failed:", error);
    } finally {
      setGroupMemberActionLoading(false);
    }
  };

  // Delete group
  const handleDeleteGroup = async () => {
    if (!activeConversation?.id) return;

    if (!window.confirm("Are you sure you want to delete this group?")) return;

    try {
      setGroupMemberActionLoading(true);

      await dispatch(deleteGroup(activeConversation.id)).unwrap();

      setShowGroupSettings(false);
      dispatch(setCurrentConversation(null));
      setSelectedUser(null);

      await dispatch(fetchConversations()).unwrap();
    } catch (error) {
      console.error("Delete group failed:", error);
    } finally {
      setGroupMemberActionLoading(false);
    }
  };

  const handleDeleteMessage = async (
    messageId,
    deleteType,
    conversationId = currentConversationId,
  ) => {
    try {
      await dispatch(deleteChatMessage({ messageId, deleteType })).unwrap();

      if (deleteType === CHAT_DELETE_TYPES.FOR_EVERYONE && conversationId) {
        await dispatch(fetchChatMessages(conversationId)).unwrap();
      }

      await dispatch(fetchConversations()).unwrap();

      return true;
    } catch (error) {
      console.error("Delete message failed:", error);
      return false;
    }
  };

  // Delete message for me with undo option
  const handleConfirmDeleteForMe = () => {
    if (!deleteTargetMessage) return;

    const messageToDelete = deleteTargetMessage;
    const messageId = messageToDelete.id;
    const conversationId =
      deleteTargetMessage.conversationId || currentConversationId;

    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current);
    }

    setShowDeleteOptions(false);
    setDeleteTargetMessage(null);

    setPendingDeleteMessage({
      message: messageToDelete,
      conversationId,
    });

    deleteTimerRef.current = setTimeout(async () => {
      await handleDeleteMessage(
        messageId,
        CHAT_DELETE_TYPES.FOR_ME,
        conversationId,
      );

      setPendingDeleteMessage(null);
      deleteTimerRef.current = null;
    }, CHAT_CONFIG.DELETE_UNDO_DELAY);
  };

  // Bulk Delete Messages
  const handleBulkDelete = async (deleteType) => {
    if (!selectedMessageIds.length) return;

    try {
      setBulkDeleteLoading(true);

      await dispatch(
        bulkDeleteChatMessages({
          messageIds: selectedMessageIds,
          deleteType,
        }),
      ).unwrap();

      setSelectedMessageIds([]);
      setShowBulkDeleteOptions(false);

      await dispatch(fetchChatMessages(currentConversationId));
      await dispatch(fetchConversations());
    } catch (error) {
      console.error("Bulk delete failed:", error);

      alert(error.message || error.detail || STRINGS.DELETE_ERROR);
    } finally {
      setBulkDeleteLoading(false);
    }
  };

  // Clear complete chat for current employee
  const handleClearChat = async () => {
    if (!currentConversationId) return;

    try {
      setClearChatLoading(true);

      await dispatch(clearChatMessages(currentConversationId)).unwrap();

      setShowClearChatModal(false);
      setShowHeaderMenu(false);
      setSelectedMessageIds([]);
      setReplyMessage(null);
      setEditingMessageId(null);
      setMessageText("");

      await dispatch(fetchChatMessages(currentConversationId));
      await dispatch(fetchConversations());
    } catch (error) {
      console.error("Clear chat failed:", error);

      alert(error?.message || error?.detail || STRINGS.CLEAR_CHAT_ERROR);
    } finally {
      setClearChatLoading(false);
    }
  };

  // Check whether selected user is blocked
  const safeBlockedUsers = Array.isArray(blockedUsers) ? blockedUsers : [];

  const isSelectedUserBlocked = safeBlockedUsers.some(
    (user) => Number(user.id) === Number(selectedUser?.id),
  );

  const isConversationBlocked =
    !isGroupConversation(activeConversation) &&
    (isBlocked || isSelectedUserBlocked || blockedByMe || blockedByOther);

  const {
    isRecording,
    recordingDuration,
    recordedAudioFile,
    recordedAudioUrl,
    handleStartRecording,
    handleStopRecording,
    handleCancelRecording,
    handleSendVoiceMessage,
    formatRecordingTime,
  } = useVoiceRecording({
    currentConversationId,
    isConversationBlocked,
    dispatch,
    sendChatMessage,
    fetchChatMessages,
    fetchConversations,
    replyMessage,
    setReplyMessage,
  });

  const {
    callSocketStatus,
    incomingCall,
    activeCall,
    callError,
    callDisplayStatus,
    callNotification,
    dismissCallNotification,
    localVideoRef,
    remoteVideoRef,
    remoteAudioRef,
    groupParticipants,
    groupRemoteStreams,
    isGroupCall,
    isMicMuted,
    isCameraOff,
    handleStartCall,
    handleAcceptCall,
    handleToggleMic,
    handleToggleCamera,
    handleEndCall,
    handleCancelCall,
    handleRejectCall,
  } = useChatCalling({
    activeConversation,
    isConversationBlocked,
    currentEmployeeId,
    getOtherParticipant,
    isGroupConversation,
  });

  const isBlockedBySelectedUser =
    blockedByOther && !blockedByMe && !isSelectedUserBlocked;

  // Block / Unblock selected user
  const handleToggleBlockUser = async () => {
    if (!selectedUser?.id) return;

    try {
      if (isSelectedUserBlocked) {
        await dispatch(unblockChatUser(selectedUser.id)).unwrap();
      } else {
        await dispatch(blockChatUser(selectedUser.id)).unwrap();
      }

      await dispatch(fetchBlockedUsers());

      if (currentConversationId) {
        await dispatch(fetchChatMessages(currentConversationId));
      }

      setShowHeaderMenu(false);
    } catch (error) {
      console.error("Block/Unblock user failed:", error);

      alert(error?.message || error?.detail || STRINGS.BLOCK_ERROR);
    }
  };

  // Undo delete
  const handleUndoDelete = () => {
    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }

    setPendingDeleteMessage(null);
  };

  // Delete message for everyone
  const handleConfirmDeleteForEveryone = async () => {
    if (!deleteTargetMessage) return;

    const messageId = deleteTargetMessage.id;
    const conversationId =
      deleteTargetMessage.conversationId || currentConversationId;

    const success = await handleDeleteMessage(
      messageId,
      CHAT_DELETE_TYPES.FOR_EVERYONE,
      conversationId,
    );

    if (success) {
      setShowDeleteOptions(false);
      setDeleteTargetMessage(null);
    }
  };

  // Start editing a message
  const handleEditClick = (msg) => {
    setEditingMessageId(msg.id);
    setMessageText(msg.message);
  };

  // Open Forward Modal
  const handleForwardClick = (msg) => {
    setForwardMessage(msg);
    setSelectedForwardConversationIds([]);
    setForwardSearch("");
    closeContextMenu();
  };

  // Multiple user forward
  const handleForwardRecipientToggle = (conversationId) => {
    setSelectedForwardConversationIds((prev) =>
      prev.includes(conversationId)
        ? prev.filter((id) => id !== conversationId)
        : [...prev, conversationId],
    );
  };

  // Confirm forward
  const handleConfirmForward = async () => {
    if (!forwardMessage || selectedForwardConversationIds.length === 0) {
      return;
    }

    try {
      setForwardLoading(true);

      for (const conversationId of selectedForwardConversationIds) {
        await dispatch(
          forwardChatMessage({
            messageId: forwardMessage.id,
            conversationId: Number(conversationId),
          }),
        ).unwrap();
      }

      await dispatch(fetchConversations());

      if (
        selectedForwardConversationIds.some(
          (id) => Number(id) === Number(currentConversationId),
        )
      ) {
        await dispatch(fetchChatMessages(currentConversationId));
      }

      setForwardMessage(null);
      setSelectedForwardConversationIds([]);
      setForwardSearch("");

      alert(STRINGS.MESSAGE_FORWARD_SUCCESS);
    } catch (error) {
      console.error("Forward message failed:", error);
      alert(STRINGS.MESSAGE_FORWARD_ERROR);
    } finally {
      setForwardLoading(false);
    }
  };

  // Pin / Unpin Message
  const handlePinMessage = async (msg) => {
    try {
      await dispatch(
        pinChatMessage({
          messageId: msg.id,
          isPinned: !msg.is_pinned,
        }),
      ).unwrap();

      await dispatch(fetchChatMessages(currentConversationId));
      await dispatch(fetchConversations());

      closeContextMenu();
    } catch (error) {
      console.error("PIN API ERROR:", error);

      alert(
        error?.message ||
          error?.detail ||
          error?.data?.message ||
          STRINGS.SOMETHING_WENT_WRONG,
      );
    }
  };

  // Add, update or remove message reaction
  const handleMessageReaction = async (msg, emoji) => {
    try {
      const existingReaction = msg.reactions?.find(
        (reaction) => Number(reaction.employee) === Number(currentEmployeeId),
      );

      await dispatch(
        reactToChatMessage({
          messageId: msg.id,
          emoji: existingReaction?.emoji === emoji ? null : emoji,
        }),
      ).unwrap();

      await dispatch(fetchChatMessages(currentConversationId));

      setReactionPickerMessageId(null);
    } catch (error) {
      console.error("Reaction failed:", error);
      alert(STRINGS.SOMETHING_WENT_WRONG);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setMessageText("");
  };

  // Search filtering
  const searchText = chatSearch.trim().toLowerCase();

  const existingDirectChatUserIds = new Set(
    (conversations || [])
      .filter((conversation) => !isGroupConversation(conversation))
      .flatMap((conversation) =>
        getConversationParticipants(conversation).map((person) => person.id),
      ),
  );

  const filteredUsers = safeUsers.filter(
    (user) =>
      !existingDirectChatUserIds.has(user.id) &&
      `${user.name || ""} ${user.designation || ""}`
        .toLowerCase()
        .includes(searchText),
  );

  const filteredConversations = safeConversations.filter((conversation) => {
    const person = getOtherParticipant(conversation);

    const lastMessage =
      conversation.last_message?.message ||
      conversation.last_message?.text ||
      "";

    return `
  ${conversation.group_name || ""}
  ${person?.name || ""}
  ${person?.designation || ""}
  ${lastMessage}
`
      .toLowerCase()
      .includes(searchText);
  });

  // Combine messages, group activities and calls into one timeline
  const chatTimeline = [
    ...filteredMessages.map((item) => ({
      ...item,
      timelineType: "message",
      timelineDate: new Date(item.created_at).getTime(),
    })),

    ...(isGroupConversation(activeConversation) ? safeActivities : []).map(
      (item) => ({
        ...item,
        timelineType: "activity",
        timelineDate: new Date(item.created_at).getTime(),
      }),
    ),

    ...(calls || []).map((item) => ({
      ...item,
      timelineType: "call",
      timelineDate: new Date(item.created_at).getTime(),
    })),
  ].sort(
    (a, b) =>
      a.timelineDate - b.timelineDate ||
      String(a.id).localeCompare(String(b.id)),
  );

  return (
    <div
      className="messages-page"
      onClick={() => {
        closeContextMenu();
        setShowHeaderMenu(false);
      }}
    >
      {/* Calling Notification Popup */}
      {callNotification && (
        <div
          className={`call-notification-popup call-notification-${callNotification.type || "info"}`}
          role="alert"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="call-notification-icon">
            {callNotification.type === "incoming"
              ? "📞"
              : callNotification.type === "warning"
                ? "⚠️"
                : "☎️"}
          </div>

          <div className="call-notification-content">
            <h4>{callNotification.title}</h4>
            <p>{callNotification.message}</p>
          </div>

          <button
            type="button"
            className="call-notification-close"
            onClick={dismissCallNotification}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}
      {/* Direct Contact Info Panel */}
      <ContactInfoPanel
        showContactInfo={showContactInfo}
        contactInfoUser={contactInfoUser}
        setShowContactInfo={setShowContactInfo}
        STRINGS={STRINGS}
      />

      {/* Group Info Panel */}
      <GroupInfoPanel
        showGroupInfo={showGroupInfo}
        activeConversation={activeConversation}
        setShowGroupInfo={setShowGroupInfo}
        groupMembers={groupMembers}
        currentEmployeeId={currentEmployeeId}
        renderAvatar={renderAvatar}
        STRINGS={STRINGS}
        isCurrentUserGroupAdmin={isCurrentUserGroupAdmin}
        handleOpenGroupSettings={handleOpenGroupSettings}
        handleLeaveGroup={handleLeaveGroup}
      />

      {/* My Profile Panel */}
      <MyProfilePanel
        showMyProfile={showMyProfile}
        setShowMyProfile={setShowMyProfile}
        isEditingProfile={isEditingProfile}
        setIsEditingProfile={setIsEditingProfile}
        profileLoading={profileLoading}
        profile={profile}
        profileForm={profileForm}
        setProfileForm={setProfileForm}
        profileImagePreview={profileImagePreview}
        profileImageInputRef={profileImageInputRef}
        handleProfileImageChange={handleProfileImageChange}
        profileError={profileError}
        profileUpdating={profileUpdating}
        handleSaveMyProfile={handleSaveMyProfile}
      />

      {/* Left Sidebar */}
      <ChatSidebar
        isSelectingConversations={isSelectingConversations}
        handleOpenMyProfile={handleOpenMyProfile}
        renderAvatar={renderAvatar}
        profile={profile}
        loggedInUser={loggedInUser}
        setShowCreateGroupModal={setShowCreateGroupModal}
        setGroupName={setGroupName}
        setGroupImage={setGroupImage}
        setSelectedGroupMembers={setSelectedGroupMembers}
        headerMenuRef={headerMenuRef}
        openConversationMenuId={openConversationMenuId}
        setOpenConversationMenuId={setOpenConversationMenuId}
        setSelectedConversationIds={setSelectedConversationIds}
        setIsSelectingConversations={setIsSelectingConversations}
        handleCancelConversationSelection={handleCancelConversationSelection}
        selectedConversationIds={selectedConversationIds}
        handleSelectAllConversations={handleSelectAllConversations}
        bulkConversationLoading={bulkConversationLoading}
        setShowBulkConversationDelete={setShowBulkConversationDelete}
        chatSearch={chatSearch}
        setChatSearch={setChatSearch}
        STRINGS={STRINGS}
        searchText={searchText}
        filteredUsers={filteredUsers}
        startChat={startChat}
        filteredConversations={filteredConversations}
        isGroupConversation={isGroupConversation}
        getOtherParticipant={getOtherParticipant}
        getConversationDisplayName={getConversationDisplayName}
        currentConversationId={currentConversationId}
        handleToggleConversationSelection={handleToggleConversationSelection}
        openConversation={openConversation}
        getConversationSubtitle={getConversationSubtitle}
      />

      {/* Right Chat Area */}
      <ChatArea
        currentConversationId={currentConversationId}
        activeConversation={activeConversation}
        isGroupConversation={isGroupConversation}
        handleOpenGroupInfo={handleOpenGroupInfo}
        setShowContactInfo={setShowContactInfo}
        renderAvatar={renderAvatar}
        selectedUser={selectedUser}
        getConversationDisplayName={getConversationDisplayName}
        getConversationSubtitle={getConversationSubtitle}
        handleStartCall={handleStartCall}
        callSocketStatus={callSocketStatus}
        isConversationBlocked={isConversationBlocked}
        activeCall={activeCall}
        incomingCall={incomingCall}
        callError={callError}
        isMessageSearchOpen={isMessageSearchOpen}
        messageSearch={messageSearch}
        setMessageSearch={setMessageSearch}
        setIsMessageSearchOpen={setIsMessageSearchOpen}
        filteredMessages={filteredMessages}
        selectedMessageIds={selectedMessageIds}
        STRINGS={STRINGS}
        setShowBulkDeleteOptions={setShowBulkDeleteOptions}
        handleCancelSelection={handleCancelSelection}
        pinnedMessages={pinnedMessages}
        handlePinnedMessageClick={handlePinnedMessageClick}
        loading={loading}
        safeMessages={safeMessages}
        chatTimeline={chatTimeline}
        currentEmployeeId={currentEmployeeId}
        messageRefs={messageRefs}
        handleMessageContextMenu={handleMessageContextMenu}
        handleToggleMessageSelection={handleToggleMessageSelection}
        setContextMenu={setContextMenu}
        getAttachmentUrl={getAttachmentUrl}
        handleOpenImagePreview={handleOpenImagePreview}
        handleOpenVideoPreview={handleOpenVideoPreview}
        normalizedMessageSearch={normalizedMessageSearch}
        highlightSearchText={highlightSearchText}
        reactionPickerMessageId={reactionPickerMessageId}
        setReactionPickerMessageId={setReactionPickerMessageId}
        handleMessageReaction={handleMessageReaction}
        CHAT_MESSAGE_STATUS={CHAT_MESSAGE_STATUS}
        pendingDeleteMessage={pendingDeleteMessage}
        handleUndoDelete={handleUndoDelete}
        replyMessage={replyMessage}
        setReplyMessage={setReplyMessage}
        isBlockedBySelectedUser={isBlockedBySelectedUser}
        handleToggleBlockUser={handleToggleBlockUser}
        selectedAttachments={selectedAttachments}
        setSelectedAttachments={setSelectedAttachments}
        showAttachmentMenu={showAttachmentMenu}
        attachmentMenuRef={attachmentMenuRef}
        setShowAttachmentMenu={setShowAttachmentMenu}
        setShowEmojiPicker={setShowEmojiPicker}
        setShowGIFPicker={setShowGIFPicker}
        showEmojiPicker={showEmojiPicker}
        showGIFPicker={showGIFPicker}
        editingMessageId={editingMessageId}
        handleSelectEmoji={handleSelectEmoji}
        handleSelectGIF={handleSelectGIF}
        EmojiPickerComponent={EmojiPicker}
        GIFPickerComponent={GIFPicker}
        isRecording={isRecording}
        recordingDuration={recordingDuration}
        formatRecordingTime={formatRecordingTime}
        handleCancelRecording={handleCancelRecording}
        handleStopRecording={handleStopRecording}
        recordedAudioFile={recordedAudioFile}
        recordedAudioUrl={recordedAudioUrl}
        handleSendVoiceMessage={handleSendVoiceMessage}
        handleSendMessage={handleSendMessage}
        attachmentMenuTriggerRef={attachmentMenuTriggerRef}
        messageInputRef={messageInputRef}
        setMessageText={setMessageText}
        messageText={messageText}
        handleStartRecording={handleStartRecording}
        handleCancelEdit={handleCancelEdit}
        setShowHeaderMenu={setShowHeaderMenu}
      />

      <ChatHeaderMenu
        showHeaderMenu={showHeaderMenu}
        setShowHeaderMenu={setShowHeaderMenu}
        activeConversation={activeConversation}
        isGroupConversation={isGroupConversation}
        handleOpenGroupInfo={handleOpenGroupInfo}
        setShowContactInfo={setShowContactInfo}
        setIsMessageSearchOpen={setIsMessageSearchOpen}
        setMessageSearch={setMessageSearch}
        muteLoading={muteLoading}
        handleToggleMute={handleToggleMute}
        setShowClearChatModal={setShowClearChatModal}
        isSelectedUserBlocked={isSelectedUserBlocked}
        handleToggleBlockUser={handleToggleBlockUser}
      />

      <CallingWindow
        incomingCall={incomingCall}
        activeCall={activeCall}
        callDisplayStatus={callDisplayStatus}
        isGroupCall={isGroupCall}
        activeConversation={activeConversation}
        currentEmployeeId={currentEmployeeId}
        groupParticipants={groupParticipants}
        groupRemoteStreams={groupRemoteStreams}
        localVideoRef={localVideoRef}
        remoteVideoRef={remoteVideoRef}
        remoteAudioRef={remoteAudioRef}
        getConversationDisplayName={getConversationDisplayName}
        handleEndCall={handleEndCall}
        handleRejectCall={handleRejectCall}
        handleAcceptCall={handleAcceptCall}
        handleToggleMic={handleToggleMic}
        handleToggleCamera={handleToggleCamera}
        handleCancelCall={handleCancelCall}
        isMicMuted={isMicMuted}
        isCameraOff={isCameraOff}
      />

      <GroupSettingsModal
        showGroupSettings={showGroupSettings}
        activeConversation={activeConversation}
        handleCloseGroupSettings={handleCloseGroupSettings}
        groupMembers={groupMembers}
        groupName={groupName}
        setGroupName={setGroupName}
        groupImage={groupImage}
        setGroupImage={setGroupImage}
        isCurrentUserGroupAdmin={isCurrentUserGroupAdmin}
        groupMemberActionLoading={groupMemberActionLoading}
        handleUpdateGroup={handleUpdateGroup}
        renderAvatar={renderAvatar}
        currentEmployeeId={currentEmployeeId}
        handleGroupRoleChange={handleGroupRoleChange}
        handleGroupParticipants={handleGroupParticipants}
        safeUsers={safeUsers}
        selectedExistingGroupMembers={selectedExistingGroupMembers}
        setSelectedExistingGroupMembers={setSelectedExistingGroupMembers}
        handleLeaveGroup={handleLeaveGroup}
        handleDeleteGroup={handleDeleteGroup}
      />

      {/* Create Group Modal */}
      <CreateGroupModal
        showCreateGroupModal={showCreateGroupModal}
        handleCloseCreateGroupModal={handleCloseCreateGroupModal}
        groupLoading={groupLoading}
        groupName={groupName}
        setGroupName={setGroupName}
        groupImage={groupImage}
        setGroupImage={setGroupImage}
        safeUsers={safeUsers}
        selectedGroupMembers={selectedGroupMembers}
        setSelectedGroupMembers={setSelectedGroupMembers}
        renderAvatar={renderAvatar}
        handleCreateGroup={handleCreateGroup}
      />

      {/* Forward Message Modal */}
      <ForwardMessageModal
        forwardMessage={forwardMessage}
        forwardLoading={forwardLoading}
        setForwardMessage={setForwardMessage}
        forwardSearch={forwardSearch}
        setForwardSearch={setForwardSearch}
        safeConversations={safeConversations}
        getOtherParticipant={getOtherParticipant}
        getConversationDisplayName={getConversationDisplayName}
        isGroupConversation={isGroupConversation}
        getConversationSubtitle={getConversationSubtitle}
        selectedForwardConversationIds={selectedForwardConversationIds}
        handleForwardRecipientToggle={handleForwardRecipientToggle}
        renderAvatar={renderAvatar}
        handleConfirmForward={handleConfirmForward}
      />

      {/* Message Context Menu */}
      <MessageContextMenu
        contextMenu={contextMenu}
        currentEmployeeId={currentEmployeeId}
        handleToggleMessageSelection={handleToggleMessageSelection}
        closeContextMenu={closeContextMenu}
        setReplyMessage={setReplyMessage}
        reactionPickerMessageId={reactionPickerMessageId}
        setReactionPickerMessageId={setReactionPickerMessageId}
        handleForwardClick={handleForwardClick}
        handlePinMessage={handlePinMessage}
        handleEditClick={handleEditClick}
        handleOpenDeleteOptions={handleOpenDeleteOptions}
      />

      {/* Delete Message Modal */}
      <DeleteMessageModal
        showDeleteOptions={showDeleteOptions}
        deleteTargetMessage={deleteTargetMessage}
        currentEmployeeId={currentEmployeeId}
        handleConfirmDeleteForMe={handleConfirmDeleteForMe}
        handleConfirmDeleteForEveryone={handleConfirmDeleteForEveryone}
        setShowDeleteOptions={setShowDeleteOptions}
        setDeleteTargetMessage={setDeleteTargetMessage}
      />

      {/* Clear Chat Confirmation Modal */}
      <ClearChatConfirmationModal
        showClearChatModal={showClearChatModal}
        setShowClearChatModal={setShowClearChatModal}
        clearChatLoading={clearChatLoading}
        handleClearChat={handleClearChat}
      />

      {/* Bulk Delete Modal */}
      <BulkDeleteModal
        showBulkDeleteOptions={showBulkDeleteOptions}
        selectedMessageIds={selectedMessageIds}
        safeMessages={safeMessages}
        currentEmployeeId={currentEmployeeId}
        bulkDeleteLoading={bulkDeleteLoading}
        CHAT_DELETE_TYPES={CHAT_DELETE_TYPES}
        handleBulkDelete={handleBulkDelete}
        handleCancelSelection={handleCancelSelection}
      />

      {error && (
        <p className="chat-error">
          {typeof error === "string"
            ? error
            : error.message || error.detail || STRINGS.SOMETHING_WENT_WRONG}
        </p>
      )}

      <BulkConversationDeleteModal
        showBulkConversationDelete={showBulkConversationDelete}
        setShowBulkConversationDelete={setShowBulkConversationDelete}
        selectedConversationIds={selectedConversationIds}
        bulkConversationLoading={bulkConversationLoading}
        handleBulkDeleteConversations={handleBulkDeleteConversations}
      />

      {/* Full Screen Image Preview */}
      <ImagePreviewModal
        selectedImageIndex={selectedImageIndex}
        conversationImages={conversationImages}
        getAttachmentUrl={getAttachmentUrl}
        handleCloseImagePreview={handleCloseImagePreview}
        handlePreviousImage={handlePreviousImage}
        handleNextImage={handleNextImage}
      />

      {/* Full Screen Video Preview */}
      <VideoPreviewModal
        selectedVideoAttachment={selectedVideoAttachment}
        handleCloseVideoPreview={handleCloseVideoPreview}
        getAttachmentUrl={getAttachmentUrl}
      />
    </div>
  );
};

export default Messages;
