
const WS_BASE_URL = "ws://192.168.29.93:8000/ws/call/";

let callSocket = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
let intentionalDisconnect = false;

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 2000;

let messageCallback = null;
let statusCallback = null;

// Clear pending reconnection
const clearReconnectTimer = () => {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
};

// WebSocket connection
export const connectCallSocket = (onMessage, onStatusChange) => {
  messageCallback = onMessage;
  statusCallback = onStatusChange;

  intentionalDisconnect = false;

  const token = sessionStorage.getItem("accessToken");

  if (!token) {
    statusCallback?.("unauthenticated");
    return null;
  }

  // Already connected
  if (
    callSocket?.readyState === WebSocket.OPEN ||
    callSocket?.readyState === WebSocket.CONNECTING
  ) {
    return callSocket;
  }

  clearReconnectTimer();

  const socket = new WebSocket(
    `${WS_BASE_URL}?token=${encodeURIComponent(token)}`
  );

  callSocket = socket;

  statusCallback?.(
    reconnectAttempts > 0 ? "reconnecting" : "connecting"
  );

  socket.onopen = () => {
    // Ignore old socket events
    if (callSocket !== socket) return;

    console.log("Calling WebSocket connected");

    reconnectAttempts = 0;
    statusCallback?.("connected");
  };

  socket.onmessage = (event) => {
    if (callSocket !== socket) return;

    try {
      const data = JSON.parse(event.data);

      console.log("Calling WebSocket event:", data);

      messageCallback?.(data);
    } catch (error) {
      console.error("Invalid calling WebSocket message:", error);
    }
  };

  socket.onerror = (error) => {
    if (callSocket !== socket) return;

    console.error("Calling WebSocket error:", error);
    statusCallback?.("error");
  };

  socket.onclose = (event) => {
    console.log(
      "Calling WebSocket disconnected:",
      event.code,
      event.reason
    );

    if (callSocket !== socket) return;

    callSocket = null;

    if (intentionalDisconnect) {
      statusCallback?.("disconnected");
      return;
    }

    // Maximum reconnection attempts
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      console.error("Calling WebSocket reconnection limit reached.");
      statusCallback?.("failed");
      return;
    }

    reconnectAttempts += 1;

    statusCallback?.("reconnecting");

    console.log(
      `Reconnecting calling WebSocket... Attempt ${reconnectAttempts}`
    );

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;

      if (!intentionalDisconnect) {
        connectCallSocket(messageCallback, statusCallback);
      }
    }, RECONNECT_DELAY * reconnectAttempts);
  };

  return socket;
};

// Send WebSocket event
export const sendCallEvent = (payload) => {
  if (!callSocket || callSocket.readyState !== WebSocket.OPEN) {
    console.error("Calling WebSocket is not connected.");
    return false;
  }

  try {
    callSocket.send(JSON.stringify(payload));
    return true;
  } catch (error) {
    console.error("Calling WebSocket send failed:", error);
    return false;
  }
};

// Start audio/video call
export const startCall = (
  conversationId,
  receiverId,
  callType = "audio"
) => {
  return sendCallEvent({
    action: "call",
    conversation_id: conversationId,
    receiver_id: receiverId,
    call_type: callType,
  });
};

// Accept incoming call
export const acceptCall = (callId) => {
  return sendCallEvent({
    action: "accept",
    call_id: callId,
  });
};

// Reject incoming call
export const rejectCall = (callId) => {
  return sendCallEvent({
    action: "reject",
    call_id: callId,
  });
};

// Cancel outgoing call
export const cancelCall = (callId) => {
  return sendCallEvent({
    action: "cancel",
    call_id: callId,
  });
};

// End ongoing call
export const endCall = (callId) => {
  return sendCallEvent({
    action: "end",
    call_id: callId,
  });
};

// WebRTC signaling
export const sendWebRTCSignal = (action, callId, peerId, data) => {
  if (!["offer", "answer", "ice_candidate"].includes(action)) {
    console.error("Invalid WebRTC signaling action:", action);
    return false;
  }

  return sendCallEvent({
    action,
    call_id: callId,
    peer_id: peerId,
    data,
  });
};

// Disconnect WebSocket
export const disconnectCallSocket = () => {
  intentionalDisconnect = true;

  clearReconnectTimer();

  reconnectAttempts = 0;

  if (callSocket) {
    const socket = callSocket;
    callSocket = null;

    socket.close(1000, "Client disconnected");
  }

  statusCallback?.("disconnected");

  messageCallback = null;
  statusCallback = null;
};

// --------------------------------------------------
// GROUP AUDIO / VIDEO CALLING
// --------------------------------------------------

// Start group call
export const startGroupCall = (conversationId, callType = "audio") => {
  return sendCallEvent({
    action: "group_call",
    conversation_id: conversationId,
    call_type: callType,
  });
};

// Accept incoming group call
export const acceptGroupCall = (callId) => {
  return sendCallEvent({
    action: "group_accept",
    call_id: callId,
  });
};

// Reject incoming group call
export const rejectGroupCall = (callId) => {
  return sendCallEvent({
    action: "group_reject",
    call_id: callId,
  });
};

// Leave ongoing group call
export const leaveGroupCall = (callId) => {
  return sendCallEvent({
    action: "group_leave",
    call_id: callId,
  });
};

// End group call for everyone (caller/admin initiates)
export const endGroupCall = (callId) => {
  return sendCallEvent({
    action: "group_end",
    call_id: callId,
  });
};