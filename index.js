import express from "express";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import fs from "fs/promises";

const app = express();
const upload = multer(); //recording

const ai = new GoogleGenAI({ apikey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = "gemini-2.5-flash";
app.use(express.json());

app.post("/generate-text", async (req, res) => {
  const { prompt } = req.body; // object destructuring
  // debugging
  console.log({ prompt });

  // guard clause
  if (!prompt || typeof prompt !== "string") {
    res.status(400).json({
      success: false,
      message: "Prompt harus berupa string!",
      data: null,
    });
    return;
  }

  try {
    const aiResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ text: prompt }],
      //config AI
      config: {
        systemInstruction: "Harus dibalas dalam bahasa Jawa secara acak.",
      },
    });

    res.status(200).json({
      success: true,
      message: "Berhasil dijawab Gemini!",
      data: aiResponse.text,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Gagal, server lagi bermasalah!",
      data: null,
    });
  }
});

app.post("/generate-from-image", upload.single("image"), async (req, res) => {
  const { prompt } = req.body;
  const base64Image = req.file.buffer.toString("base64");

  try {
    const aiResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt, type: "text" },
        { inlineData: { data: base64Image, mimeType: req.file.mimetype } },
      ],
    });
    res.status(200).json({
      success: true,
      message: "Berhasil dijawab Gemini!",
      data: aiResponse.text,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Gagal, server lagi bermasalah!",
      data: null,
    });
  }
});

app.post(
  "/generate-from-document",
  upload.single("document"),
  async (req, res) => {
    const { prompt } = req.body;
    const base64Document = req.file.buffer.toString("base64");

    try {
      const aiResponse = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            text: prompt ?? "Buatkan ringkasan dari dokumen berikut",
            type: "text",
          },
          { inlineData: { data: base64Document, mimeType: req.file.mimetype } },
        ],
      });
      res.status(200).json({
        success: true,
        message: "Berhasil dijawab Gemini!",
        data: aiResponse.text,
      });
    } catch (e) {
      console.log(e);
      res.status(500).json({
        success: false,
        message: "Gagal, server lagi bermasalah!",
        data: null,
      });
    }
  }
);

app.post("/generate-from-audio", upload.single("audio"), async (req, res) => {
  const { prompt } = req.body;
  const base64Audio = req.file.buffer.toString("base64");

  try {
    const aiResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          text: prompt ?? "Buatkan transkrip dari rekaman berikut",
          type: "text",
        },
        { inlineData: { data: base64Audio, mimeType: req.file.mimetype } },
      ],
    });
    res.status(200).json({
      success: true,
      message: "Berhasil dijawab Gemini!",
      data: aiResponse.text,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Gagal, server lagi bermasalah!",
      data: null,
    });
  }
});

// run serve
app.listen(
  3000, // port yang akan diakses
  () => {
    console.log("Server Ready Port 3000");
  }
);
