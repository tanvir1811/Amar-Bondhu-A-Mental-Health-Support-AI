import "./style/App.css";
import Navbar1 from "./nav";
import Mychatbox from "./chat";
import Mytalkingfriend from "./talk";
import Analyzerofimage from "./image";
import { useState } from "react";

export default function App() {
  const [activeTab, setActiveTab] = useState("chat");
  
  
  return (
    <>
     

      <div className="app-bg">
        {/* ── NAVBAR ── */}
       <Navbar1 
        activeTab={activeTab}
        setActiveTab={setActiveTab}/>
        {/* ── MAIN ── */}
        <div className="main">
          {/* ── CHAT TAB ── */}
          <Mychatbox activeTab={activeTab} />

          {/* ── IMAGE TAB ── */}
          <Analyzerofimage activeTab={activeTab} />

           <Mytalkingfriend activeTab={activeTab} />

          <div className="disclaimer">
            মনের বন্ধু পেশাদার মানসিক স্বাস্থ্য চিকিৎসার বিকল্প নয়।
            জরুরি অবস্থায় বিশেষজ্ঞের সাহায্য নিন।
          </div>
        </div>
      </div>
    </>
  );
}
