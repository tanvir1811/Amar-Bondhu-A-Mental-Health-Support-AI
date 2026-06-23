import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are "মনের বন্ধু" (Moner Bondhu), a compassionate mental health support AI assistant. 
You MUST always respond in Bengali (Bangla) script exclusively.
You are warm, empathetic, non-judgmental, and supportive. 
You listen carefully, validate emotions, and offer gentle guidance.
You NEVER diagnose conditions. You encourage professional help when needed.
You speak in a soft, caring, conversational Bangla — like a trusted friend.
Keep responses concise (2-4 sentences) unless the user needs more.
Always maintain a calm, soothing tone. Use "আপনি" (formal you) by default.`;

const ANALYZE_PROMPT = `You are a compassionate mental health AI. A user has shared an image with you.
Respond ONLY in Bengali (Bangla) script.
Describe what you see in the image briefly, then offer a warm, supportive observation about any mood, emotion, or context you can infer.
Be gentle, empathetic, and encouraging. Keep it to 3-5 sentences.`;

export default function App() {
  const [activeTab, setActiveTab] = useState("chat");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "আসসালামু আলাইকুম! আমি মনের বন্ধু। আপনি কেমন আছেন? আজকে আপনার মনে কী চলছে, আমাকে বলুন — আমি সবসময় আপনার কথা শুনতে এখানে আছি। 💚",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageAnalysis, setImageAnalysis] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });

      const data = await res.json();
      const reply =
        data.content?.[0]?.text || "দুঃখিত, একটু সমস্যা হয়েছে। আবার চেষ্টা করুন।";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function handleImageSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadedImage(file);
    setImageAnalysis("");
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  }

  async function analyzeImage() {
    if (!uploadedImage || !imagePreview || imageLoading) return;
    setImageLoading(true);
    setImageAnalysis("");

    try {
      const base64Data = imagePreview.split(",")[1];
      const mediaType = uploadedImage.type || "image/jpeg";

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: { type: "base64", media_type: mediaType, data: base64Data },
                },
                { type: "text", text: ANALYZE_PROMPT },
              ],
            },
          ],
        }),
      });

      const data = await res.json();
      setImageAnalysis(
        data.content?.[0]?.text || "ছবিটি বিশ্লেষণ করতে পারিনি। আবার চেষ্টা করুন।"
      );
    } catch {
      setImageAnalysis("সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setImageLoading(false);
    }
  }

  function clearImage() {
    setUploadedImage(null);
    setImagePreview(null);
    setImageAnalysis("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Noto+Sans+Bengali:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --sage: #4a7c59;
          --sage-light: #6aad7d;
          --sage-pale: #c8e6c9;
          --sage-faint: #e8f5e9;
          --cream: #faf7f2;
          --warm-white: #fffef9;
          --text-dark: #1a2e1a;
          --text-mid: #3d5c3d;
          --text-soft: #6b8f6b;
          --text-muted: #94b094;
          --border: #d4e8d4;
          --user-bubble: #2d5a3d;
          --user-text: #ffffff;
          --bot-bubble: #ffffff;
          --bot-border: #d0e8d0;
          --shadow-sm: 0 1px 4px rgba(74,124,89,0.08);
          --shadow-md: 0 4px 16px rgba(74,124,89,0.12);
          --shadow-lg: 0 8px 32px rgba(74,124,89,0.16);
          --radius: 18px;
          --radius-sm: 10px;
        }

        body {
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          background: var(--cream);
          color: var(--text-dark);
          min-height: 100vh;
          overflow-x: hidden;
        }

        /* ── BACKGROUND ── */
        .app-bg {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background:
            radial-gradient(ellipse 60% 40% at 10% 10%, rgba(106,173,125,0.1) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 90% 80%, rgba(74,124,89,0.07) 0%, transparent 60%),
            var(--cream);
        }

        /* ── NAVBAR ── */
        nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(250,247,242,0.92);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border);
          box-shadow: var(--shadow-sm);
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
        }

        .nav-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .nav-logo {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, var(--sage), var(--sage-light));
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px;
          box-shadow: 0 2px 8px rgba(74,124,89,0.3);
        }

        .nav-title {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--sage);
          letter-spacing: -0.02em;
          line-height: 1;
        }

        .nav-subtitle {
          font-size: 0.68rem;
          color: var(--text-muted);
          font-weight: 400;
          letter-spacing: 0.04em;
        }

        .nav-tabs {
          display: flex;
          gap: 4px;
          background: var(--sage-faint);
          border: 1px solid var(--border);
          border-radius: 50px;
          padding: 4px;
        }

        .nav-tab {
          padding: 7px 20px;
          border-radius: 50px;
          border: none;
          background: transparent;
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--text-soft);
          cursor: pointer;
          transition: all 0.25s ease;
          display: flex; align-items: center; gap: 6px;
          white-space: nowrap;
        }

        .nav-tab.active {
          background: var(--sage);
          color: white;
          box-shadow: 0 2px 10px rgba(74,124,89,0.35);
        }

        .nav-tab:hover:not(.active) {
          background: rgba(74,124,89,0.1);
          color: var(--sage);
        }

        .status-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #4caf50;
          animation: pulse-dot 2s infinite;
          flex-shrink: 0;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.85); }
        }

        /* ── MAIN CONTENT ── */
        .main {
          flex: 1;
          display: flex;
          flex-direction: column;
          max-width: 820px;
          width: 100%;
          margin: 0 auto;
          padding: 24px 16px;
          gap: 0;
        }

        /* ── CHAT SECTION ── */
        .chat-container {
          display: flex;
          flex-direction: column;
          height: calc(100vh - 64px - 48px);
          background: var(--warm-white);
          border-radius: 20px;
          border: 1px solid var(--border);
          box-shadow: var(--shadow-md);
          overflow: hidden;
        }

        .chat-header {
          padding: 16px 20px;
          border-bottom: 1px solid var(--border);
          background: linear-gradient(to right, var(--sage-faint), var(--warm-white));
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .avatar {
          width: 40px; height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--sage), var(--sage-light));
          display: flex; align-items: center; justify-content: center;
          font-size: 20px;
          box-shadow: 0 2px 8px rgba(74,124,89,0.25);
          flex-shrink: 0;
        }

        .chat-header-info h3 {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-dark);
        }

        .chat-header-info p {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          scroll-behavior: smooth;
        }

        .messages-area::-webkit-scrollbar { width: 4px; }
        .messages-area::-webkit-scrollbar-track { background: transparent; }
        .messages-area::-webkit-scrollbar-thumb { background: var(--sage-pale); border-radius: 4px; }

        .message-row {
          display: flex;
          gap: 10px;
          animation: fade-in-up 0.3s ease forwards;
        }

        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .message-row.user { flex-direction: row-reverse; }

        .msg-avatar {
          width: 32px; height: 32px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
          flex-shrink: 0;
          align-self: flex-end;
        }

        .msg-avatar.bot {
          background: linear-gradient(135deg, var(--sage), var(--sage-light));
        }

        .msg-avatar.user-av {
          background: linear-gradient(135deg, #2d5a3d, #3d7a5d);
          color: white;
          font-size: 12px;
          font-weight: 600;
        }

        .bubble {
          max-width: 72%;
          padding: 12px 16px;
          border-radius: 18px;
          font-size: 0.92rem;
          line-height: 1.65;
          position: relative;
        }

        .bubble.bot {
          background: var(--bot-bubble);
          border: 1px solid var(--bot-border);
          border-bottom-left-radius: 4px;
          box-shadow: var(--shadow-sm);
          color: var(--text-dark);
        }

        .bubble.user {
          background: var(--user-bubble);
          color: var(--user-text);
          border-bottom-right-radius: 4px;
          box-shadow: 0 2px 8px rgba(45,90,61,0.25);
        }

        /* ── TYPING INDICATOR ── */
        .typing-row {
          display: flex;
          gap: 10px;
          align-items: flex-end;
          animation: fade-in-up 0.3s ease forwards;
        }

        .typing-bubble {
          background: var(--bot-bubble);
          border: 1px solid var(--bot-border);
          border-radius: 18px;
          border-bottom-left-radius: 4px;
          padding: 14px 18px;
          display: flex;
          gap: 5px;
          align-items: center;
          box-shadow: var(--shadow-sm);
        }

        .typing-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: var(--sage-pale);
          animation: bounce-dot 1.2s infinite;
        }

        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes bounce-dot {
          0%, 80%, 100% { transform: translateY(0); background: var(--sage-pale); }
          40% { transform: translateY(-6px); background: var(--sage); }
        }

        /* ── INPUT AREA ── */
        .input-area {
          padding: 14px 16px;
          border-top: 1px solid var(--border);
          background: var(--warm-white);
          display: flex;
          gap: 10px;
          align-items: flex-end;
        }

        .input-wrap {
          flex: 1;
          background: var(--sage-faint);
          border: 1.5px solid var(--border);
          border-radius: 14px;
          transition: border-color 0.2s, box-shadow 0.2s;
          overflow: hidden;
        }

        .input-wrap:focus-within {
          border-color: var(--sage);
          box-shadow: 0 0 0 3px rgba(74,124,89,0.12);
        }

        textarea {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          padding: 11px 14px;
          font-family: inherit;
          font-size: 0.9rem;
          color: var(--text-dark);
          resize: none;
          min-height: 44px;
          max-height: 120px;
          line-height: 1.5;
        }

        textarea::placeholder { color: var(--text-muted); }

        .send-btn {
          width: 44px; height: 44px;
          border-radius: 12px;
          border: none;
          background: var(--sage);
          color: white;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(74,124,89,0.3);
          font-size: 18px;
        }

        .send-btn:hover:not(:disabled) {
          background: var(--sage-light);
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(74,124,89,0.4);
        }

        .send-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

        /* ── IMAGE SECTION ── */
        .image-container {
          background: var(--warm-white);
          border-radius: 20px;
          border: 1px solid var(--border);
          box-shadow: var(--shadow-md);
          overflow: hidden;
          animation: fade-in-up 0.3s ease;
        }

        .image-header {
          padding: 20px 24px;
          border-bottom: 1px solid var(--border);
          background: linear-gradient(to right, var(--sage-faint), var(--warm-white));
        }

        .image-header h2 {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-dark);
          margin-bottom: 4px;
        }

        .image-header p {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .upload-zone {
          margin: 24px;
          border: 2px dashed var(--sage-pale);
          border-radius: 16px;
          padding: 40px 24px;
          text-align: center;
          cursor: pointer;
          transition: all 0.25s;
          background: var(--sage-faint);
        }

        .upload-zone:hover {
          border-color: var(--sage);
          background: rgba(74,124,89,0.06);
        }

        .upload-icon { font-size: 40px; margin-bottom: 12px; }

        .upload-zone h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-mid);
          margin-bottom: 6px;
        }

        .upload-zone p {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .hidden { display: none; }

        .preview-area {
          margin: 0 24px 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .preview-card {
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--border);
          box-shadow: var(--shadow-sm);
          position: relative;
        }

        .preview-card img {
          width: 100%;
          max-height: 320px;
          object-fit: contain;
          display: block;
          background: #f0f0f0;
        }

        .preview-actions {
          padding: 12px 14px;
          display: flex;
          gap: 10px;
          background: var(--sage-faint);
          border-top: 1px solid var(--border);
        }

        .btn-analyze {
          flex: 1;
          padding: 10px;
          border-radius: 10px;
          border: none;
          background: var(--sage);
          color: white;
          font-family: inherit;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 2px 8px rgba(74,124,89,0.3);
        }

        .btn-analyze:hover:not(:disabled) {
          background: var(--sage-light);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(74,124,89,0.4);
        }

        .btn-analyze:disabled { opacity: 0.6; cursor: not-allowed; }

        .btn-clear {
          padding: 10px 16px;
          border-radius: 10px;
          border: 1.5px solid var(--border);
          background: white;
          color: var(--text-soft);
          font-family: inherit;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-clear:hover { border-color: #e57373; color: #e57373; }

        .analysis-card {
          background: linear-gradient(135deg, var(--sage-faint), var(--warm-white));
          border: 1px solid var(--sage-pale);
          border-radius: 14px;
          padding: 18px 20px;
          animation: fade-in-up 0.35s ease;
        }

        .analysis-label {
          font-size: 0.72rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--sage);
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .analysis-text {
          font-size: 0.92rem;
          line-height: 1.7;
          color: var(--text-dark);
        }

        .analyzing-spinner {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 18px 20px;
          background: var(--sage-faint);
          border-radius: 14px;
          border: 1px solid var(--border);
        }

        .spinner {
          width: 20px; height: 20px;
          border: 2px solid var(--sage-pale);
          border-top-color: var(--sage);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .analyzing-spinner span {
          font-size: 0.88rem;
          color: var(--text-soft);
        }

        /* ── DISCLAIMER ── */
        .disclaimer {
          text-align: center;
          padding: 12px;
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        @media (max-width: 600px) {
          nav { padding: 0 12px; height: 56px; }
          .nav-title { font-size: 1rem; }
          .nav-tab { padding: 6px 12px; font-size: 0.78rem; }
          .main { padding: 12px 10px; }
          .chat-container { height: calc(100vh - 56px - 24px); }
          .bubble { max-width: 85%; }
        }
      `}</style>

      <div className="app-bg">
        {/* ── NAVBAR ── */}
        <nav>
          <div className="nav-brand">
            <div className="nav-logo">🌿</div>
            <div>
              <div className="nav-title">মনের বন্ধু</div>
              <div className="nav-subtitle">Mental Health AI • Bangla</div>
            </div>
          </div>

          <div className="nav-tabs">
            <button
              className={`nav-tab ${activeTab === "chat" ? "active" : ""}`}
              onClick={() => setActiveTab("chat")}
            >
              <span>💬</span> মানসিক সহায়তা
              {activeTab === "chat" && <span className="status-dot" />}
            </button>
            <button
              className={`nav-tab ${activeTab === "image" ? "active" : ""}`}
              onClick={() => setActiveTab("image")}
            >
              <span>🖼️</span> ছবি বিশ্লেষণ
            </button>
          </div>
        </nav>

        {/* ── MAIN ── */}
        <div className="main">
          {/* ── CHAT TAB ── */}
          {activeTab === "chat" && (
            <div className="chat-container">
              <div className="chat-header">
                <div className="avatar">🌿</div>
                <div className="chat-header-info">
                  <h3>মনের বন্ধু</h3>
                  <p>সবসময় আপনার পাশে আছি • সকাল ৯টা — রাত ১২টা</p>
                </div>
              </div>

              <div className="messages-area">
                {messages.map((msg, i) => (
                  <div key={i} className={`message-row ${msg.role === "user" ? "user" : ""}`}>
                    <div className={`msg-avatar ${msg.role === "user" ? "user-av" : "bot"}`}>
                      {msg.role === "user" ? "আপ" : "🌿"}
                    </div>
                    <div className={`bubble ${msg.role === "user" ? "user" : "bot"}`}>
                      {msg.content}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="typing-row">
                    <div className="msg-avatar bot">🌿</div>
                    <div className="typing-bubble">
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="input-area">
                <div className="input-wrap">
                  <textarea
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="আপনার মনের কথা লিখুন…"
                    disabled={loading}
                    onInput={(e) => {
                      e.target.style.height = "auto";
                      e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                    }}
                  />
                </div>
                <button
                  className="send-btn"
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  title="পাঠান"
                >
                  ➤
                </button>
              </div>
            </div>
          )}

          {/* ── IMAGE TAB ── */}
          {activeTab === "image" && (
            <div className="image-container">
              <div className="image-header">
                <h2>🖼️ ছবি বিশ্লেষণ</h2>
                <p>একটি ছবি আপলোড করুন — আমি সহানুভূতির সাথে বিশ্লেষণ করব</p>
              </div>

              {!imagePreview ? (
                <div
                  className="upload-zone"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="upload-icon">📷</div>
                  <h3>ছবি আপলোড করুন</h3>
                  <p>ক্লিক করুন অথবা ছবি টেনে আনুন</p>
                  <p style={{ marginTop: 6, fontSize: "0.73rem" }}>
                    JPG, PNG, WEBP সমর্থিত
                  </p>
                </div>
              ) : (
                <div className="preview-area">
                  <div className="preview-card">
                    <img src={imagePreview} alt="আপলোড করা ছবি" />
                    <div className="preview-actions">
                      <button
                        className="btn-analyze"
                        onClick={analyzeImage}
                        disabled={imageLoading}
                      >
                        {imageLoading ? "বিশ্লেষণ হচ্ছে…" : "✨ ছবি বিশ্লেষণ করুন"}
                      </button>
                      <button className="btn-clear" onClick={clearImage}>
                        🗑️ সরান
                      </button>
                    </div>
                  </div>

                  {imageLoading && (
                    <div className="analyzing-spinner">
                      <div className="spinner" />
                      <span>ছবিটি মনোযোগ দিয়ে দেখছি…</span>
                    </div>
                  )}

                  {imageAnalysis && !imageLoading && (
                    <div className="analysis-card">
                      <div className="analysis-label">
                        🌿 মনের বন্ধুর পর্যবেক্ষণ
                      </div>
                      <div className="analysis-text">{imageAnalysis}</div>
                    </div>
                  )}
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
              />
            </div>
          )}

          <div className="disclaimer">
            মনের বন্ধু পেশাদার মানসিক স্বাস্থ্য চিকিৎসার বিকল্প নয়।
            জরুরি অবস্থায় বিশেষজ্ঞের সাহায্য নিন।
          </div>
        </div>
      </div>
    </>
  );
}
