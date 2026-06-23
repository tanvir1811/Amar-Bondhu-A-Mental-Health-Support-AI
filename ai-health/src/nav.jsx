import "./style/nav.css";
import "./style/App.css";
import { useState} from "react";
import  therapist from "./assets/therapist.png";






export default function Navbar1({activeTab, setActiveTab}){
    
    return(
        <>  <nav>
          <div className="nav-brand">
            <div className="nav-logo">
                <img  id="therapishtimage" src={therapist} alt="Logo" />
            </div>
            <div>
              <div className="nav-title">আমার বন্ধু</div>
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
             <button
              className={`nav-tab ${activeTab === "talk" ? "active" : ""}`}
              onClick={() => setActiveTab("talk")}
            >
              <span>🗣️</span> মনের কথা বলুন
            </button>
          </div>
        </nav></>
    )
}

