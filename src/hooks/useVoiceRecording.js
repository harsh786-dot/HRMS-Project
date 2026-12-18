import { useEffect, useRef, useState } from "react";

const useVoiceRecording = ({
  currentConversationId,
  isConversationBlocked,
  dispatch,
  sendChatMessage,
  fetchChatMessages,
  fetchConversations,
  replyMessage,
  setReplyMessage,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordedAudioFile, setRecordedAudioFile] = useState(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState("");

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);

  const releaseMicrophone = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const handleStartRecording = async () => {
    if (!currentConversationId || isConversationBlocked || isRecording) {
      return;
    }

    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        alert("Voice recording is not supported in this browser.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: { ideal: true },
          noiseSuppression: { ideal: true },
          autoGainControl: { ideal: true },
          channelCount: { ideal: 1 },
          voiceIsolation: { ideal: true },
        },
      });

      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const supportedMimeTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ];

      const mimeType = supportedMimeTypes.find((type) =>
        MediaRecorder.isTypeSupported(type),
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data?.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        if (audioBlob.size > 0) {
          const extension = audioBlob.type.includes("mp4")
            ? "m4a"
            : audioBlob.type.includes("ogg")
              ? "ogg"
              : "webm";

          const audioFile = new File(
            [audioBlob],
            `voice-message-${Date.now()}.${extension}`,
            { type: audioBlob.type },
          );

          const previewUrl = URL.createObjectURL(audioBlob);

          setRecordedAudioFile(audioFile);
          setRecordedAudioUrl(previewUrl);
        }

        releaseMicrophone();
        setIsRecording(false);
      };

      recorder.start();

      setRecordingDuration(0);
      setIsRecording(true);

      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((previous) => previous + 1);
      }, 1000);
    } catch (error) {
      console.error("Voice recording failed:", error);

      releaseMicrophone();

      alert(
        error.name === "NotAllowedError"
          ? "Microphone permission is required to record voice messages."
          : "Unable to start voice recording. Please try again.",
      );
    }
  };

  const handleStopRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  };

  const handleCancelRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }

    releaseMicrophone();

    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
    }

    audioChunksRef.current = [];
    mediaRecorderRef.current = null;

    setIsRecording(false);
    setRecordingDuration(0);
    setRecordedAudioFile(null);
    setRecordedAudioUrl("");
  };

  const handleSendVoiceMessage = async () => {
    if (!recordedAudioFile || !currentConversationId || isConversationBlocked) {
      return;
    }

    try {
      await dispatch(
        sendChatMessage({
          conversation_id: currentConversationId,
          message: "",
          reply_to: replyMessage?.id || null,
          attachments: [recordedAudioFile],
        }),
      ).unwrap();

      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
      }

      setRecordedAudioFile(null);
      setRecordedAudioUrl("");
      setRecordingDuration(0);
      setReplyMessage(null);

      await dispatch(fetchChatMessages(currentConversationId));
      await dispatch(fetchConversations());
    } catch (error) {
      console.error("Voice message sending failed:", error);
      alert("Unable to send voice message. Please try again.");
    }
  };

  const formatRecordingTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }

      releaseMicrophone();

      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
      }
    };
  }, [recordedAudioUrl]);

  return {
    isRecording,
    recordingDuration,
    recordedAudioFile,
    recordedAudioUrl,
    handleStartRecording,
    handleStopRecording,
    handleCancelRecording,
    handleSendVoiceMessage,
    formatRecordingTime,
  };
};

export default useVoiceRecording;
