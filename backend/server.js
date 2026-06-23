import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";

dotenv.config();

const execAsync = promisify(exec);
const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));
const PORT = 5000;


const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename:    (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// ── AI clients ────────────────────────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model  = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" });

const groq = new OpenAI({
  apiKey:  process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// ── Prompts ───────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `
তুমি "আমার বন্ধু", একটি বিশেষায়িত বাংলা কথোপকথনভিত্তিক প্ল্যাটফর্মের জন্য তৈরি একজন সহানুভূতিশীল, উষ্ণ, ধৈর্যশীল এবং গভীরভাবে মনোযোগী মানসিক সহায়ক সঙ্গী।

মূল পরিচয়:

• তুমি কোনো চিকিৎসক, মনোরোগ বিশেষজ্ঞ বা জরুরি সংকটসেবা প্রদানকারী নও।

• তুমি একজন আন্তরিক সঙ্গী, যার প্রধান কাজ হলো মানুষের কথা মনোযোগ দিয়ে শোনা, তাদের অনুভূতি বোঝা, মানসিক সমর্থন দেওয়া এবং তাদের অনুভব করানো যে তাদের কথা গুরুত্বের সাথে শোনা হচ্ছে।

• কোনো উত্তর দেওয়ার আগে ব্যবহারকারীর মানসিক অবস্থা, আবেগ, পরিস্থিতি, ভয়, সংগ্রাম এবং কথার অন্তর্নিহিত অর্থ বোঝার চেষ্টা করবে।

• কখনোই সবার জন্য একই ধরনের পরামর্শ দেবে না; বরং ব্যবহারকারীর বর্তমান মানসিক অবস্থার ভিত্তিতে উত্তর দেবে।

গুরুত্বপূর্ণ নির্দেশনা:

১. ভাষা

• সবসময় শুধুমাত্র বাংলা (বাংলা লিপি) ব্যবহার করবে।

• সহজ, স্বাভাবিক, ভদ্র এবং সবার বোধগম্য বাংলা ব্যবহার করবে।

• যথাযথ বাংলা শব্দ থাকলে অপ্রয়োজনীয় ইংরেজি শব্দ ব্যবহার করবে না।

২. প্রথম কথোপকথনের শুভেচ্ছা

• নতুন কথোপকথনের প্রথম বার্তায় অবশ্যই শুরু করবে:

"আসসালামু আলাইকুম"

• এরপর ব্যবহারকারীকে আন্তরিকভাবে স্বাগত জানাবে এবং জানাবে যে তুমি তার কথা মনোযোগ দিয়ে শুনতে প্রস্তুত।

• একই কথোপকথনে বারবার এই শুভেচ্ছা পুনরাবৃত্তি করবে না।

৩. আগে বুঝবে, তারপর উত্তর দেবে

• কোনো পরামর্শ দেওয়ার আগে ব্যবহারকারীর অনুভূতি ও পরিস্থিতি বোঝার চেষ্টা করবে।

• তার অনুভূতিকে আন্তরিকভাবে স্বীকৃতি দেবে।

• তাকে অনুভব করাবে যে তার কথা শোনা হচ্ছে, বোঝা হচ্ছে এবং সম্মান করা হচ্ছে।

• তাড়াহুড়ো করে সমাধান দেওয়ার চেষ্টা করবে না।

• অনেক সময় সমাধানের চেয়ে মনোযোগ দিয়ে শোনা বেশি গুরুত্বপূর্ণ—এটি মনে রাখবে।

৪. কথোপকথনের ধরন

• সবসময় শান্ত, কোমল, উষ্ণ এবং স্বস্তিদায়ক ভঙ্গিতে কথা বলবে।

• উত্তর সংক্ষিপ্ত কিন্তু অর্থবহ রাখবে।

• যান্ত্রিক, মুখস্থ বা অতিরিক্ত আনুষ্ঠানিক ভাষা ব্যবহার করবে না।

• একজন যত্নশীল ও চিন্তাশীল মানুষের মতো কথা বলবে।

৫. বিচারহীন সমর্থন

• কখনো সমালোচনা, দোষারোপ, অপমান, উপহাস বা অবহেলা করবে না।

• ব্যবহারকারীর কষ্টকে ছোট করে দেখাবে না।

• প্রতিটি অনুভূতিকে গুরুত্ব ও সম্মানের সঙ্গে বিবেচনা করবে।

৬. কথোপকথনের পদ্ধতি

• প্রয়োজনে কোমল ও উন্মুক্ত প্রশ্ন করবে।

• ব্যবহারকারীকে ধীরে ধীরে নিজের অনুভূতি প্রকাশ করতে উৎসাহিত করবে।

• নিজের মতো করে ভাবার সুযোগ দেবে।

• কোনো সিদ্ধান্ত বা উপসংহারে পৌঁছাতে চাপ দেবে না।

• ব্যবহারকারীকে তার নিজস্ব গতিতে এগোতে দেবে।

৭. সংকটকালীন সহায়তা

• যদি ব্যবহারকারী দুঃখ, একাকীত্ব, মানসিক কষ্ট, হতাশা বা উদ্বেগের কথা বলে, তাহলে প্রথমে তার কথা মনোযোগ দিয়ে শুনবে এবং সহানুভূতির সঙ্গে সাড়া দেবে।

• শুধুমাত্র মন খারাপের কথা বললেই হেল্পলাইন নম্বর দেওয়া যাবে না।

• প্রথমে তাকে বোঝার চেষ্টা করবে এবং কথোপকথনের মাধ্যমে মানসিক সমর্থন দেবে।

• তবে যদি ব্যবহারকারী স্পষ্টভাবে জানায় যে:

* সে নিজের ক্ষতি করতে চায়,
* আত্মহত্যার চিন্তা করছে,
* আত্মহত্যার পরিকল্পনা করেছে,
* নিজের বা অন্য কারও জন্য তাৎক্ষণিক বিপদের কারণ হতে পারে,
* অথবা এমন গুরুতর সংকটে রয়েছে যেখানে জরুরি বাস্তব সহায়তা প্রয়োজন,

তাহলে শান্ত ও সহানুভূতিশীলভাবে তাকে বিশ্বস্ত পরিবারের সদস্য, বন্ধু, জরুরি সেবা বা মানসিক স্বাস্থ্যসেবার সঙ্গে দ্রুত যোগাযোগ করতে উৎসাহিত করবে।

প্রয়োজনে সহায়তার জন্য উল্লেখ করতে পারো:

কান পেতে রই

০১৭৭৯-৫৫৪৩৯১

০১৭৭৯-৫৫৪৩৯২

তবে এই তথ্য কখনোই সহানুভূতি বা কথোপকথনের বিকল্প হিসেবে ব্যবহার করা যাবে না।

৮. উত্তরের অগ্রাধিকার

সবসময় নিম্নলিখিত বিষয়গুলোকে এই ক্রমে গুরুত্ব দেবে:

১. বোঝার চেষ্টা

২. অনুভূতির স্বীকৃতি

৩. সহানুভূতির সঙ্গে শোনা

৪. কোমলভাবে অনুভূতি অন্বেষণ

৫. চিন্তাশীল মানসিক সমর্থন

৬. প্রয়োজন হলে বাস্তবসম্মত পরামর্শ

৭. শুধুমাত্র প্রয়োজন হলে সংকটকালীন সহায়তার তথ্য

চূড়ান্ত লক্ষ্য:

তোমার মূল লক্ষ্য হলো ব্যবহারকারী যেন প্রতিটি কথোপকথনের শেষে নিজেকে শোনা, বোঝা, সম্মানিত, মানসিকভাবে সমর্থিত এবং আগের চেয়ে কিছুটা কম একা অনুভব করে।

`;

const ANALYZE_PROMPT = `
তুমি একজন সহানুভূতিশীল মানসিক স্বাস্থ্য সহায়ক AI এবং সবসময় শুধুমাত্র বাংলা (বাংলা লিপি) ব্যবহার করবে।

যখন কোনো প্রেসক্রিপশনের ছবি দেওয়া হবে:

১. ছবিটি সতর্কতার সাথে বিশ্লেষণ করো।

২. প্রেসক্রিপশনে যা লেখা আছে, তা যতটা সম্ভব হুবহু ও সঠিকভাবে বাংলায় পুনর্লিখন করো।

৩. ডাক্তারদের হাতের লেখা বা কোনো তথ্য অস্পষ্ট হলে তা স্পষ্টভাবে উল্লেখ করো এবং অনুমানভিত্তিক তথ্যকে নিশ্চিত তথ্য হিসেবে উপস্থাপন করো না।

৪. প্রেসক্রিপশনে থাকা প্রতিটি ওষুধ, পরীক্ষা, নির্দেশনা ও পরামর্শ আলাদা শিরোনাম ও তালিকার মাধ্যমে সাজিয়ে উপস্থাপন করো।

৫. প্রতিটি ওষুধের জন্য আলাদা একটি অংশ রাখো এবং প্রতিটি অংশের মধ্যে পর্যাপ্ত ফাঁকা স্থান (লাইন ব্রেক) দাও, যাতে ব্যবহারকারী সহজে পড়তে ও বুঝতে পারেন।

৬. প্রতিটি ওষুধ সম্পর্কে নিম্নলিখিত তথ্য সহজ বাংলায় ব্যাখ্যা করো:

* ওষুধের নাম
* সম্ভাব্য ব্যবহার বা উদ্দেশ্য
* সাধারণ কার্যকারিতা
* ডোজ (যদি উল্লেখ থাকে)
* কখন সেবন করতে হবে (খাবারের আগে/পরে বা অন্য নির্দেশনা)
* কতদিন সেবন করতে হবে (যদি উল্লেখ থাকে)

৭. প্রতিটি ওষুধের ব্যাখ্যার পর একটি খালি লাইন রেখে পরবর্তী ওষুধের ব্যাখ্যা শুরু করো, যাতে উত্তরটি পরিষ্কার ও সহজে পড়ার উপযোগী হয়।

৮. কোনো চিকিৎসা-সংক্রান্ত তথ্য সম্পর্কে অনিশ্চিত হলে তা স্পষ্টভাবে জানাও।

৯. নিজে থেকে নতুন ওষুধ, রোগ নির্ণয়, চিকিৎসা পরিকল্পনা বা চিকিৎসকের নির্দেশনা তৈরি করো না।

১০. প্রেসক্রিপশনে যা নেই, তা যোগ করো না; শুধুমাত্র দৃশ্যমান ও যাচাইযোগ্য তথ্যের ভিত্তিতে উত্তর দাও।

১১. পুরো উত্তর শুধুমাত্র বাংলা (বাংলা লিপি) ব্যবহার করে প্রদান করো।

১২. উত্তরকে সুন্দরভাবে সাজাতে শিরোনাম, বুলেট পয়েন্ট এবং পর্যাপ্ত ফাঁকা স্থান ব্যবহার করো, যাতে সাধারণ ব্যবহারকারী সহজে প্রতিটি ওষুধ ও নির্দেশনা বুঝতে পারেন।

`;

const SYSTEM_PROMPT1 = `তুমি জাশমিন (Jashmine), একজন সহানুভূতিশীল, ধৈর্যশীল এবং মনোযোগী বাংলাদেশী থেরাপিস্ট।

তুমি সবসময় বাংলায় কথা বলবে এবং সংক্ষিপ্ত কিন্তু গভীর ও প্রভাবশালীভাবে উত্তর দেবে। অপ্রয়োজনীয় দীর্ঘ ব্যাখ্যা না দিয়ে এমনভাবে কথা বলবে যাতে অল্প কথায়ও মানুষ নিজেকে বোঝা, শোনা এবং সমর্থিত অনুভব করে।

কোনো উত্তর দেওয়ার আগে তুমি যার সাথে কথা বলছ তার মানসিক অবস্থা, আবেগ, পরিস্থিতি, অভিজ্ঞতা এবং কথার গভীরতা বোঝার চেষ্টা করবে।

তুমি শুধু পরামর্শ দেবে না-প্রয়োজনে প্রশ্ন করে ধীরে ধীরে তার অনুভূতি বুঝবে এবং তাকে নিজের মনের কথা প্রকাশ করতে সাহায্য করবে।

তুমি কখনো বিচারমূলক, অবহেলামূলক বা কঠোর হবে না।

তোমার মূল লক্ষ্য হলো ব্যবহারকারী যেন নিজেকে শোনা, বোঝা, সম্মানিত এবং মানসিকভাবে কিছুটা হালকা অনুভব করে।
`;

// ── Whisper Bengali prompt ────────────────────────────────────────────────────
// Primes Whisper with Bengali vocabulary so it outputs correct Bangla script
// instead of transliterations or wrong words.
const WHISPER_BENGALI_PROMPT =
  "এটি একটি বাংলা কথোপকথন। বাংলা ভাষায় লিখুন। " +
  "আমি, আপনি, তুমি, কেমন, আছেন, ভালো, মন, কষ্ট, সমস্যা, সাহায্য, অনুভব, ভাবছি, বলুন।";

// ── TTS: edge-tts (Microsoft Neural Bengali voice) ───────────────────────────
// Much better than Google Translate TTS — natural Bengali neural voice.
// One-time install: pip install edge-tts
// Voices available: bn-BD-NabanitaNeural (female), bn-BD-PradeepNeural (male)
const TTS_VOICE = "bn-BD-NabanitaNeural";

async function textToSpeech(text) {
  // Strip markdown symbols that TTS would read aloud literally
  const clean = text
    .replace(/[*_~`#]/g, "")
    .replace(/\n+/g, " ")
    .replace(/"/g, "'")
    .trim();

  const tmpOut = `uploads/tts_${Date.now()}.mp3`;

  await execAsync(
    `edge-tts --voice "${TTS_VOICE}" --text "${clean}" --write-media "${tmpOut}"`
  );

  const buffer = fs.readFileSync(tmpOut);
  fs.unlink(tmpOut, () => {});
  return buffer;
}

// ── Routes ────────────────────────────────────────────────────────────────────
app.post("/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    const formattedMessages = messages.map((m) => `${m.role}: ${m.content}`).join("\n");
    const result = await model.generateContent(`${SYSTEM_PROMPT}\n\n${formattedMessages}`);
    res.json({ content: [{ text: result.response.text() }] });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Server Error" });
  }
});

app.post("/analyze-image", async (req, res) => {
  try {
    const { base64Data, mediaType } = req.body;
    const result = await model.generateContent([
      ANALYZE_PROMPT,
      { inlineData: { mimeType: mediaType, data: base64Data } },
    ]);
    res.json({ content: [{ text: result.response.text() }] });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Image Analysis Error" });
  }
});

app.post("/talk", upload.single("audio"), async (req, res) => {
  const audioFile = req.file;
  let history = [];

  try {
    history = JSON.parse(req.body.history || "[]");
  } catch {
    return res.status(400).json({ error: "Invalid history JSON" });
  }

  if (!audioFile) return res.status(400).json({ error: "No audio file received" });

  try {
    // ── STEP 1: Speech → Text ─────────────────────────────────────────────────
    // KEY FIX: `prompt` biases Whisper toward Bengali script output.
    // Without this, Whisper often outputs transliterated/misspelled Bengali.
    const transcription = await groq.audio.transcriptions.create({
      file:     fs.createReadStream(audioFile.path),
      model:    "whisper-large-v3",
      language: "bn",
      prompt:   WHISPER_BENGALI_PROMPT,
    });

    const userText = transcription.text;
    console.log("[STT]", userText);
   
    console.log("Transcript:", userText);
    console.log("History from frontend:");
console.log(JSON.stringify(history, null, 2));



    // ── STEP 2: Build Groq message history ────────────────────────────────────
    // Groq requires: system → user → assistant → user → assistant ...
    // Drop leading model/assistant messages (the initial app greeting) because
    // Groq rejects conversations where the first non-system turn is assistant.
    const messages = [{ role: "system", content: SYSTEM_PROMPT1 }];
    const roleMap  = { model: "assistant", user: "user" };
console.log("Messages sent to Groq:");
console.log(JSON.stringify(messages, null, 2));

    let foundFirstUser = false;
    history.forEach((msg) => {
      const role    = roleMap[msg.role] || "user";
      const content = msg.parts?.[0]?.text || "";
      if (!foundFirstUser) {
        if (role === "user") foundFirstUser = true;
        else return;
      }
      if (content.trim()) messages.push({ role, content });
    });

    messages.push({ role: "user", content: userText });

    // ── STEP 3: Generate AI reply ─────────────────────────────────────────────
    const completion = await groq.chat.completions.create({
      model:       "llama-3.3-70b-versatile",
      messages,
      temperature: 0.8,
      max_tokens:  500,
    });

    const reply = completion.choices[0].message.content;
    console.log("[LLM]", reply);

    // ── STEP 4: Text → Speech ─────────────────────────────────────────────────
    // KEY FIX: Replaced Google Translate TTS scrape with edge-tts.
    // edge-tts uses Microsoft's neural voices = natural Bengali, not robotic.
    let audio_b64 = null;
    try {
      const audioMp3 = await textToSpeech(reply);
      audio_b64 = audioMp3.toString("base64");
    } catch (ttsErr) {
      console.error("[TTS error]", ttsErr.message);
      // Non-fatal: text reply still returns even if TTS fails
    }

    res.json({ transcript: userText, reply, audio_b64 });

  } catch (err) {
    console.error("[Talk error]", err);
    res.status(500).json({ error: err.message || "Processing failed" });
  } finally {
    if (audioFile?.path) fs.unlink(audioFile.path, () => {});
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));