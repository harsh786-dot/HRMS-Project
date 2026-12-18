import { useCallback, useEffect, useRef, useState } from "react";

import {
  connectCallSocket,
  disconnectCallSocket,
  startCall,
  acceptCall,
  rejectCall,
  cancelCall,
  endCall,
  sendWebRTCSignal,
  startGroupCall,
  acceptGroupCall,
  rejectGroupCall,
  leaveGroupCall,
  endGroupCall,
} from "../services/callService";

const speakCallAnnouncement = (message) => {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const announcement = new SpeechSynthesisUtterance(message);
  announcement.lang = "en-US";
  announcement.rate = 0.9;
  announcement.pitch = 1;
  announcement.volume = 1;

  window.speechSynthesis.speak(announcement);
};

const ICE_SERVERS = [
  {
    urls: "stun:stun.l.google.com:19302",
  },
];

const useChatCalling = ({
  activeConversation,
  isConversationBlocked,
  currentEmployeeId,
  getOtherParticipant,
  isGroupConversation,
}) => {
  // --------------------------------------------------
  // CALLING STATES
  // --------------------------------------------------

  const [callSocketStatus, setCallSocketStatus] = useState("disconnected");
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [callError, setCallError] = useState("");
  const [callDisplayStatus, setCallDisplayStatus] = useState("");
  const [callNotification, setCallNotification] = useState(null);

  const notificationTimerRef = useRef(null);

  const showCallNotification = useCallback((title, message, type = "info") => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
    }

    setCallNotification({
      id: Date.now(),
      title,
      message,
      type,
    });

    notificationTimerRef.current = setTimeout(() => {
      setCallNotification(null);
      notificationTimerRef.current = null;
    }, 5000);
  }, []);

  const dismissCallNotification = useCallback(() => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
      notificationTimerRef.current = null;
    }

    setCallNotification(null);
  }, []);

  const activeCallRef = useRef(null);
  const incomingCallRef = useRef(null);

  activeCallRef.current = activeCall;
  incomingCallRef.current = incomingCall;

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const peerConnectionRef = useRef(null);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);

  // --------------------------------------------------
  // MEDIA REFS
  // --------------------------------------------------

  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);

  const localMediaRequestQueueRef = useRef(Promise.resolve());
  const localMediaPromiseRef = useRef(null);

  const pendingIceCandidatesRef = useRef([]);

  // --------------------------------------------------
  // CALLING REFS
  // --------------------------------------------------

  const createCallOfferRef = useRef(null);
  const createCallAnswerRef = useRef(null);
  const cleanupWebRTCRef = useRef(null);

  // --------------------------------------------------
  // RINGTONE REFS
  // --------------------------------------------------

  const incomingRingtoneRef = useRef(null);
  const outgoingRingtoneRef = useRef(null);
  const ringtoneUnlockedRef = useRef(false);

  // --------------------------------------------------
  // GROUP CALL STATES
  // --------------------------------------------------

  const [groupParticipants, setGroupParticipants] = useState([]);
  const [groupRemoteStreams, setGroupRemoteStreams] = useState([]);
  const [isGroupCall, setIsGroupCall] = useState(false);

  const groupPeerConnectionsRef = useRef({});
  const groupRemoteStreamsRef = useRef({});
  const groupParticipantsRef = useRef([]);

  const isGroupCallRef = useRef(false);
  const groupPendingIceCandidatesRef = useRef({});

  const createGroupOfferRef = useRef(null);
  const createGroupAnswerRef = useRef(null);

  const currentEmployeeIdRef = useRef(currentEmployeeId);
  const conversationParticipantsRef = useRef(
    activeConversation?.participants || [],
  );

  currentEmployeeIdRef.current = currentEmployeeId;
  conversationParticipantsRef.current = activeConversation?.participants || [];

  // --------------------------------------------------
  // MIC AND CAMERA
  // --------------------------------------------------

  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  // --------------------------------------------------
  // GROUP PARTICIPANT NAME HELPERS
  // --------------------------------------------------

  const getParticipantId = useCallback((person) => {
    return (
      person?.employee_id ||
      person?.employee?.id ||
      person?.participant_id ||
      person?.user_id ||
      person?.id
    );
  }, []);

  const findConversationParticipant = useCallback(
    (participantId) => {
      return conversationParticipantsRef.current.find((person) => {
        return String(getParticipantId(person)) === String(participantId);
      });
    },
    [getParticipantId],
  );

  const getParticipantName = useCallback(
    (person, participantId) => {
      const matchedParticipant = findConversationParticipant(participantId);

      return (
        person?.employee_name ||
        person?.participant_name ||
        person?.employee?.name ||
        person?.name ||
        person?.full_name ||
        matchedParticipant?.employee_name ||
        matchedParticipant?.employee?.name ||
        matchedParticipant?.name ||
        matchedParticipant?.full_name ||
        "Participant"
      );
    },
    [findConversationParticipant],
  );

  const buildGroupParticipants = useCallback(
    (data) => {
      const participants = [];

      const callerId = data.caller_id;

      if (callerId != null) {
        const callerMember = findConversationParticipant(callerId);

        const callerName =
          data.caller_name || getParticipantName(callerMember, callerId);

        participants.push({
          employee_id: callerId,
          employee_name: callerName,
          name: callerName,
          status: "ACCEPTED",
        });
      }

      (data.participants || []).forEach((person) => {
        const participantId = getParticipantId(person);

        if (participantId == null) return;

        const participantName = getParticipantName(person, participantId);

        participants.push({
          ...person,
          employee_id: participantId,
          employee_name: participantName,
          name: participantName,
          status: person.status || person.participant_status || "INVITED",
        });
      });

      const myId = currentEmployeeIdRef.current;

      if (
        myId != null &&
        !participants.some(
          (person) => String(person.employee_id) === String(myId),
        )
      ) {
        const currentMember = findConversationParticipant(myId);

        const currentName = getParticipantName(currentMember, myId);

        participants.push({
          employee_id: myId,
          employee_name: currentName,
          name: currentName,
          status: "INVITED",
        });
      }

      return [
        ...new Map(
          participants
            .filter((person) => person.employee_id != null)
            .map((person) => [String(person.employee_id), person]),
        ).values(),
      ];
    },
    [findConversationParticipant, getParticipantId, getParticipantName],
  );

  // --------------------------------------------------
  // ONE-TO-ONE WEBRTC CLEANUP
  // --------------------------------------------------

  const cleanupWebRTC = useCallback(() => {
    const peerConnection = peerConnectionRef.current;

    if (peerConnection) {
      peerConnection.ontrack = null;
      peerConnection.onicecandidate = null;
      peerConnection.onconnectionstatechange = null;
      peerConnection.close();

      peerConnectionRef.current = null;
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());

      localStreamRef.current = null;
    }

    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach((track) => track.stop());

      remoteStreamRef.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }

    setLocalStream(null);
    setRemoteStream(null);

    setIsMicMuted(false);
    setIsCameraOff(false);

    pendingIceCandidatesRef.current = [];
  }, []);

  cleanupWebRTCRef.current = cleanupWebRTC;

  // --------------------------------------------------
  // GROUP WEBRTC CLEANUP
  // --------------------------------------------------

  const cleanupGroupWebRTC = useCallback(() => {
    Object.values(groupPeerConnectionsRef.current).forEach((pc) => {
      if (!pc) return;

      pc.ontrack = null;
      pc.onicecandidate = null;
      pc.onconnectionstatechange = null;

      pc.close();
    });

    groupPeerConnectionsRef.current = {};
    groupRemoteStreamsRef.current = {};
    groupPendingIceCandidatesRef.current = {};

    groupParticipantsRef.current = [];

    setGroupRemoteStreams([]);
    setGroupParticipants([]);

    isGroupCallRef.current = false;
    setIsGroupCall(false);
  }, []);

  // --------------------------------------------------
  // RINGTONE INITIALIZATION
  // --------------------------------------------------

  useEffect(() => {
    const incomingAudio = new Audio("/sounds/incoming-call.mp3");

    const outgoingAudio = new Audio("/sounds/outgoing-call.mp3");

    incomingAudio.loop = true;
    outgoingAudio.loop = true;

    incomingAudio.preload = "auto";
    outgoingAudio.preload = "auto";

    incomingRingtoneRef.current = incomingAudio;
    outgoingRingtoneRef.current = outgoingAudio;

    const unlockAudio = () => {
      if (ringtoneUnlockedRef.current) return;

      ringtoneUnlockedRef.current = true;

      [incomingAudio, outgoingAudio].forEach((audio) => {
        audio
          .play()
          .then(() => {
            audio.pause();
            audio.currentTime = 0;
          })
          .catch(() => {});
      });
    };

    document.addEventListener("click", unlockAudio);
    document.addEventListener("keydown", unlockAudio);

    return () => {
      document.removeEventListener("click", unlockAudio);
      document.removeEventListener("keydown", unlockAudio);

      incomingAudio.pause();
      outgoingAudio.pause();

      incomingAudio.currentTime = 0;
      outgoingAudio.currentTime = 0;

      incomingRingtoneRef.current = null;
      outgoingRingtoneRef.current = null;
    };
  }, []);

  // --------------------------------------------------
  // RINGTONE PLAYBACK
  // --------------------------------------------------

  useEffect(() => {
    const incomingAudio = incomingRingtoneRef.current;
    const outgoingAudio = outgoingRingtoneRef.current;

    if (!incomingAudio || !outgoingAudio) return;

    const stopRingtones = () => {
      incomingAudio.pause();
      outgoingAudio.pause();

      incomingAudio.currentTime = 0;
      outgoingAudio.currentTime = 0;
    };

    if (incomingCall) {
      outgoingAudio.pause();
      outgoingAudio.currentTime = 0;

      incomingAudio.play().catch((error) => {
        console.log("Incoming ringtone playback:", error);
      });

      return stopRingtones;
    }

    if (activeCall?.status === "RINGING") {
      incomingAudio.pause();
      incomingAudio.currentTime = 0;

      outgoingAudio.play().catch((error) => {
        console.log("Outgoing ringtone playback:", error);
      });

      return stopRingtones;
    }

    stopRingtones();

    return stopRingtones;
  }, [incomingCall, activeCall]);

  // --------------------------------------------------
  // GET MICROPHONE AND CAMERA
  // --------------------------------------------------

  const startLocalMedia = useCallback(async (callType) => {
    if (localMediaPromiseRef.current) {
      console.log("Waiting for existing media request.");

      return localMediaPromiseRef.current;
    }

    const acquireMedia = async () => {
      if (
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        setCallError(
          window.isSecureContext
            ? "Your browser does not support camera/microphone access."
            : "Camera and microphone require HTTPS or localhost.",
        );

        return null;
      }

      const existingStream = localStreamRef.current;

      if (existingStream) {
        const hasAudio = existingStream
          .getAudioTracks()
          .some((track) => track.readyState === "live");

        const hasVideo =
          callType !== "video" ||
          existingStream
            .getVideoTracks()
            .some((track) => track.readyState === "live");

        if (hasAudio && hasVideo) {
          console.log("Reusing existing local media stream.");

          setLocalStream(existingStream);

          return existingStream;
        }

        existingStream.getTracks().forEach((track) => track.stop());

        localStreamRef.current = null;
        setLocalStream(null);
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: callType === "video",
        });

        localStreamRef.current = stream;

        setLocalStream(stream);
        setCallError("");

        console.log("Local media acquired:", {
          audio: stream.getAudioTracks().length,
          video: stream.getVideoTracks().length,
          settings: stream.getTracks().map((track) => track.getSettings()),
        });

        return stream;
      } catch (error) {
        console.error("Media access failed:", error);

        let message = "Unable to access microphone or camera.";

        switch (error.name) {
          case "NotAllowedError":
          case "PermissionDeniedError":
            message = "Please allow camera and microphone permissions.";
            break;

          case "NotFoundError":
            message = "Camera or microphone device not found.";
            break;

          case "NotReadableError":
          case "TrackStartError":
            message =
              "Camera or microphone is already being used by another application or browser. Close the other browser's call and retry.";
            break;

          case "OverconstrainedError":
            message = "Your camera does not support the requested settings.";
            break;

          case "SecurityError":
            message =
              "Camera and microphone require a secure HTTPS connection.";
            break;

          default:
            message = error.message || message;
        }

        setCallError(message);

        return null;
      }
    };

    const request = localMediaRequestQueueRef.current.then(
      acquireMedia,
      acquireMedia,
    );

    localMediaRequestQueueRef.current = request.then(
      () => undefined,
      () => undefined,
    );

    localMediaPromiseRef.current = request;

    try {
      return await request;
    } finally {
      if (localMediaPromiseRef.current === request) {
        localMediaPromiseRef.current = null;
      }
    }
  }, []);

  // --------------------------------------------------
  // CREATE ONE-TO-ONE PEER CONNECTION
  // --------------------------------------------------

  const createPeerConnection = useCallback((callId, peerId) => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    const peerConnection = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
    });

    peerConnection.onicecandidate = (event) => {
      if (!event.candidate) return;

      sendWebRTCSignal(
        "ice_candidate",
        callId,
        peerId,
        event.candidate.toJSON(),
      );
    };

    peerConnection.ontrack = (event) => {
      const stream = event.streams?.[0];

      if (stream) {
        remoteStreamRef.current = stream;
        setRemoteStream(stream);
      }
    };

    peerConnection.onconnectionstatechange = () => {
      const state = peerConnection.connectionState;

      console.log("WebRTC connection state:", state);

      switch (state) {
        case "new":
        case "connecting":
          setCallDisplayStatus("connecting");
          break;

        case "connected":
          setCallDisplayStatus("connected");
          setCallError("");
          break;

        case "disconnected":
          setCallDisplayStatus("reconnecting");
          break;

        case "failed":
          setCallDisplayStatus("failed");
          setCallError("Call connection failed. Please try again.");
          break;

        default:
          break;
      }
    };

    peerConnectionRef.current = peerConnection;

    return peerConnection;
  }, []);

  // --------------------------------------------------
  // CREATE GROUP PEER CONNECTION
  // --------------------------------------------------

  const createGroupPeerConnection = useCallback((callId, peerId) => {
    const key = String(peerId);

    if (groupPeerConnectionsRef.current[key]) {
      return groupPeerConnectionsRef.current[key];
    }

    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
    });

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;

      sendWebRTCSignal(
        "ice_candidate",
        callId,
        peerId,
        event.candidate.toJSON(),
      );
    };

    pc.ontrack = (event) => {
      console.log("REMOTE STREAM PEER ID:", peerId);

      let stream = event.streams?.[0];

      if (!stream) {
        stream = groupRemoteStreamsRef.current[key] || new MediaStream();

        stream.addTrack(event.track);
      }

      groupRemoteStreamsRef.current[key] = stream;

      setGroupRemoteStreams((previous) => {
        const filtered = previous.filter((item) => String(item.peerId) !== key);

        return [...filtered, { peerId, stream }];
      });
    };

    pc.onconnectionstatechange = () => {
      const states = Object.values(groupPeerConnectionsRef.current).map(
        (connection) => connection.connectionState,
      );

      console.log(`Group peer ${peerId} connection:`, pc.connectionState);

      if (states.includes("connected")) {
        setCallDisplayStatus("connected");
        setCallError("");
      } else if (states.includes("connecting") || states.includes("new")) {
        setCallDisplayStatus("connecting");
      } else if (states.includes("disconnected")) {
        setCallDisplayStatus("reconnecting");
      } else if (
        states.length > 0 &&
        states.every((state) => state === "failed" || state === "closed")
      ) {
        setCallDisplayStatus("failed");
        setCallError("Group call connection failed.");
      }

      if (pc.connectionState === "failed" || pc.connectionState === "closed") {
        delete groupPeerConnectionsRef.current[key];
        delete groupRemoteStreamsRef.current[key];

        setGroupRemoteStreams((previous) =>
          previous.filter((item) => String(item.peerId) !== key),
        );
      }
    };

    groupPeerConnectionsRef.current[key] = pc;

    return pc;
  }, []);

  // --------------------------------------------------
  // CREATE GROUP OFFER
  // --------------------------------------------------

  const createGroupOffer = useCallback(
    async (callId, peerId) => {
      try {
        const stream = await startLocalMedia(
          activeCallRef.current?.callType || "audio",
        );

        if (!stream) {
          setCallError("Unable to access microphone or camera.");

          return;
        }

        const pc = createGroupPeerConnection(callId, peerId);

        if (pc.signalingState === "closed") return;

        if (pc.getSenders().length === 0) {
          stream.getTracks().forEach((track) => {
            pc.addTrack(track, stream);
          });
        }

        const offer = await pc.createOffer();

        await pc.setLocalDescription(offer);

        sendWebRTCSignal("offer", callId, peerId, pc.localDescription.toJSON());

        console.log("Group offer sent to:", peerId);
      } catch (error) {
        console.error("Group offer error:", error);

        setCallError("Unable to connect group participant.");
      }
    },
    [startLocalMedia, createGroupPeerConnection],
  );

  // --------------------------------------------------
  // CREATE GROUP ANSWER
  // --------------------------------------------------

  const createGroupAnswer = useCallback(
    async (data) => {
      try {
        const callId = data.call_id;
        const peerId = data.sender_id;
        const key = String(peerId);

        const stream = await startLocalMedia(
          activeCallRef.current?.callType || "audio",
        );

        if (!stream) {
          setCallError("Unable to access microphone or camera.");

          return;
        }

        const pc = createGroupPeerConnection(callId, peerId);

        if (pc.signalingState === "closed") return;

        if (pc.getSenders().length === 0) {
          stream.getTracks().forEach((track) => {
            pc.addTrack(track, stream);
          });
        }

        await pc.setRemoteDescription(new RTCSessionDescription(data.data));

        const pending = groupPendingIceCandidatesRef.current[key] || [];

        for (const candidate of pending) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }

        delete groupPendingIceCandidatesRef.current[key];

        const answer = await pc.createAnswer();

        await pc.setLocalDescription(answer);

        sendWebRTCSignal(
          "answer",
          callId,
          peerId,
          pc.localDescription.toJSON(),
        );

        console.log("Group answer sent to:", peerId);
      } catch (error) {
        console.error("Group answer error:", error);

        setCallError("Unable to answer group call.");
      }
    },
    [startLocalMedia, createGroupPeerConnection],
  );

  createGroupOfferRef.current = createGroupOffer;
  createGroupAnswerRef.current = createGroupAnswer;

  // --------------------------------------------------
  // CREATE ONE-TO-ONE OFFER
  // --------------------------------------------------

  const createCallOffer = useCallback(
    async (call) => {
      try {
        const stream = await startLocalMedia(call.callType);

        if (!stream) {
          endCall(call.callId);
          cleanupWebRTCRef.current?.();
          setActiveCall(null);
          return;
        }

        const peerConnection = createPeerConnection(call.callId, call.peerId);

        stream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, stream);
        });

        const offer = await peerConnection.createOffer();

        await peerConnection.setLocalDescription(offer);

        sendWebRTCSignal(
          "offer",
          call.callId,
          call.peerId,
          peerConnection.localDescription.toJSON(),
        );

        console.log("WebRTC offer sent successfully");
      } catch (error) {
        console.error("Create offer error:", error);

        setCallDisplayStatus("failed");
        setCallError("Unable to start the call.");
      }
    },
    [startLocalMedia, createPeerConnection],
  );

  // --------------------------------------------------
  // CREATE ONE-TO-ONE ANSWER
  // --------------------------------------------------

  const createCallAnswer = useCallback(
    async (data) => {
      try {
        const callId = data.call_id;
        const peerId = data.sender_id;

        const stream = await startLocalMedia(
          activeCallRef.current?.callType || "audio",
        );

        if (!stream) {
          endCall(callId);
          cleanupWebRTCRef.current?.();
          setActiveCall(null);
          return;
        }

        const peerConnection = createPeerConnection(callId, peerId);

        stream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, stream);
        });

        await peerConnection.setRemoteDescription(
          new RTCSessionDescription(data.data),
        );

        for (const candidate of pendingIceCandidatesRef.current) {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        }

        pendingIceCandidatesRef.current = [];

        const answer = await peerConnection.createAnswer();

        await peerConnection.setLocalDescription(answer);

        sendWebRTCSignal(
          "answer",
          callId,
          peerId,
          peerConnection.localDescription.toJSON(),
        );

        console.log("WebRTC answer sent successfully");
      } catch (error) {
        console.error("Create answer error:", error);

        setCallDisplayStatus("failed");
        setCallError("Unable to connect the call.");
      }
    },
    [startLocalMedia, createPeerConnection],
  );

  createCallOfferRef.current = createCallOffer;
  createCallAnswerRef.current = createCallAnswer;

  // --------------------------------------------------
  // UPDATE GROUP PARTICIPANT STATUS
  // --------------------------------------------------

  const updateGroupParticipantStatus = useCallback(
    (participantId, participantStatus) => {
      const key = String(participantId);

      if (["LEFT", "REJECTED", "MISSED"].includes(participantStatus)) {
        const pc = groupPeerConnectionsRef.current[key];

        if (pc) {
          pc.ontrack = null;
          pc.onicecandidate = null;
          pc.onconnectionstatechange = null;

          pc.close();

          delete groupPeerConnectionsRef.current[key];
        }

        const stream = groupRemoteStreamsRef.current[key];

        if (stream) {
          stream.getTracks().forEach((track) => {
            track.stop();
          });
        }

        delete groupRemoteStreamsRef.current[key];
        delete groupPendingIceCandidatesRef.current[key];

        setGroupRemoteStreams((previous) =>
          previous.filter((item) => String(item.peerId) !== key),
        );
      }

      setGroupParticipants((previous) => {
        const existing = previous.find(
          (person) => String(person.employee_id || person.id) === key,
        );

        let updated;

        if (existing) {
          updated = previous.map((person) =>
            String(person.employee_id || person.id) === key
              ? {
                  ...person,
                  status: participantStatus,
                }
              : person,
          );
        } else {
          const matchedParticipant = findConversationParticipant(participantId);

          const name = getParticipantName(matchedParticipant, participantId);

          updated = [
            ...previous,
            {
              employee_id: participantId,
              employee_name: name,
              name,
              status: participantStatus,
            },
          ];
        }

        groupParticipantsRef.current = updated;

        return updated;
      });
    },
    [findConversationParticipant, getParticipantName],
  );

  // --------------------------------------------------
  // CALLING WEBSOCKET CONNECTION
  // --------------------------------------------------

  useEffect(() => {
    connectCallSocket(
      async (data) => {
        switch (data.action) {
          // ------------------------------------------
          // ONE-TO-ONE INCOMING CALL
          // ------------------------------------------

          case "incoming_call": {
            console.log("Incoming call:", data);

            setIncomingCall(data);
            setCallDisplayStatus("ringing");
            setCallError("");
            showCallNotification(
              "Incoming call",
              `${data.caller_name || "Someone"} is calling you.`,
              "incoming",
            );

            break;
          }

          // ------------------------------------------
          // GROUP INCOMING CALL
          // ------------------------------------------

          case "incoming_group_call": {
            console.log("Incoming group call:", data);

            const participants = buildGroupParticipants(data);

            setGroupParticipants(participants);
            groupParticipantsRef.current = participants;

            setIncomingCall({
              ...data,
              is_group_call: true,
            });

            setCallDisplayStatus("ringing");
            setCallError("");
            showCallNotification(
              "Incoming group call",
              `${data.conversation_name || "Group"} is calling you.`,
              "incoming",
            );

            break;
          }

          // ------------------------------------------
          // GROUP CALL STARTED
          // ------------------------------------------

          case "group_call_started": {
            console.log("Group call started:", data);

            setIsGroupCall(true);
            isGroupCallRef.current = true;

            const participants = buildGroupParticipants(data);

            setGroupParticipants(participants);
            groupParticipantsRef.current = participants;

            setActiveCall({
              callId: data.call_id,
              callType: data.call_type,
              status: data.status || "RINGING",
              role: "caller",
              isGroup: true,
              conversationId: data.conversation_id,
              groupName: data.conversation_name,
            });

            setCallDisplayStatus("ringing");
            setCallError("");

            break;
          }

          // ------------------------------------------
          // GROUP PARTICIPANT UPDATE
          // ------------------------------------------

          case "group_participant_update": {
            console.log("Group participant update:", data);

            const participantId =
              data.employee_id || data.participant_id || data.user_id;

            const participantStatus = String(
              data.status || data.participant_status || "",
            ).toUpperCase();

            if (participantId == null) break;

            const currentCall = activeCallRef.current;

            if (
              currentCall?.callId &&
              String(currentCall.callId) !== String(data.call_id)
            ) {
              break;
            }

            updateGroupParticipantStatus(participantId, participantStatus);

            if (
              participantStatus === "ACCEPTED" &&
              isGroupCallRef.current &&
              String(activeCallRef.current?.callId) === String(data.call_id) &&
              String(participantId) !== String(currentEmployeeIdRef.current)
            ) {
              await createGroupOfferRef.current?.(data.call_id, participantId);
            }

            const updatedParticipants = groupParticipantsRef.current;

            const allResponded =
              updatedParticipants.length > 0 &&
              updatedParticipants.every((person) =>
                ["ACCEPTED", "LEFT", "REJECTED", "MISSED"].includes(
                  String(person.status || "").toUpperCase(),
                ),
              );

            if (allResponded) {
              setActiveCall((previous) => {
                if (
                  !previous?.isGroup ||
                  String(previous.callId) !== String(data.call_id)
                ) {
                  return previous;
                }

                return {
                  ...previous,
                  status: "ACCEPTED",
                };
              });
            }

            break;
          }

          // ------------------------------------------
          // GROUP CALL ENDED
          // ------------------------------------------

          case "group_call_ended": {
            console.log("Group call ended:", data);

            const isSameActive =
              String(activeCallRef.current?.callId) === String(data.call_id);

            const isSameIncoming =
              String(incomingCallRef.current?.call_id) === String(data.call_id);

            if (isSameActive || isSameIncoming) {
              setCallDisplayStatus("ended");

              showCallNotification(
                "Group call ended",
                "The group call has been ended.",
                "info",
              );

              cleanupGroupWebRTC();
              cleanupWebRTCRef.current?.();

              setActiveCall(null);
              setIncomingCall(null);
              setCallError("");
            }

            break;
          }
          // ------------------------------------------
          // USER BUSY
          // ------------------------------------------

          case "call_busy": {
            console.log("Receiver is busy:", data);

            const isSameActive =
              String(activeCallRef.current?.callId) === String(data.call_id);

            const isSameIncoming =
              String(incomingCallRef.current?.call_id) === String(data.call_id);

            if (isSameActive || isSameIncoming) {
              setCallDisplayStatus("busy");

              cleanupWebRTCRef.current?.();

              setActiveCall(null);
              setIncomingCall(null);
              setCallError("");

              speakCallAnnouncement(
                "The person you are calling is currently busy. Please try again later.",
              );
              showCallNotification(
                "User is busy",
                "The person you are calling is currently busy. Please try again later.",
                "warning",
              );
            }

            break;
          }

          // ------------------------------------------
          // OUTGOING ONE-TO-ONE CALL
          // ------------------------------------------

          case "calling": {
            console.log("Outgoing call started:", data);

            setActiveCall({
              callId: data.call_id,
              peerId: data.receiver_id,
              callType: data.call_type,
              status: "RINGING",
              role: "caller",
            });

            setCallDisplayStatus("ringing");
            setCallError("");

            break;
          }

          // ------------------------------------------
          // ONE-TO-ONE CALL ACCEPTED
          // ------------------------------------------

          case "call_accepted": {
            const currentCall = activeCallRef.current;

            if (
              !currentCall ||
              String(currentCall.callId) !== String(data.call_id)
            ) {
              break;
            }

            setCallDisplayStatus("connecting");

            setActiveCall((previous) => {
              if (
                !previous ||
                String(previous.callId) !== String(data.call_id)
              ) {
                return previous;
              }

              return {
                ...previous,
                status: "ACCEPTED",
              };
            });

            if (currentCall.role === "caller") {
              await createCallOfferRef.current?.(currentCall);
            }

            break;
          }

          // ------------------------------------------
          // WEBRTC OFFER
          // ------------------------------------------

          case "offer": {
            if (isGroupCallRef.current) {
              await createGroupAnswerRef.current?.(data);
            } else if (activeCallRef.current?.role === "receiver") {
              await createCallAnswerRef.current?.(data);
            }

            break;
          }

          // ------------------------------------------
          // WEBRTC ANSWER
          // ------------------------------------------

          case "answer": {
            if (isGroupCallRef.current) {
              const key = String(data.sender_id);
              const pc = groupPeerConnectionsRef.current[key];

              if (
                pc &&
                !pc.remoteDescription &&
                pc.signalingState !== "closed"
              ) {
                await pc.setRemoteDescription(
                  new RTCSessionDescription(data.data),
                );

                const pending = groupPendingIceCandidatesRef.current[key] || [];

                for (const candidate of pending) {
                  await pc.addIceCandidate(new RTCIceCandidate(candidate));
                }

                delete groupPendingIceCandidatesRef.current[key];
              }

              break;
            }

            const currentCall = activeCallRef.current;

            if (
              !currentCall ||
              String(currentCall.callId) !== String(data.call_id)
            ) {
              break;
            }

            const peerConnection = peerConnectionRef.current;

            if (
              peerConnection &&
              !peerConnection.remoteDescription &&
              peerConnection.signalingState !== "closed"
            ) {
              await peerConnection.setRemoteDescription(
                new RTCSessionDescription(data.data),
              );

              for (const candidate of pendingIceCandidatesRef.current) {
                await peerConnection.addIceCandidate(
                  new RTCIceCandidate(candidate),
                );
              }

              pendingIceCandidatesRef.current = [];
            }

            break;
          }

          // ------------------------------------------
          // ICE CANDIDATE
          // ------------------------------------------

          case "ice_candidate": {
            if (isGroupCallRef.current) {
              const key = String(data.sender_id);
              const pc = groupPeerConnectionsRef.current[key];

              if (
                !pc ||
                !pc.remoteDescription ||
                pc.signalingState === "closed"
              ) {
                if (!groupPendingIceCandidatesRef.current[key]) {
                  groupPendingIceCandidatesRef.current[key] = [];
                }

                groupPendingIceCandidatesRef.current[key].push(data.data);
              } else {
                await pc.addIceCandidate(new RTCIceCandidate(data.data));
              }

              break;
            }

            const currentCall = activeCallRef.current;

            if (
              !currentCall ||
              String(currentCall.callId) !== String(data.call_id)
            ) {
              break;
            }

            const peerConnection = peerConnectionRef.current;

            if (
              !peerConnection ||
              !peerConnection.remoteDescription ||
              peerConnection.signalingState === "closed"
            ) {
              pendingIceCandidatesRef.current.push(data.data);
            } else {
              await peerConnection.addIceCandidate(
                new RTCIceCandidate(data.data),
              );
            }

            break;
          }

          // ------------------------------------------
          // CALL REJECTED
          // ------------------------------------------

          case "call_rejected": {
            const currentCall = activeCallRef.current;

            const isSameActive =
              String(currentCall?.callId) === String(data.call_id);

            const isSameIncoming =
              String(incomingCallRef.current?.call_id) === String(data.call_id);

            if (isSameActive || isSameIncoming) {
              const wasCaller = isSameActive && currentCall?.role === "caller";

              setCallDisplayStatus("declined");

              cleanupWebRTCRef.current?.();

              setActiveCall(null);
              setIncomingCall(null);
              setCallError("");

              if (wasCaller) {
                speakCallAnnouncement(
                  "The person you are calling declined your call.",
                );
                showCallNotification(
                  "Call declined",
                  "The person you are calling declined your call.",
                  "warning",
                );
              }
            }

            break;
          }

          // ------------------------------------------
          // CALL CANCELLED
          // ------------------------------------------

          case "call_cancelled": {
            const isSameActive =
              String(activeCallRef.current?.callId) === String(data.call_id);

            const isSameIncoming =
              String(incomingCallRef.current?.call_id) === String(data.call_id);

            if (isSameActive || isSameIncoming) {
              setCallDisplayStatus("cancelled");

              cleanupWebRTCRef.current?.();

              setActiveCall((previous) =>
                String(previous?.callId) === String(data.call_id)
                  ? null
                  : previous,
              );

              setIncomingCall((previous) =>
                String(previous?.call_id) === String(data.call_id)
                  ? null
                  : previous,
              );

              setCallError("");
            }

            break;
          }

          // ------------------------------------------
          // CALL MISSED
          // ------------------------------------------

          case "call_missed": {
            const currentActive = activeCallRef.current;
            const currentIncoming = incomingCallRef.current;

            const isCallerCall =
              currentActive &&
              String(currentActive.callId) === String(data.call_id) &&
              currentActive.role === "caller";

            const isIncomingCall =
              currentIncoming &&
              String(currentIncoming.call_id) === String(data.call_id);

            if (isCallerCall || isIncomingCall) {
              setCallDisplayStatus("missed");

              cleanupWebRTCRef.current?.();

              if (isCallerCall) {
                setActiveCall(null);

                speakCallAnnouncement(
                  "The person you are calling is not answering. Please try again later.",
                );
                showCallNotification(
                  "No answer",
                  "The person you are calling is not answering.",
                  "warning",
                );
              }

              if (isIncomingCall) {
                setIncomingCall(null);
              }

              setCallError("");
            }

            break;
          }

          // ------------------------------------------
          // CALL ENDED
          // ------------------------------------------

          case "call_ended": {
            const currentCall = activeCallRef.current;

            const isSameActive =
              String(currentCall?.callId) === String(data.call_id);

            const isSameIncoming =
              String(incomingCallRef.current?.call_id) === String(data.call_id);

            if (isSameActive || isSameIncoming) {
              setCallDisplayStatus("ended");
              showCallNotification(
                "Call ended",
                "The call has been ended.",
                "info",
              );

              cleanupWebRTCRef.current?.();

              setActiveCall(null);
              setIncomingCall(null);
              setCallError("");
            }

            break;
          }

          // ------------------------------------------
          // ERROR
          // ------------------------------------------

          case "error": {
            console.error(
              "FULL CALL ERROR RESPONSE:",
              JSON.stringify(data, null, 2),
            );

            setCallError(
              data.message || data.error || data.detail || "Calling error",
            );

            break;
          }

          default:
            console.log("Calling event:", data);
        }
      },
      (status) => {
        console.log("Calling socket status:", status);
        setCallSocketStatus(status);
      },
    );

    return () => {
      disconnectCallSocket();
    };
  }, [
    buildGroupParticipants,
    cleanupGroupWebRTC,
    findConversationParticipant,
    getParticipantName,
    updateGroupParticipantStatus,
    showCallNotification,
  ]);

  // --------------------------------------------------
  // ATTACH LOCAL VIDEO STREAM
  // --------------------------------------------------

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream || null;
    }
  }, [localStream]);

  // --------------------------------------------------
  // ATTACH REMOTE VIDEO STREAM
  // --------------------------------------------------

  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream || null;
    }
  }, [remoteStream]);

  // --------------------------------------------------
  // ATTACH REMOTE AUDIO STREAM
  // --------------------------------------------------

  useEffect(() => {
    if (!remoteAudioRef.current) return;

    remoteAudioRef.current.srcObject = remoteStream || null;

    if (remoteStream) {
      remoteAudioRef.current.play().catch((error) => {
        console.log("Remote audio playback:", error);
      });
    }
  }, [remoteStream]);

  // --------------------------------------------------
  // START AUDIO / VIDEO CALL
  // --------------------------------------------------

  const handleStartCall = useCallback(
    (callType) => {
      if (!activeConversation?.id) {
        alert("Unable to identify conversation.");
        return;
      }

      if (isConversationBlocked) {
        alert("Calling is not available for this conversation.");
        return;
      }

      if (callSocketStatus !== "connected") {
        alert("Calling connection is not ready. Please try again.");
        return;
      }

      if (activeCallRef.current || incomingCallRef.current) {
        alert("Another call is already active.");
        return;
      }

      setCallError("");
      setCallDisplayStatus("calling");

      if (isGroupConversation(activeConversation)) {
        console.log("START GROUP CALL:", {
          conversationId: activeConversation.id,
          participants: activeConversation.participants,
          currentEmployeeId,
          callType,
        });

        const sent = startGroupCall(activeConversation.id, callType);

        if (!sent) {
          setCallDisplayStatus("");
          setCallError(
            "Unable to start group call. WebSocket is not connected.",
          );

          return;
        }

        setIsGroupCall(true);
        isGroupCallRef.current = true;

        return;
      }

      const receiver = getOtherParticipant(activeConversation);

      if (!receiver?.id) {
        setCallDisplayStatus("");
        alert("Unable to identify the receiver.");
        return;
      }

      const sent = startCall(activeConversation.id, receiver.id, callType);

      if (!sent) {
        setCallDisplayStatus("");
        setCallError("Unable to send call request.");
      }
    },
    [
      activeConversation,
      isConversationBlocked,
      callSocketStatus,
      isGroupConversation,
      currentEmployeeId,
      getOtherParticipant,
    ],
  );

  // --------------------------------------------------
  // ACCEPT CALL
  // --------------------------------------------------

  const handleAcceptCall = useCallback(() => {
    const call = incomingCallRef.current;

    if (!call?.call_id) return;

    if (call.is_group_call) {
      const sent = acceptGroupCall(call.call_id);

      if (!sent) {
        setCallError("Unable to accept group call.");
        return;
      }

      setIsGroupCall(true);
      isGroupCallRef.current = true;

      setCallDisplayStatus("connecting");

      setActiveCall({
        callId: call.call_id,
        callType: call.call_type,
        status: "ACCEPTED",
        role: "receiver",
        isGroup: true,
        conversationId: call.conversation_id,
        groupName: call.conversation_name || call.group_name || "Group Call",
      });

      setIncomingCall(null);

      setIsMicMuted(false);
      setIsCameraOff(false);

      return;
    }

    const sent = acceptCall(call.call_id);

    if (!sent) {
      setCallError("Unable to accept call.");
      return;
    }

    setIsMicMuted(false);
    setCallDisplayStatus("connecting");
    setIsCameraOff(false);

    setActiveCall({
      callId: call.call_id,
      peerId: call.caller_id,
      callType: call.call_type,
      status: "ACCEPTED",
      role: "receiver",
    });

    setIncomingCall(null);
  }, []);

  // --------------------------------------------------
  // TOGGLE MICROPHONE
  // --------------------------------------------------

  const handleToggleMic = useCallback(() => {
    const stream = localStreamRef.current;

    if (!stream) return;

    const audioTracks = stream.getAudioTracks();

    if (!audioTracks.length) return;

    const nextMutedState = !isMicMuted;

    audioTracks.forEach((track) => {
      track.enabled = !nextMutedState;
    });

    setIsMicMuted(nextMutedState);
  }, [isMicMuted]);

  // --------------------------------------------------
  // TOGGLE CAMERA
  // --------------------------------------------------

  const handleToggleCamera = useCallback(() => {
    const stream = localStreamRef.current;

    if (!stream) return;

    const videoTracks = stream.getVideoTracks();

    if (!videoTracks.length) return;

    const nextCameraOffState = !isCameraOff;

    videoTracks.forEach((track) => {
      track.enabled = !nextCameraOffState;
    });

    setIsCameraOff(nextCameraOffState);
  }, [isCameraOff]);

  // --------------------------------------------------
  // END CALL
  // --------------------------------------------------

  const handleEndCall = useCallback(() => {
    const call = activeCallRef.current;

    if (!call?.callId) return;

    setCallDisplayStatus("ended");

    console.log("HANDLE END CALL:", {
      callId: call.callId,
      role: call.role,
      isGroupCall: isGroupCallRef.current,
      isGroup: call.isGroup,
    });

    if (call.isGroup || isGroupCallRef.current) {
      leaveGroupCall(call.callId);

      cleanupGroupWebRTC();
      cleanupWebRTCRef.current?.();

      setActiveCall(null);
      setIncomingCall(null);

      return;
    }

    endCall(call.callId);

    cleanupWebRTCRef.current?.();

    setActiveCall(null);
    setIncomingCall(null);
  }, [cleanupGroupWebRTC]);

  // --------------------------------------------------
  // CANCEL OUTGOING CALL
  // --------------------------------------------------

  const handleCancelCall = useCallback(() => {
    const call = activeCallRef.current;

    if (!call?.callId) return;

    setCallDisplayStatus("cancelled");

    if (call.isGroup || isGroupCallRef.current) {
      const sent = endGroupCall(call.callId);

      if (sent) {
        cleanupGroupWebRTC();
        cleanupWebRTCRef.current?.();

        setActiveCall(null);
        setIncomingCall(null);
        setCallError("");
      }

      return;
    }

    const sent = cancelCall(call.callId);

    if (sent) {
      cleanupWebRTCRef.current?.();

      setActiveCall(null);
      setIncomingCall(null);
      setCallError("");
    }
  }, [cleanupGroupWebRTC]);

  // --------------------------------------------------
  // REJECT INCOMING CALL
  // --------------------------------------------------

  const handleRejectCall = useCallback(() => {
    const call = incomingCallRef.current;

    if (!call?.call_id) return;

    setCallDisplayStatus("declined");

    if (call.is_group_call) {
      rejectGroupCall(call.call_id);
    } else {
      rejectCall(call.call_id);
    }

    setIncomingCall(null);
  }, []);

  // --------------------------------------------------
  // CLEANUP ON UNMOUNT
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      cleanupGroupWebRTC();
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
        notificationTimerRef.current = null;
      }
      cleanupWebRTCRef.current?.();

      const incomingAudio = incomingRingtoneRef.current;
      const outgoingAudio = outgoingRingtoneRef.current;

      if (incomingAudio) {
        incomingAudio.pause();
        incomingAudio.currentTime = 0;
      }

      if (outgoingAudio) {
        outgoingAudio.pause();
        outgoingAudio.currentTime = 0;
      }
    };
  }, [cleanupGroupWebRTC]);

  // --------------------------------------------------
  // RETURN
  // --------------------------------------------------

  return {
    callSocketStatus,
    incomingCall,
    activeCall,
    callError,
    callDisplayStatus,
    setCallDisplayStatus,

    callNotification,
    dismissCallNotification,

    localStream,
    remoteStream,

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
  };
};

export default useChatCalling;
