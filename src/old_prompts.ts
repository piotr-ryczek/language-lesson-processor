// const cleanupPrompt = `
// You are given the output of a previous analysis of a student's English statement.
// Your task is to clean it up so that it contains only two parts in plain text:

// The corrected statement (in natural, fluent English).

// The explanation (in ${language}) of the corrections.

// Rules:

// Remove any headers like “Corrected Version”, “Explanation”, “1.”, “2.”, or similar.

// Remove any introductory phrases like “Okay, here’s my analysis…” or “Alternatively…”.

// Keep only the corrected statement, the explanation and the list of new words and phrases.

// Keep the order: first the corrected statement, then the explanation, then the list of new words and phrases.

// Do not add extra comments or formatting.

// Input:`;

// const jsonPrompt = `
// You are given a cleaned-up student's statement analysis containing:

// The corrected statement in natural, fluent English.

// The explanation of corrections in ${language}.

// Transform it to correct JSON format with the following structure:
// {
//   "corrected": "<corrected statement>",
//   "explanation": "<explanation in ${language}>"
// }

// Rules:
// - Use only double quotes " for keys and string values.
// - Escape any double quotes inside values using \\\".
// - Do not use typographic quotes ‘ ’ or “ ”.
// - Do not add comments or extra text outside the JSON.
// - Generate JSON that can be parsed by JSON.parse() in JavaScript.

// Input:`;
