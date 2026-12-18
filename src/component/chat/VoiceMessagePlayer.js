
import React, { useRef, useState } from "react";
import { STRINGS } from "../../constants/strings";

const voicePlaybackController = {
  currentAudio: null,

  play(audio) {
    if (this.currentAudio && this.currentAudio !== audio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }

    this.currentAudio = audio;
  },

  clear(audio) {
    if (this.currentAudio === audio) {
      this.currentAudio = null;
    }
  },
};

const VoiceMessagePlayer = ({ src, fileName }) => {
  const audioRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const formatTime = (time) => {
    if (!Number.isFinite(time)) return "0:00";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        voicePlaybackController.play(audio);
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error("Voice playback error:", error);
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (event) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;

    const newTime = Number(event.target.value);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  return (
    <div className="wa-voice-player">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => {
          setIsPlaying(false);
          voicePlaybackController.clear(audioRef.current);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          voicePlaybackController.clear(audioRef.current);
        }}
      />

      <button
        type="button"
        className="wa-voice-play"
        onClick={togglePlayback}
        title={isPlaying ? STRINGS.PAUSE : STRINGS.PLAY}
      >
        <i className={`fas ${isPlaying ? "fa-pause" : "fa-play"}`} />
      </button>

      <div className="wa-voice-content">
        <div className="wa-voice-wave">
          {Array.from({ length: 30 }, (_, index) => (
            <span
              key={index}
              className={
                duration && index / 30 <= currentTime / duration
                  ? "played"
                  : ""
              }
              style={{
                height: `${12 + ((index * 17) % 20)}px`,
              }}
            />
          ))}
        </div>

        <input
          className="wa-voice-seek"
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={Math.min(currentTime, duration || 0)}
          onChange={handleSeek}
        />

        <div className="wa-voice-time">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        <small>{fileName || STRINGS.VOICE_MESSAGE}</small>
      </div>
    </div>
  );
};

export default VoiceMessagePlayer;
