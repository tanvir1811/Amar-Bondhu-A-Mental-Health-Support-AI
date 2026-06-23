import { useState, useRef, useEffect, useCallback } from "react";
import "./style/talk.css";
import "./style/App.css";
import talkingVideo from "./assets/therapist3.mp4";
import therapist from "./assets/therapist3.png";

const BACKEND_URL = "http://localhost:5000";

export default function Mytalkingfriend({ activeTab }) {
  const [conversation, setConversation] = useState([
    {
      role: "model",
      parts: [
        {
          text: "আসসালামু আলাইকুম। আমি আপনার কথা মন দিয়ে শুনছি। আপনি চাইলে কথা বলতে পারেন। 💙",
        },
      ],
    },
  ]);

  // Always-fresh ref — fixes the stale closure bug inside recorder.onstop.
  // Without this, `conversation` captured in startListening() never updates,
  // so Groq receives empty/outdated history after the first turn.
  const conversationRef = useRef(conversation);
  useEffect(() => {
    conversationRef.current = conversation;
  }, [conversation]);

  const [isListening, setIsListening]     = useState(false);
  const [isSpeaking, setIsSpeaking]       = useState(false);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState(null);
  const [callDuration, setCallDuration]   = useState(0);
  const [lastWords, setLastWords]         = useState("আমি আপনার কথা মন দিয়ে শুনছি");

  const mediaRecorderRef = useRef(null);
  const audioChunksRef   = useRef([]);
  const audioRef         = useRef(null);
  const timerRef         = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  function formatDuration(s) {
    const m   = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  }

  const playAudioB64 = useCallback((b64) => {
    stopSpeaking();
    const binary = atob(b64);
    const bytes  = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    const blob  = new Blob([bytes], { type: "audio/mpeg" });
    const url   = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audioRef.current = audio;
    setIsSpeaking(true);

    audio.onended = () => { setIsSpeaking(false); URL.revokeObjectURL(url); };
    audio.onerror = () => { setIsSpeaking(false); URL.revokeObjectURL(url); };
    audio.play().catch(() => setIsSpeaking(false));
  }, []);

  function stopSpeaking() {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setIsSpeaking(false);
  }

  async function startListening() {
    if (loading || isListening) return;
    stopSpeaking();
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mimeType =
        ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"]
          .find((t) => MediaRecorder.isTypeSupported(t)) || "";

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      mediaRecorderRef.current = recorder;
      audioChunksRef.current   = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setIsListening(false);

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType || "audio/webm",
        });

        setLoading(true);

        try {
          // Use conversationRef.current (never stale) instead of conversation
          // (stale closure — frozen at the moment startListening was called).
          // This ensures Groq always receives the full up-to-date history.
          const historyToSend = conversationRef.current
            .slice(1)     // skip index 0 (initial greeting = leading assistant msg)
            .slice(-20)   // cap at last 20 messages
            .map((m) => ({ role: m.role, parts: m.parts }));
    
          const formData = new FormData();
          formData.append("audio",   audioBlob,                    "recording.webm");
          formData.append("history", JSON.stringify(historyToSend));
          console.log(historyToSend);
          const res = await fetch(`${BACKEND_URL}/talk`, {
            method: "POST",
            body:   formData,
          });

          if (!res.ok) {
            const e = await res.json().catch(() => ({}));
            throw new Error(e?.error || `Server error ${res.status}`);
          }

          const data      = await res.json();
          const replyText = data.reply || "দুঃখিত, আমি বুঝতে পারিনি।";
          const audioB64  = data.audio_b64;

          setLastWords(replyText.slice(0, 60) + (replyText.length > 60 ? "…" : ""));

          // setConversation triggers the useEffect above, keeping
          // conversationRef.current in sync for the next turn.
          setConversation((prev) => [
            ...prev,
            { role: "user",  parts: [{ text: data.transcript }] },
            { role: "model", parts: [{ text: replyText }] },
          ]);

          if (audioB64) playAudioB64(audioB64);

        } catch (err) {
          const errMsg = "সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।";
          setLastWords(errMsg);
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      recorder.start();
      setIsListening(true);

    } catch {
      setError("মাইক্রোফোন অ্যাক্সেস করা সম্ভব হয়নি।");
    }
  }

  function stopListening() {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }

  if (activeTab !== "talk") return null;

  return (
    <div className="talking-container">

      <div className="top-section">
        <div className={`therapist-media ${isSpeaking ? "speaking" : ""}`}>
          {!isSpeaking ? (
            <img id="therapishtimage3" src={therapist} alt="Therapist" />
          ) : (
            <video
              className="talking-video"
              src={talkingVideo}
              autoPlay muted loop playsInline
            />
          )}
        </div>
        <p className="friend-title">আমার বন্ধু</p>
        <p className="call-duration">{formatDuration(callDuration)}</p>
      </div>

      <div className="middle-section">
        <div className="avatar-wrapper">
          <div className={`avatare ${isSpeaking ? "speaking" : isListening ? "listening" : ""}`}>
            {isSpeaking && (
              <div className="voice-wave-container">
                <span className="voice-wave"></span>
                <span className="voice-wave"></span>
                <span className="voice-wave"></span>
                <span className="voice-wave"></span>
              </div>
            )}
            <div className="status-section">
              <p className={`status-text ${
                isSpeaking ? "speaking" : isListening ? "listening" : loading ? "loading" : ""
              }`}>
                {isSpeaking ? "বলছি..." : isListening ? "শুনছি..." : loading ? "ভাবছি..." : "প্রস্তুত"}
              </p>
            </div>
          </div>
        </div>

        {(isSpeaking || isListening) && (
          <div className="waveform">
            {[1, 0.5, 0.8, 0.4, 1, 0.6, 0.9, 0.3].map((h, i) => (
              <div
                key={i}
                className={`wave-bar ${isSpeaking ? "speaking" : "listening"}`}
                style={{
                  height:            `${8 + h * 18}px`,
                  animationDuration: `${0.6 + (i % 4) * 0.15}s`,
                  animationDelay:    `${(i * 0.07).toFixed(2)}s`,
                }}
              />
            ))}
          </div>
        )}

        {loading && !isSpeaking && !isListening && (
          <div className="loading-dots">
            {[0, 1, 2].map((i) => (
              <div key={i} className="dot" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        )}

        <div className="last-words-box">
          <p className="last-words">{lastWords}</p>
        </div>

        {error && <p className="error-text">⚠ {error}</p>}
      </div>

      <div className="bottom-section">
        <div className="controls">
          <button
            onClick={stopSpeaking}
            disabled={!isSpeaking}
            className={`control-btn mute-btn ${!isSpeaking ? "disabled" : ""}`}
          >
            🔇
          </button>

          <button
            onClick={isListening ? stopListening : startListening}
            disabled={loading && !isListening}
            className={`mic-btn ${isListening ? "listening" : loading ? "loading" : ""}`}
          >
            {isListening ? "⏹️" : loading ? "⏳" : "🎤"}
          </button>

          <div className="placeholder-btn" />
        </div>

        <p className="bottom-text">
          {isListening
            ? "বলা শেষ হলে ⏹ চাপুন"
            : isSpeaking
            ? "উত্তর শুনুন • 🔇 চাপলে থামবে"
            : loading
            ? "অনুগ্রহ করে অপেক্ষা করুন..."
            : "🎤 বোতাম চাপুন, তারপর কথা বলুন"}
        </p>
      </div>

    </div>
  );
}