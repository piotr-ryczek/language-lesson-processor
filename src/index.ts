import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { extractFileNameAndExtension } from "./helpers";
import {
  copyFileIntoWsl,
  transformFileToWav,
  copyFileFromWsl,
  removeLocalAudioFiles,
  transcribeAudio,
  parseDataChunks,
  saveIntoTranscriptionFile,
  removeWindowsWavFile,
  loadFromTranscriptionFile,
  setupLmStudioClient,
  performDialoguesReasoning,
  performReasoning,
  generateHtml,
  saveIntoHtmlFile,
  copyHtmlToWindows,
  removeLocalHtmlFile,
  saveIntoDialoguesPartsFile,
  loadFromDialoguesPartsFile,
} from "./stepMethods";

const argv = yargs(hideBin(process.argv)).parse();

const { f: fileName, s: startFrom = 0 } = argv as unknown as {
  f: string;
  s: number; // 0 (default): do all steps / 1: from creating dialogues parts / 2: from performing reasoning
};

const startProcessing = async (
  originalFileNameWithExtension: string,
  startFrom: number = 0
) => {
  const { fileName, extension } = extractFileNameAndExtension(
    originalFileNameWithExtension
  );

  const model = await setupLmStudioClient(10);

  const audioWavFileName = `${fileName}.wav`;
  const transcriptionFileName = `${fileName}.txt`;
  const dialoguesPartsFileName = `${fileName}-dialogues-parts.json`;
  const htmlFileName = `${fileName}.html`;

  if (startFrom === 0) {
    // Step [1]
    copyFileIntoWsl(1, originalFileNameWithExtension);

    // Step [2]
    await transformFileToWav(
      2,
      originalFileNameWithExtension,
      audioWavFileName
    );

    // Step [3]
    copyFileFromWsl(3, audioWavFileName);

    // Step [4]
    removeLocalAudioFiles(4, originalFileNameWithExtension, audioWavFileName);

    // Step [5]
    const dataChunks = await transcribeAudio(5, audioWavFileName);

    // Step [6]
    const parsedDataChunks = parseDataChunks(6, dataChunks.join(""));

    // Step [7]
    saveIntoTranscriptionFile(7, parsedDataChunks, transcriptionFileName);

    // Step [8]
    removeWindowsWavFile(8, audioWavFileName);
  }

  if (startFrom === 0 || startFrom === 1) {
    // Step [9]
    const dataParts = loadFromTranscriptionFile(9, transcriptionFileName);

    // Step [10]
    const dialoguesParts = await performDialoguesReasoning(
      10,
      model,
      dataParts
    );

    // Step [11]
    saveIntoDialoguesPartsFile(11, dialoguesParts, dialoguesPartsFileName);
  }

  if (startFrom === 0 || startFrom === 1 || startFrom === 2) {
    // Step [12]
    const dialoguesParts = loadFromDialoguesPartsFile(
      12,
      dialoguesPartsFileName
    );

    // Step [13]
    const reasoningResults = await performReasoning(13, model, dialoguesParts);

    // Step [14]
    const html = generateHtml(14, dialoguesParts, reasoningResults);

    // Step [15]
    saveIntoHtmlFile(15, htmlFileName, html);

    // Step [16]
    copyHtmlToWindows(16, htmlFileName);

    // Step [17]
    removeLocalHtmlFile(17, htmlFileName);
  }
};

startProcessing(fileName, startFrom);
