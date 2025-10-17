import path from "path";
import "dotenv/config";

export const audioLessonsPath = process.env.AUDIO_LESSONS_PATH || "";
export const audioLessonsWinPath = process.env.AUDIO_LESSONS_WIN_PATH || "";
export const whisperModelPath = process.env.WHISPER_MODEL_PATH || "";
export const whisperModelWinPath = process.env.WHISPER_MODEL_WIN_PATH || "";

export const modelName = process.env.MODEL_NAME || "";

export const audioFolder = path.join(__dirname, process.env.AUDIO_FOLDER || "");
export const transcriptionFolder = path.join(
  __dirname,
  process.env.TRANSCRIPTION_FOLDER || ""
);
export const htmlFolder = path.join(__dirname, process.env.HTML_FOLDER || "");
