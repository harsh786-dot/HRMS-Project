import React from "react";

const CallActivity = ({ item }) => {
  const isVideo = item.call_type === "video";
  const status = (item.status || "").toUpperCase();

  let callText = "";

  if (status === "MISSED") {
    callText = item.is_outgoing ? "Unanswered outgoing call" : "Missed call";
  } else if (status === "REJECTED") {
    callText = item.is_outgoing ? "Call declined" : "You declined the call";
  } else if (status === "CANCELLED") {
    callText = "Call cancelled";
  } else if (status === "FAILED" || status === "UNREACHABLE") {
    callText = "Call failed";
  } else if (status === "BUSY") {
    callText = "User was busy";
  } else {
    callText = item.is_outgoing ? "Outgoing call" : "Incoming call";
  }

  const duration = Number(item.duration || 0);

  const durationText = `${Math.floor(duration / 60)}:${String(
    duration % 60,
  ).padStart(2, "0")}`;

  const endedAtText = item.ended_at
    ? new Date(item.ended_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div
      className={`chat-call-activity-row ${
        item.is_outgoing ? "own-call-activity" : "received-call-activity"
      }`}
    >
      <div className="chat-call-activity-bubble">
        <span className="chat-call-activity-icon">
          {isVideo ? (
            <i className="fas fa-video"></i>
          ) : (
            <i className="fas fa-phone"></i>
          )}
        </span>

        <div className="chat-call-activity-info">
          <strong>{isVideo ? "Video call" : "Voice call"}</strong>
          <span>{callText}</span>

          {status === "ENDED" && duration > 0 && (
            <small>Duration: {durationText}</small>
          )}

          {status === "ENDED" && endedAtText && (
            <small>Ended at: {endedAtText}</small>
          )}
        </div>

        <small className="chat-call-activity-time">
          {new Date(item.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </small>
      </div>
    </div>
  );
};

export default CallActivity;
