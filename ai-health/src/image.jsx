import "./style/image.css";
import "./style/App.css";
import { useState, useRef } from "react";

export default function Analyzerofimage({activeTab}){
    const [uploadedImage, setUploadedImage] = useState(null);
      const [imagePreview, setImagePreview] = useState(null);
      const [imageAnalysis, setImageAnalysis] = useState("");
      const [imageLoading, setImageLoading] = useState(false);
      const fileInputRef = useRef(null);
    
     
      
    
    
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
    
         const res = await fetch("http://localhost:5000/analyze-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        base64Data,
        mediaType,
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
    return(
        <> 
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
                   🌿 আমার বন্ধুর পর্যবেক্ষণ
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
        </>
    )
}