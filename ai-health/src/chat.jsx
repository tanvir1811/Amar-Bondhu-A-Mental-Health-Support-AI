import "./style/App.css";
import "./style/chat.css";
import { useState, useRef, useEffect } from "react";
import  therapist from "./assets/therapist2.jpeg";

export  default function Mytalkingfriend({activeTab}){
const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "আসসালামু আলাইকুম! আমি মনের বন্ধু। আপনি কেমন আছেন? আজকে আপনার মনে কী চলছে, আমাকে বলুন — আমি সবসময় আপনার কথা শুনতে এখানে আছি। 💚",
    },
  ]);
 const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
const messagesEndRef = useRef(null);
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

   const res = await fetch("http://localhost:5000/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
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


return(
    <>{activeTab === "chat" && (
            <div className="chat-container">
              <div className="chat-header">
                <div className="avatar"><img  id="therapishtimage2" src={therapist} alt="Logo" /></div>
                <div className="chat-header-info">
                  <h3>আসসালামু আলাইকুম</h3>
                  <p>সবসময় আপনার পাশে আছি • সকাল ৯টা — রাত ১২টা</p>
                </div>
              </div>

              <div className="messages-area">
                {messages.map((msg, i) => (
                  <div key={i} className={`message-row ${msg.role === "user" ? "user" : ""}`}>
                    <div className={`msg-avatar ${msg.role === "user" ? "user-av" : "bot"}`}>
                      {msg.role === "user" ? "আপনি" : "🌿"}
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
          </>
)








}