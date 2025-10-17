import path from "path";

export const extractFileNameAndExtension = (
  fileNameWithExtension: string
): { fileName: string; extension: string } => {
  const extensionWithDot = path.extname(fileNameWithExtension);
  const extension = extensionWithDot.slice(1);
  const fileName = path.basename(fileNameWithExtension, extensionWithDot);
  return { fileName, extension: extension };
};

export const parseIntoHtmlList = (text: string): string => {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("*"))
    .map((line) => line.replace(/^\*\s?/, ""))
    .filter((line) => line.length > 0);

  if (lines.length === 0) return "";

  return `<ul>${lines.map((line) => `<li>${line}</li>`).join("")}</ul>`;
};
