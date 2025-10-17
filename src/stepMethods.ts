import { LLM, LMStudioClient } from "@lmstudio/sdk";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import util from "util";

import {
  audioLessonsPath,
  audioLessonsWinPath,
  modelName,
  whisperModelWinPath,
  audioFolder,
  transcriptionFolder,
  htmlFolder,
} from "./config";
import { parseIntoHtmlList } from "./helpers";

const execPromise = util.promisify(exec);

export const removeLocalHtmlFile = (step: number, htmlFileName: string) => {
  console.log(`[Step ${step}] Starting to remove local HTML file...`);
  fs.unlinkSync(path.join(htmlFolder, htmlFileName));
  console.log(
    `[Step ${step}] HTML file removed from local filesystem successfully.`
  );
};

export const copyHtmlToWindows = (step: number, htmlFileName: string) => {
  console.log(`[Step ${step}] Starting to copy HTML file to Windows...`);
  fs.copyFileSync(
    path.join(htmlFolder, htmlFileName),
    path.join(audioLessonsPath, htmlFileName)
  );
  console.log(`[Step ${step}] HTML file copied to Windows successfully.`);
};

export const saveIntoHtmlFile = (
  step: number,
  htmlFileName: string,
  html: string
) => {
  console.log(`[Step ${step}] Starting to save HTML file...`);
  fs.writeFileSync(path.join(htmlFolder, htmlFileName), html);
  console.log(`[Step ${step}] HTML file saved successfully.`);
};

export const generateHtml = (
  step: number,
  dialoguesParts: string[],
  reasoningResults: { corrected: string; explanation: string }[]
): string => {
  console.log(`[Step ${step}] Starting to generate HTML...`);

  function nl2br(str: string): string {
    return str.replace(/\n/g, "<br>");
  }

  const templatePath = path.join(__dirname, "../template.txt");
  const templateContent = fs.readFileSync(templatePath, "utf8");

  let entriesHtml = "";
  for (let i = 0; i < dialoguesParts.length; i++) {
    const original = dialoguesParts[i];
    const { corrected, explanation } = reasoningResults[i];

    entriesHtml += `
      <div class="entry">
        <div class="label">Oryginalny tekst:</div>
        <div class="value">${nl2br(original)}</div>
        <div class="label">Poprawiony tekst:</div>
        <div class="value">${nl2br(corrected)}</div>
        <div class="label">Wyjaśnienie:</div>
        <div class="value">${nl2br(explanation)}</div>
      </div>
    `;
  }

  const html = templateContent.replace("{content}", entriesHtml);

  console.log(`[Step ${step}] HTML generated successfully.`);

  return html;
};

export const performReasoning = async (
  step: number,
  model: LLM,
  dialoguesParts: string[]
): Promise<{ corrected: string; explanation: string }[]> => {
  console.log(`[Step ${step}] Starting to perform reasoning...`);
  const language = "Polish";

  const correctionPrompt = `
  You are an experienced English tutor helping students improve their spoken English.
  You are given one transcribed student's statement from a lesson.
  Your task is to review it and produce corrected version - rewrite the statement so that it is grammatically correct, natural, and fluent in spoken English. Keep the original meaning and tone. You can add more sophisticated vocabulary but without changing the original meaning. If it is already correct, leave it unchanged.

  Provide only the corrected statement, do not add any extra comments or formatting.
  
  Input:`;

  const explanationPrompt = `
  You are an English tutor helping students improve their spoken English.
  You will receive two versions of the same statement: the original and the corrected one.
  Compare them and briefly explain (in ${language}) why given changes were made. 
  Be concise and clear.

  Output only the explanation text in form of list with found changes — no introductions, no headers, no quotes, no formatting, no original text, no corrected text. Only explanation.`;

  const results: { corrected: string; explanation: string }[] = [];

  console.log(`Processing ${dialoguesParts.length} dialogues parts...`);

  for (const [index, dialoguePart] of dialoguesParts.entries()) {
    console.log(`${index + 1} / ${dialoguesParts.length} correcting...`);
    const { content: correctedContent } = await model.respond(
      `${correctionPrompt}${dialoguePart}`
    );

    console.log(`${index + 1} / ${dialoguesParts.length} explaining...`);
    const { content: explanationContent } = await model.respond(
      `${explanationPrompt}. Inputs: 
      Original text: ${dialoguePart} 
      
      Corrected text: ${correctedContent}`
    );

    results.push({
      corrected: correctedContent,
      explanation: parseIntoHtmlList(explanationContent),
    });

    console.log(`${index + 1} / ${dialoguesParts.length} processed.`);
  }

  console.log(`[Step ${step}] Reasoning performed successfully.`);

  return results;
};

export const performDialoguesReasoning = async (
  step: number,
  model: LLM,
  dataParts: string[]
): Promise<string[]> => {
  console.log(`[Step ${step}] Starting to perform dialogues reasoning...`);

  const jsonParts = JSON.stringify(dataParts);

  const prompt = `You are given an array of transcribed text segments from an English lesson with a tutor.
    Your task is to combine these segments into full, coherent statements.
    Each output array item should represent a complete, logical, and self-contained statement — not cut off or incomplete.
    Do not modify, correct, or rephrase any words. Only merge the original segments so that each statement makes sense on its own.
    Longer statements are preferred if they remain logically consistent.
    Return the result in the same JSON array format as the input, without any JSON formatting tags (no code block or explanation).
    Each array element in the output must correspond to one complete statement. 

    Input: ${jsonParts}`;

  const { content } = await model.respond(prompt);

  console.log(`[Step ${step}] Dialogues reasoning performed successfully.`);

  return JSON.parse(content);
};

export const loadFromTranscriptionFile = (
  step: number,
  transcriptionFileName: string
) => {
  console.log(
    `[Step ${step}] Starting to load data chunks from transcription file...`
  );

  const data = fs.readFileSync(
    path.join(transcriptionFolder, transcriptionFileName),
    "utf8"
  );

  const parsedData = JSON.parse(data);

  console.log(
    `[Step ${step}] Data chunks loaded from transcription file successfully.`
  );

  return parsedData;
};

export const removeWindowsWavFile = (step: number, wavFileName: string) => {
  console.log(`[Step ${step}] Starting to remove Windows WAV file...`);
  fs.unlinkSync(path.join(audioLessonsPath, wavFileName));
  console.log(`[Step ${step}] Windows WAV file removed successfully.`);
};

export const saveIntoTranscriptionFile = (
  step: number,
  parsedDataChunks: string[],
  transcriptionFileName: string
) => {
  console.log(
    `[Step ${step}] Starting to save data chunks into transcription file...`
  );

  fs.writeFileSync(
    path.join(transcriptionFolder, transcriptionFileName),
    JSON.stringify(parsedDataChunks)
  );

  console.log(
    `[Step ${step}] Data chunks saved into transcription file successfully.`
  );
};

export const parseDataChunks = (step: number, dataChunks: string) => {
  console.log(`[Step ${step}] Starting to parse data chunks...`);

  const parts = dataChunks.split(
    /\[\s*\d{2}:\d{2}:\d{2}(?:\.\d+)?\s*-->\s*\d{2}:\d{2}:\d{2}(?:\.\d+)?\s*\]/
  );

  const finalParts = parts
    .map((part) => {
      return part
        .replace(/[\r\n]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    })
    .filter(Boolean);

  console.log(`[Step ${step}] Data chunks parsed successfully.`);

  return finalParts;
};

export const transcribeAudio = async (step: number, fileName: string) => {
  console.log(`[Step ${step}] Starting to transcribe audio...`);
  const { spawn } = await import("child_process");

  const command = "bash";
  const args = [
    "-ic",
    `win-whisper -m "${whisperModelWinPath}" -f "${audioLessonsWinPath}\\${fileName}"`,
  ];

  const whisperProc = spawn(command, args, {
    stdio: ["ignore", "pipe", "pipe"],
  });

  whisperProc.stdout.setEncoding("utf8");
  whisperProc.stderr.setEncoding("utf8");

  const chunks: string[] = [];
  whisperProc.stdout.on("data", (chunk) => {
    chunks.push(chunk);
  });

  return new Promise<string[]>((resolve, reject) => {
    whisperProc.on("close", (code) => {
      if (code === 0) {
        console.log(`[Step ${step}] Audio transcribed successfully.`);
        resolve(chunks);
      } else {
        reject(new Error(`whisper process exited with code ${code}`));
      }
    });
    whisperProc.on("error", (err) => reject(err));
  });
};

export const removeLocalAudioFiles = (
  step: number,
  originalFileNameWithExtension: string,
  wavFileName: string
) => {
  console.log(`[Step ${step}] Starting to remove local audio files...`);

  fs.unlinkSync(path.join(audioFolder, originalFileNameWithExtension));
  fs.unlinkSync(path.join(audioFolder, wavFileName));

  console.log(
    `[Step ${step}] File removed from local filesystem successfully.`
  );
};

export const copyFileFromWsl = (step: number, wavFileName: string) => {
  console.log(`[Step ${step}] Starting to copy file from WSL into Windows...`);

  fs.copyFileSync(
    path.join(audioFolder, wavFileName),
    path.join(audioLessonsPath, wavFileName)
  );

  console.log(`[Step ${step}] File copied from WSL into Windows successfully.`);
};

export const transformFileToWav = async (
  step: number,
  originalFileNameWithExtension: string,
  wavFileName: string
) => {
  console.log(`[Step ${step}] Starting to transform file to WAV...`);

  const command = `ffmpeg -i "${audioFolder}/${originalFileNameWithExtension}" -ar 16000 -ac 1 -c:a pcm_s16le -f wav "${audioFolder}/${wavFileName}"`;

  await execPromise(command);

  console.log(`[Step ${step}] File transformed to WAV successfully.`);
};

export const copyFileIntoWsl = (
  step: number,
  originalFileNameWithExtension: string
) => {
  console.log(`[Step ${step}] Starting to copy file into WSL...`);

  fs.copyFileSync(
    `${audioLessonsPath}/${originalFileNameWithExtension}`,
    path.join(audioFolder, originalFileNameWithExtension)
  );

  console.log(`[Step ${step}] File copied from Windows into WSL successfully.`);
};

export const saveIntoDialoguesPartsFile = (
  step: number,
  dialoguesParts: string[],
  dialoguesPartsFileName: string
) => {
  console.log(`[Step ${step}] Starting to save dialogues parts into file...`);
  fs.writeFileSync(
    path.join(transcriptionFolder, dialoguesPartsFileName),
    JSON.stringify(dialoguesParts)
  );
  console.log(`[Step ${step}] Dialogues parts saved into file successfully.`);
};

export const loadFromDialoguesPartsFile = (
  step: number,
  dialoguesPartsFileName: string
) => {
  console.log(`[Step ${step}] Starting to load dialogues parts from file...`);
  const dialoguesParts = JSON.parse(
    fs.readFileSync(
      path.join(transcriptionFolder, dialoguesPartsFileName),
      "utf8"
    )
  );
  console.log(`[Step ${step}] Dialogues parts loaded from file successfully.`);
  return dialoguesParts;
};

// Not step methods

export const setupLmStudioClient = async (step: number): Promise<LLM> => {
  console.log(`Starting to setup LM Studio client...`);

  const lmStudioClient = new LMStudioClient({
    baseUrl: "ws://172.22.160.1:1234",
  });

  const model = await lmStudioClient.llm.model(modelName);

  console.log(`LM Studio client setup successfully.`);

  return model;
};
