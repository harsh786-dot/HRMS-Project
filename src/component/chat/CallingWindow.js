import React from "react";

const CallingWindow = ({
  incomingCall,
  activeCall,
  isGroupCall,
  activeConversation,
  currentEmployeeId,
  groupParticipants = [],
  groupRemoteStreams = [],
  localVideoRef,
  remoteVideoRef,
  remoteAudioRef,
  getConversationDisplayName,
  handleEndCall,
  handleRejectCall,
  handleAcceptCall,
  handleToggleMic,
  handleToggleCamera,
  handleCancelCall,
  isMicMuted,
  isCameraOff,
  callDisplayStatus,
}) => {
  const isVideoCall =
    activeCall?.callType === "video" || incomingCall?.call_type === "video";

  const isGroup =
    isGroupCall || activeCall?.isGroup || incomingCall?.is_group_call;

  if (!incomingCall && !activeCall) return null;

  // Get employee ID from different possible API structures
  const getParticipantId = (person) =>
    person?.employee_id ??
    person?.employee?.id ??
    person?.user_id ??
    person?.id;

  // Get actual employee name
  const getParticipantName = (person) =>
    person?.employee_name ||
    person?.employee?.name ||
    person?.name ||
    person?.full_name ||
    "Participant";

  // Current logged-in employee should always appear as You
  const getDisplayName = (person) => {
    const participantId = getParticipantId(person);

    if (
      participantId != null &&
      currentEmployeeId != null &&
      String(participantId) === String(currentEmployeeId)
    ) {
      return "You";
    }

    return getParticipantName(person);
  };

  // Find participant by peer ID
  const getGroupParticipantName = (peerId) => {
    const participant = groupParticipants.find(
      (person) => String(getParticipantId(person)) === String(peerId),
    );

    return participant ? getDisplayName(participant) : "Participant";
  };

  // Merge participant records by employee ID
  const uniqueParticipants = [
    ...new Map(
      groupParticipants
        .filter((person) => getParticipantId(person) != null)
        .map((person) => [String(getParticipantId(person)), person]),
    ).values(),
  ];

  // Include participants whose streams are already available
  const allParticipants = [...uniqueParticipants];

  groupRemoteStreams.forEach((item) => {
    const exists = allParticipants.some(
      (person) => String(getParticipantId(person)) === String(item.peerId),
    );

    if (!exists) {
      allParticipants.push({
        employee_id: item.peerId,
        employee_name: getGroupParticipantName(item.peerId),
        status: "ACCEPTED",
      });
    }
  });

  const getStatusLabel = (status) => {
    const normalizedStatus = (status || "INVITED").toUpperCase();

    if (normalizedStatus === "ACCEPTED") return "Connected";
    if (normalizedStatus === "INVITED") return "Calling...";
    if (normalizedStatus === "REJECTED") return "Declined";
    if (normalizedStatus === "LEFT") return "Left";
    if (normalizedStatus === "MISSED") return "Missed";

    return normalizedStatus;
  };

  const getCallDisplayLabel = () => {
    const status = (
      callDisplayStatus ||
      (incomingCall
        ? "ringing"
        : activeCall?.status === "RINGING"
          ? "calling"
          : "connecting")
    ).toLowerCase();

    const statusLabels = {
      calling: "Calling...",
      ringing: "Ringing...",
      connecting: "Connecting...",
      connected: "Connected",
      reconnecting: "Reconnecting...",
      failed: "Call failed",
      busy: "User is busy",
      declined: "Call declined",
      missed: "No answer",
      cancelled: "Call cancelled",
      ended: "Call ended",
    };

    return statusLabels[status] || "Connecting...";
  };

  return (
    <div className="call-window-overlay">
      <div
        className={`call-window ${
          isVideoCall ? "video-call-window" : "audio-call-window"
        }`}
      >
        <div className="call-window-header">
          <span className="call-window-header-title">
            {incomingCall
              ? "Incoming call"
              : activeCall?.status === "RINGING"
                ? "Calling"
                : "Ongoing call"}
          </span>

          <button
            type="button"
            className="call-window-close"
            onClick={activeCall ? handleEndCall : handleRejectCall}
            title="Close call"
          >
            ×
          </button>
        </div>

        <div className="call-live-status">{getCallDisplayLabel()}</div>

        {isGroup ? (
          <div className="group-call-screen">
            <div className="group-call-heading">
              <h3>
                {activeCall?.groupName ||
                  incomingCall?.conversation_name ||
                  activeConversation?.group_name ||
                  "Group Call"}
              </h3>

              <span>{allParticipants.length} participants</span>
            </div>

            {/* GROUP VIDEO / AUDIO PARTICIPANT GRID */}
            <div className="group-call-grid">
              {/* Current logged-in user */}
              {isVideoCall && (
                <div className="group-call-tile" key="local-participant">
                  {!isCameraOff ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className="group-call-video"
                    />
                  ) : (
                    <div className="group-call-avatar">You</div>
                  )}

                  <span>You</span>
                </div>
              )}

              {/* Other participants */}
              {groupRemoteStreams.map((item) => {
                const participantName = getGroupParticipantName(item.peerId);

                return (
                  <div className="group-call-tile" key={String(item.peerId)}>
                    {isVideoCall ? (
                      <video
                        autoPlay
                        playsInline
                        className="group-call-video"
                        ref={(element) => {
                          if (element && item.stream) {
                            if (element.srcObject !== item.stream) {
                              element.srcObject = item.stream;
                            }

                            element.play().catch(() => {});
                          }
                        }}
                      />
                    ) : (
                      <div className="group-call-avatar">
                        {participantName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <span>{participantName}</span>
                  </div>
                );
              })}
            </div>

            {/* COMPLETE PARTICIPANT LIST */}
            <div className="group-call-participants">
              <h4>Participants ({allParticipants.length})</h4>

              {allParticipants.map((person) => {
                const participantId = getParticipantId(person);
                const participantName = getDisplayName(person);
                const status = (person.status || "INVITED").toUpperCase();

                return (
                  <div
                    className="group-call-participant-item"
                    key={String(participantId)}
                  >
                    <div className="group-call-participant-avatar">
                      {participantName.charAt(0).toUpperCase()}
                    </div>

                    <div className="group-call-participant-info">
                      <strong>{participantName}</strong>

                      <small
                        className={`participant-call-status ${status.toLowerCase()}`}
                      >
                        {getStatusLabel(status)}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeCall?.callType === "video" ? (
          <div className="call-video-container">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="call-remote-video"
            />

            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="call-local-video"
            />

            <div className="call-video-name">
              {getConversationDisplayName(activeConversation)}
            </div>
          </div>
        ) : (
          <div className="call-profile-section">
            <div className="call-window-avatar">
              {(
                incomingCall?.caller_name ||
                getConversationDisplayName(activeConversation) ||
                "User"
              )
                .charAt(0)
                .toUpperCase()}
            </div>

            <h2>
              {incomingCall?.caller_name ||
                getConversationDisplayName(activeConversation)}
            </h2>

            <p className="call-window-type">
              {incomingCall
                ? `Incoming ${incomingCall.call_type} call`
                : activeCall?.status === "RINGING"
                  ? "Calling..."
                  : "Connected"}
            </p>

            {activeCall && (
              <span className="call-connection-status">
                {activeCall.status === "RINGING"
                  ? "Waiting for answer..."
                  : "Call in progress"}
              </span>
            )}
          </div>
        )}

        <audio ref={remoteAudioRef} autoPlay playsInline />

        {incomingCall && (
          <div className="call-window-actions incoming-call-actions">
            <div className="call-action-item">
              <button
                type="button"
                className="call-action-button reject"
                onClick={handleRejectCall}
                title="Reject call"
              >
                <i className="fas fa-phone-slash"></i>
              </button>
              <span>Reject</span>
            </div>

            <div className="call-action-item">
              <button
                type="button"
                className="call-action-button accept"
                onClick={handleAcceptCall}
                title="Accept call"
              >
                <i className="fas fa-phone"></i>
              </button>
              <span>Accept</span>
            </div>
          </div>
        )}

        {activeCall && (
          <div className="call-controls-section">
            <div className="call-window-actions">
              <div className="call-action-item">
                <button
                  type="button"
                  className={`call-control-btn ${isMicMuted ? "muted" : ""}`}
                  onClick={handleToggleMic}
                  title={isMicMuted ? "Unmute microphone" : "Mute microphone"}
                >
                  <i
                    className={`fas ${
                      isMicMuted ? "fa-microphone-slash" : "fa-microphone"
                    }`}
                  ></i>
                </button>
                <span>{isMicMuted ? "Unmute" : "Mute"}</span>
              </div>

              {activeCall.callType === "video" && (
                <div className="call-action-item">
                  <button
                    type="button"
                    className={`call-control-btn ${isCameraOff ? "muted" : ""}`}
                    onClick={handleToggleCamera}
                    title={isCameraOff ? "Turn camera on" : "Turn camera off"}
                  >
                    <i
                      className={`fas ${
                        isCameraOff ? "fa-video-slash" : "fa-video"
                      }`}
                    ></i>
                  </button>
                  <span>{isCameraOff ? "Camera on" : "Camera off"}</span>
                </div>
              )}

              <div className="call-action-item">
                <button
                  type="button"
                  className="call-action-button reject end-call-button"
                  onClick={
                    activeCall?.status === "RINGING"
                      ? handleCancelCall
                      : handleEndCall
                  }
                  title={
                    activeCall?.status === "RINGING"
                      ? "Cancel call"
                      : "End call"
                  }
                >
                  <i className="fas fa-phone-slash"></i>
                </button>

                <span>
                  {activeCall?.status === "RINGING" ? "Cancel" : "End call"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CallingWindow;
