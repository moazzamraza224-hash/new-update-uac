// /* =====================================================
//    UNIVERSAL AI CONTROL SYSTEM
//    PLATFORM: GOOGLE GEMINI
//    FILE: validator.js
//    VERSION: 3.5 (SYNCHRONIZED & ENHANCED REPAIR)
//    PURPOSE: Synchronized configuration and quiz validation
// ===================================================== */

// globalThis.UACValidator = (() => {
//     "use strict";

//     // =================================================
//     // 1. CONSTANTS
//     // =================================================

//     const EXPECTED_TEST_RESPONSE = "UAC-RECEIVED-7319";

//     const MAX_RESPONSE_LENGTH = 100000;
//     const MAX_QUESTIONS = 20;
//     const MIN_QUESTIONS = 1;

//     const VALID_SUBJECTS = Object.freeze([
//         "Physics",
//         "Chemistry",
//         "Mathematics"
//     ]);

//     const VALID_LANGUAGES = Object.freeze([
//         "Hindi",
//         "English",
//         "Hinglish"
//     ]);

//     const VALID_LEARNING_MODES = Object.freeze([
//         "quick",
//         "deep",
//         "image",
//         "revision",
//         "question-practice"
//     ]);

//     const VALID_DIFFICULTIES = Object.freeze([
//         "Easy",
//         "Intermediate",
//         "Difficult"
//     ]);

//     const VALID_CLASS_LEVELS = Object.freeze([
//         "Class 11",
//         "Class 12"
//     ]);

//     const VALID_PRACTICE_MODES = Object.freeze([
//         "NCERT Text",
//         "NCERT PYQs",
//         "NCERT Conceptual Practice",
//         "JEE Conceptual Practice",
//         "JEE Level Question"
//     ]);

//     const VALID_PRACTICE_DOMAINS = Object.freeze([
//         "conceptual",
//         "standard"
//     ]);

//     const CONCEPTUAL_REQUIRED_FIELDS = Object.freeze([
//         "question",
//         "options",
//         "correct_index",
//         "hint",
//         "no_pen_logic"
//     ]);

//     const STANDARD_REQUIRED_FIELDS = Object.freeze([
//         "question",
//         "options",
//         "correct_index",
//         "hint",
//         "explanation"
//     ]);

//     // =================================================
//     // 2. COMMON HELPERS
//     // =================================================

//     function toText(value) {
//         return String(value ?? "").trim();
//     }

//     function isPlainObject(value) {
//         return (
//             value !== null &&
//             typeof value === "object" &&
//             !Array.isArray(value)
//         );
//     }

//     function makeResult(passed, status, details = {}) {
//         return {
//             passed: Boolean(passed),
//             status,
//             ...details
//         };
//     }

//     function getEngine() {
//         return globalThis.UACPromptEngine || null;
//     }

//     function getPracticeModule() {
//         return globalThis.UACQuestionPractice || null;
//     }

//     function getExpectedQuestionCount(config) {
//         if (!config || typeof config !== "object") {
//             return null;
//         }

//         const raw =
//             config.quantity !== undefined
//                 ? config.quantity
//                 : config.count;

//         if (raw === undefined || raw === null || raw === "") {
//             return null;
//         }

//         const count = Number(raw);

//         if (
//             !Number.isInteger(count) ||
//             count < MIN_QUESTIONS ||
//             count > MAX_QUESTIONS
//         ) {
//             return NaN;
//         }

//         return count;
//     }

//     function getPracticeMode(config) {
//         if (!config || typeof config !== "object") {
//             return null;
//         }

//         const engine = getEngine();
//         const practiceMod = getPracticeModule();
//         const modeName = toText(config.practiceMode);

//         if (practiceMod && typeof practiceMod.resolveMode === "function") {
//             const resolved = practiceMod.resolveMode(modeName);
//             if (resolved) {
//                 return {
//                     name: resolved.label,
//                     domain: resolved.domain,
//                     ...resolved
//                 };
//             }
//         }

//         if (
//             engine &&
//             engine.PRACTICE_MODES &&
//             modeName &&
//             engine.PRACTICE_MODES[modeName]
//         ) {
//             return {
//                 name: modeName,
//                 ...engine.PRACTICE_MODES[modeName]
//             };
//         }

//         // Backward-compatible fallback
//         if (modeName === "NCERT Text") {
//             return { name: modeName, domain: "standard" };
//         }
//         if (modeName === "NCERT PYQs") {
//             return { name: modeName, domain: "standard" };
//         }
//         if (modeName === "NCERT Conceptual Practice") {
//             return { name: modeName, domain: "conceptual" };
//         }
//         if (modeName === "JEE Conceptual Practice") {
//             return { name: modeName, domain: "conceptual" };
//         }
//         if (modeName === "JEE Level Question") {
//             return { name: modeName, domain: "standard" };
//         }

//         if (config.domain === "conceptual") {
//             return { name: "NCERT Conceptual Practice", domain: "conceptual" };
//         }
//         if (config.domain === "standard") {
//             return { name: "NCERT Text", domain: "standard" };
//         }

//         return null;
//     }

//     function getPracticeDomain(config) {
//         const mode = getPracticeMode(config);
//         if (mode && VALID_PRACTICE_DOMAINS.includes(mode.domain)) {
//             return mode.domain;
//         }

//         const domain = toText(config && config.domain).toLowerCase();
//         return VALID_PRACTICE_DOMAINS.includes(domain) ? domain : "";
//     }

//     function getExpectedFields(domain) {
//         return domain === "conceptual"
//             ? CONCEPTUAL_REQUIRED_FIELDS
//             : STANDARD_REQUIRED_FIELDS;
//     }

//     // =================================================
//     // 3. EXACT RESPONSE TEST
//     // =================================================

//     function exactMatch(
//         actual,
//         expected = EXPECTED_TEST_RESPONSE
//     ) {
//         const received = toText(actual);
//         const expectedText = toText(expected);
//         const passed = received === expectedText;

//         return makeResult(
//             passed,
//             passed ? "EXACT_MATCH" : "MISMATCH",
//             {
//                 expected: expectedText,
//                 received
//             }
//         );
//     }

//     // =================================================
//     // 4. EMPTY RESPONSE CHECK
//     // =================================================

//     function checkEmptyResponse(response) {
//         const received = toText(response);
//         const passed = received.length > 0;

//         return makeResult(
//             passed,
//             passed ? "RESPONSE_RECEIVED" : "EMPTY_RESPONSE"
//         );
//     }

//     // =================================================
//     // 5. CONFIGURATION VALIDATION
//     // =================================================

//     function checkConfiguration(config) {
//         if (!isPlainObject(config)) {
//             return makeResult(
//                 false,
//                 "CONFIGURATION_MISSING",
//                 {
//                     missing: ["subject", "language", "domain"],
//                     invalid: []
//                 }
//             );
//         }

//         const missing = [];
//         const invalid = [];

//         // Subject
//         if (!config.subject) {
//             missing.push("subject");
//         } else if (!VALID_SUBJECTS.includes(config.subject)) {
//             invalid.push("subject");
//         }

//         // Language
//         if (!config.language) {
//             missing.push("language");
//         } else if (!VALID_LANGUAGES.includes(config.language)) {
//             invalid.push("language");
//         }

//         // Domain
//         const engine = getEngine();
//         const domains = engine && engine.DOMAINS;

//         if (!config.domain) {
//             missing.push("domain");
//         } else if (
//             domains &&
//             !Object.prototype.hasOwnProperty.call(domains, config.domain)
//         ) {
//             invalid.push("domain");
//         }

//         // Learning Mode
//         if (config.learningMode !== undefined) {
//             if (!VALID_LEARNING_MODES.includes(config.learningMode)) {
//                 invalid.push("learningMode");
//             } else {
//                 const expectedDomain = {
//                     quick: "quick",
//                     deep: "deep",
//                     image: "image",
//                     revision: "revision"
//                 };

//                 if (
//                     config.learningMode !== "question-practice" &&
//                     config.domain !== expectedDomain[config.learningMode]
//                 ) {
//                     invalid.push("learningMode/domain mapping");
//                 }

//                 if (
//                     config.learningMode === "question-practice" &&
//                     !["conceptual", "standard"].includes(config.domain)
//                 ) {
//                     invalid.push("question-practice/domain mapping");
//                 }
//             }
//         }

//         // Practice Configuration
//         const isPractice =
//             config.learningMode === "question-practice" ||
//             (domains && domains[config.domain] && domains[config.domain].practice);

//         if (isPractice) {
//             const practiceMode = getPracticeMode(config);

//             if (!config.practiceMode) {
//                 missing.push("practiceMode");
//             } else if (!practiceMode) {
//                 invalid.push("practiceMode");
//             } else if (practiceMode.domain !== config.domain) {
//                 invalid.push("practiceMode/domain mapping");
//             }

//             // Difficulty
//             if (!config.difficulty) {
//                 missing.push("difficulty");
//             } else if (!VALID_DIFFICULTIES.includes(config.difficulty)) {
//                 invalid.push("difficulty");
//             }

//             // Quantity
//             const count = getExpectedQuestionCount(config);
//             if (count === null) {
//                 missing.push("quantity");
//             } else if (Number.isNaN(count)) {
//                 invalid.push("quantity");
//             }

//             // Class Level
//             if (
//                 config.classLevel &&
//                 !VALID_CLASS_LEVELS.includes(config.classLevel)
//             ) {
//                 invalid.push("classLevel");
//             }

//             // Year Range (applicable to NCERT PYQs)
//             if (practiceMode && practiceMode.name === "NCERT PYQs") {
//                 const years = Number(config.yearRange);

//                 if (
//                     config.yearRange === undefined ||
//                     config.yearRange === null ||
//                     config.yearRange === ""
//                 ) {
//                     missing.push("yearRange");
//                 } else if (
//                     !Number.isInteger(years) ||
//                     years < 1 ||
//                     years > 50
//                 ) {
//                     invalid.push("yearRange");
//                 }
//             }
//         } else {
//             // Normal submode check
//             const selectedDomain =
//                 domains && config.domain ? domains[config.domain] : null;

//             if (selectedDomain && !selectedDomain.practice) {
//                 if (!config.submode) {
//                     missing.push("submode");
//                 } else if (
//                     !Array.isArray(selectedDomain.submodes) ||
//                     !selectedDomain.submodes.includes(config.submode)
//                 ) {
//                     invalid.push("submode");
//                 }
//             }
//         }

//         const passed = missing.length === 0 && invalid.length === 0;

//         return makeResult(
//             passed,
//             passed ? "CONFIGURATION_VALID" : "CONFIGURATION_INVALID",
//             {
//                 missing,
//                 invalid,
//                 learningMode: config.learningMode || null,
//                 domain: config.domain || null,
//                 practiceMode: config.practiceMode || null
//             }
//         );
//     }

//     // =================================================
//     // 6. SUBMODE CHECK
//     // =================================================

//     function checkSubmode(config, response) {
//         if (!config || !config.submode) {
//             return makeResult(true, "SUBMODE_NOT_REQUIRED");
//         }

//         const received = toText(response).toLowerCase();
//         const submode = toText(config.submode).toLowerCase();
//         const passed = received.includes(submode);

//         return makeResult(
//             passed,
//             passed ? "SUBMODE_LABEL_FOUND" : "SUBMODE_LABEL_NOT_FOUND",
//             { expected: config.submode }
//         );
//     }

//     // =================================================
//     // 7. BASIC OUTPUT FORMAT CHECK
//     // =================================================

//     function checkOutputFormat(response) {
//         const received = toText(response);

//         const checks = {
//             nonEmpty: received.length > 0,
//             reasonableLength: received.length <= MAX_RESPONSE_LENGTH,
//             noEmptyMarkdownFence: !/```(?:json)?\s*```/i.test(received)
//         };

//         const passed = Object.values(checks).every(Boolean);

//         return makeResult(
//             passed,
//             passed ? "BASIC_FORMAT_OK" : "FORMAT_WARNING",
//             {
//                 checks,
//                 length: received.length,
//                 maximumLength: MAX_RESPONSE_LENGTH
//             }
//         );
//     }

//     // =================================================
//     // 8. MARKDOWN CLEANUP
//     // =================================================

//     function cleanMarkdownFence(response) {
//         let text = toText(response);
//         text = text.replace(/^\uFEFF/, "");
//         text = text.replace(/^\s*```(?:json)?[ \t]*(?:\r?\n)?/i, "");
//         text = text.replace(/(?:\r?\n)?\s*```\s*$/i, "");
//         return text.trim();
//     }

//     // =================================================
//     // 9. JSON STRING REPAIR (ADVANCED ESCAPE REPAIR)
//     // =================================================

//     function repairJsonString(rawText) {
//         let output = "";
//         let insideString = false;

//         for (let i = 0; i < rawText.length; i++) {
//             const char = rawText[i];

//             if (!insideString) {
//                 output += char;
//                 if (char === '"') insideString = true;
//                 continue;
//             }

//             if (char === '"') {
//                 output += char;
//                 insideString = false;
//                 continue;
//             }

//             if (char === "\\") {
//                 const next = rawText[i + 1];

//                 if (next === undefined) {
//                     output += "\\\\";
//                     continue;
//                 }

//                 const validEscapes = ['"', "\\", "/", "b", "f", "n", "r", "t"];
//                 if (validEscapes.includes(next)) {
//                     output += char + next;
//                     i++;
//                     continue;
//                 }

//                 if (next === "u") {
//                     const hex = rawText.slice(i + 2, i + 6);
//                     if (/^[0-9a-fA-F]{4}$/.test(hex)) {
//                         output += "\\u" + hex;
//                         i += 5;
//                         continue;
//                     }
//                 }

//                 output += "\\\\";
//                 continue;
//             }

//             const code = char.charCodeAt(0);

//             if (code <= 0x1F) {
//                 switch (code) {
//                     case 0x08: output += "\\b"; break;
//                     case 0x09: output += "\\t"; break;
//                     case 0x0A: output += "\\n"; break;
//                     case 0x0C: output += "\\f"; break;
//                     case 0x0D: output += "\\r"; break;
//                     default:
//                         output += "\\u" + code.toString(16).padStart(4, "0");
//                 }
//                 continue;
//             }

//             output += char;
//         }

//         return output;
//     }

//     // =================================================
//     // 10. BALANCED JSON ARRAY EXTRACTION
//     // =================================================

//     function extractBalancedArray(text, startIndex) {
//         let depth = 0;
//         let insideString = false;
//         let escaped = false;

//         for (let i = startIndex; i < text.length; i++) {
//             const char = text[i];

//             if (insideString) {
//                 if (escaped) {
//                     escaped = false;
//                     continue;
//                 }
//                 if (char === "\\") {
//                     escaped = true;
//                     continue;
//                 }
//                 if (char === '"') {
//                     insideString = false;
//                 }
//                 continue;
//             }

//             if (char === '"') {
//                 insideString = true;
//                 continue;
//             }

//             if (char === "[") {
//                 depth++;
//                 continue;
//             }

//             if (char === "]") {
//                 depth--;
//                 if (depth === 0) {
//                     return {
//                         text: text.slice(startIndex, i + 1),
//                         start: startIndex,
//                         end: i + 1
//                     };
//                 }
//                 if (depth < 0) return null;
//             }
//         }

//         return null;
//     }

//     // =================================================
//     // 11. JSON ARRAY EXTRACTION
//     // =================================================

//     function extractJsonArray(response) {
//         const text = cleanMarkdownFence(response);
//         if (!text) throw new Error("JSON_RESPONSE_EMPTY");

//         // Attempt 1: Direct JSON parse
//         try {
//             const parsed = JSON.parse(text);
//             if (!Array.isArray(parsed)) {
//                 throw new Error("JSON_ROOT_MUST_BE_ARRAY");
//             }
//             return { data: parsed, repaired: false, extracted: false };
//         } catch (error) {
//             if (error.message === "JSON_ROOT_MUST_BE_ARRAY") throw error;
//         }

//         let lastError = null;

//         // Attempt 2: Balanced extraction
//         for (
//             let start = text.indexOf("[");
//             start !== -1;
//             start = text.indexOf("[", start + 1)
//         ) {
//             const candidate = extractBalancedArray(text, start);
//             if (!candidate) continue;

//             try {
//                 const parsed = JSON.parse(candidate.text);
//                 if (Array.isArray(parsed)) {
//                     return { data: parsed, repaired: false, extracted: true };
//                 }
//             } catch (error) {
//                 lastError = error;
//             }

//             try {
//                 const repairedText = repairJsonString(candidate.text);
//                 const parsed = JSON.parse(repairedText);
//                 if (Array.isArray(parsed)) {
//                     return { data: parsed, repaired: true, extracted: true };
//                 }
//             } catch (error) {
//                 lastError = error;
//             }
//         }

//         // Attempt 3: Repaired complete text
//         try {
//             const repairedText = repairJsonString(text);
//             const parsed = JSON.parse(repairedText);
//             if (Array.isArray(parsed)) {
//                 return { data: parsed, repaired: true, extracted: false };
//             }
//         } catch (error) {
//             lastError = error;
//         }

//         throw lastError || new Error("JSON_ARRAY_NOT_FOUND");
//     }

//     // =================================================
//     // 12. PUBLIC JSON PARSER
//     // =================================================

//     function parseQuizResponse(response) {
//         if (toText(response).length > MAX_RESPONSE_LENGTH) {
//             return makeResult(
//                 false,
//                 "RESPONSE_TOO_LONG",
//                 {
//                     data: null,
//                     error: "Response exceeds maximum allowed length.",
//                     repaired: false,
//                     extracted: false,
//                     questionCount: 0
//                 }
//             );
//         }

//         try {
//             const result = extractJsonArray(response);

//             return makeResult(
//                 true,
//                 result.repaired
//                     ? "JSON_PARSED_AFTER_REPAIR"
//                     : "JSON_PARSED_SUCCESSFULLY",
//                 {
//                     data: result.data,
//                     error: null,
//                     repaired: result.repaired,
//                     extracted: result.extracted,
//                     questionCount: result.data.length
//                 }
//             );
//         } catch (error) {
//             return makeResult(
//                 false,
//                 "JSON_PARSE_FAILED",
//                 {
//                     data: null,
//                     error: error.message || "UNKNOWN_JSON_ERROR",
//                     repaired: false,
//                     extracted: false,
//                     questionCount: 0
//                 }
//             );
//         }
//     }

//     // =================================================
//     // 13. SINGLE QUESTION VALIDATION
//     // =================================================

//     function validateQuestion(question, index, domain) {
//         const errors = [];
//         const label = `QUESTION_${index + 1}`;

//         if (!isPlainObject(question)) {
//             return {
//                 passed: false,
//                 index,
//                 errors: [`${label}_NOT_OBJECT`]
//             };
//         }

//         if (!VALID_PRACTICE_DOMAINS.includes(domain)) {
//             return {
//                 passed: false,
//                 index,
//                 errors: ["INVALID_PRACTICE_DOMAIN"]
//             };
//         }

//         const requiredFields = getExpectedFields(domain);
//         const actualFields = Object.keys(question);

//         // Required fields check
//         requiredFields.forEach(field => {
//             if (!Object.prototype.hasOwnProperty.call(question, field)) {
//                 errors.push(`${label}_MISSING_${field.toUpperCase()}`);
//             }
//         });

//         // Question text
//         if (typeof question.question !== "string" || !question.question.trim()) {
//             errors.push(`${label}_INVALID_TEXT`);
//         }

//         // Options
//         if (!Array.isArray(question.options)) {
//             errors.push(`${label}_OPTIONS_NOT_ARRAY`);
//         } else {
//             if (question.options.length !== 4) {
//                 errors.push(`${label}_OPTIONS_COUNT_INVALID`);
//             }

//             question.options.forEach((option, optionIndex) => {
//                 if (typeof option !== "string" || !option.trim()) {
//                     errors.push(`${label}_OPTION_${optionIndex + 1}_INVALID`);
//                 }
//             });

//             const normalized = question.options
//                 .filter(x => typeof x === "string")
//                 .map(x => x.trim().toLowerCase());

//             if (normalized.length === 4 && new Set(normalized).size !== 4) {
//                 errors.push(`${label}_DUPLICATE_OPTIONS`);
//             }
//         }

//         // Correct answer index (0, 1, 2, or 3)
//         if (
//             !Number.isInteger(question.correct_index) ||
//             question.correct_index < 0 ||
//             question.correct_index > 3
//         ) {
//             errors.push(`${label}_INVALID_CORRECT_INDEX`);
//         }

//         // Hint
//         if (typeof question.hint !== "string" || !question.hint.trim()) {
//             errors.push(`${label}_INVALID_HINT`);
//         }

//         // Domain-specific explanation
//         const explanationField =
//             domain === "conceptual" ? "no_pen_logic" : "explanation";

//         if (
//             typeof question[explanationField] !== "string" ||
//             !question[explanationField].trim()
//         ) {
//             errors.push(`${label}_INVALID_${explanationField.toUpperCase()}`);
//         }

//         return {
//             passed: errors.length === 0,
//             index,
//             errors
//         };
//     }

//     // =================================================
//     // 14. COMPLETE QUIZ VALIDATION
//     // =================================================

//     function validateQuizResponse(response, config) {
//         const configuration = checkConfiguration(config);

//         if (!configuration.passed) {
//             return makeResult(
//                 false,
//                 "INVALID_QUIZ_CONFIGURATION",
//                 {
//                     errors: [
//                         ...configuration.missing.map(x => `MISSING_${x}`),
//                         ...configuration.invalid.map(x => `INVALID_${x}`)
//                     ],
//                     configuration,
//                     questions: [],
//                     data: null
//                 }
//             );
//         }

//         const domain = getPracticeDomain(config);
//         if (!domain) {
//             return makeResult(
//                 false,
//                 "INVALID_PRACTICE_DOMAIN",
//                 {
//                     errors: ["DOMAIN_MUST_BE_CONCEPTUAL_OR_STANDARD"],
//                     questions: [],
//                     data: null
//                 }
//             );
//         }

//         const parsed = parseQuizResponse(response);
//         if (!parsed.passed) {
//             return makeResult(
//                 false,
//                 "QUIZ_JSON_INVALID",
//                 {
//                     errors: [parsed.error],
//                     parseError: parsed.error,
//                     repaired: false,
//                     expectedCount: getExpectedQuestionCount(config),
//                     actualCount: 0,
//                     questions: [],
//                     data: null
//                 }
//             );
//         }

//         const questions = parsed.data;
//         const errors = [];
//         const expectedCount = getExpectedQuestionCount(config);

//         if (questions.length === 0) {
//             errors.push("QUIZ_HAS_NO_QUESTIONS");
//         }

//         if (questions.length > MAX_QUESTIONS) {
//             errors.push("QUESTION_LIMIT_EXCEEDED");
//         }

//         if (
//             expectedCount !== null &&
//             !Number.isNaN(expectedCount) &&
//             questions.length !== expectedCount
//         ) {
//             errors.push("QUESTION_COUNT_MISMATCH");
//         }

//         const questionReports = questions.map((question, index) => {
//             const report = validateQuestion(question, index, domain);
//             errors.push(...report.errors);
//             return report;
//         });

//         const passed = errors.length === 0;

//         return makeResult(
//             passed,
//             passed ? "QUIZ_VALID" : "QUIZ_VALIDATION_FAILED",
//             {
//                 domain,
//                 practiceMode: config.practiceMode || null,
//                 expectedCount,
//                 actualCount: questions.length,
//                 repaired: parsed.repaired,
//                 extracted: parsed.extracted,
//                 errors,
//                 questions: questionReports,
//                 data: passed ? questions : null,
//                 structuralValidation: true,
//                 factualAccuracyVerified: false
//             }
//         );
//     }

//     // =================================================
//     // 15. QUIZ SCHEMA CHECK
//     // =================================================

//     function checkQuizSchema(response, config) {
//         return validateQuizResponse(response, config);
//     }

//     // =================================================
//     // 16. COMPLETE DIAGNOSTIC REPORT
//     // =================================================

//     function diagnose(config, response, expected) {
//         const configuration = checkConfiguration(config);
//         const emptyResponse = checkEmptyResponse(response);
//         const outputFormat = checkOutputFormat(response);

//         const report = {
//             timestamp: new Date().toISOString(),
//             configuration,
//             response: emptyResponse,
//             outputFormat
//         };

//         if (expected !== undefined) {
//             report.exactMatch = exactMatch(response, expected);
//         }

//         if (config && config.submode) {
//             report.submode = checkSubmode(config, response);
//         }

//         if (getPracticeDomain(config)) {
//             report.quiz = validateQuizResponse(response, config);
//         }

//         const checks = [
//             configuration.passed,
//             emptyResponse.passed,
//             outputFormat.passed
//         ];

//         if (report.exactMatch) checks.push(report.exactMatch.passed);
//         if (report.quiz) checks.push(report.quiz.passed);

//         report.overallStatus = checks.every(Boolean)
//             ? "CHECKS_PASSED"
//             : "CHECKS_FAILED";

//         return report;
//     }

//     // =================================================
//     // 17. PUBLIC API
//     // =================================================

//     return Object.freeze({
//         EXPECTED_TEST_RESPONSE,

//         VALID_SUBJECTS,
//         VALID_LANGUAGES,
//         VALID_LEARNING_MODES,
//         VALID_DIFFICULTIES,
//         VALID_CLASS_LEVELS,
//         VALID_PRACTICE_MODES,
//         VALID_PRACTICE_DOMAINS,

//         CONCEPTUAL_REQUIRED_FIELDS,
//         STANDARD_REQUIRED_FIELDS,

//         MAX_RESPONSE_LENGTH,
//         MAX_QUESTIONS,

//         exactMatch,
//         checkEmptyResponse,
//         checkConfiguration,
//         checkSubmode,
//         checkOutputFormat,
//         diagnose,

//         parseQuizResponse,
//         validateQuestion,
//         validateQuizResponse,
//         checkQuizSchema,

//         cleanMarkdownFence,
//         repairJsonString
//     });

// })();

// /* END OF VALIDATOR.JS */





















// /* =====================================================
//    UNIVERSAL AI CONTROL SYSTEM
//    PLATFORM: GOOGLE GEMINI
//    FILE: validator.js
//    VERSION: 3.5 (SYNCHRONIZED & ENHANCED REPAIR)
//    PURPOSE: Synchronized configuration and quiz validation
// ===================================================== */

// globalThis.UACValidator = (() => {
//     "use strict";

//     // =================================================
//     // 1. CONSTANTS
//     // =================================================

//     const EXPECTED_TEST_RESPONSE = "UAC-RECEIVED-7319";

//     const MAX_RESPONSE_LENGTH = 100000;
//     const MAX_QUESTIONS = 20;
//     const MIN_QUESTIONS = 1;

//     const VALID_SUBJECTS = Object.freeze([
//         "Physics",
//         "Chemistry",
//         "Mathematics"
//     ]);

//     const VALID_LANGUAGES = Object.freeze([
//         "Hindi",
//         "English",
//         "Hinglish"
//     ]);

//     const VALID_LEARNING_MODES = Object.freeze([
//         "quick",
//         "deep",
//         "image",
//         "revision",
//         // 'creator',
//         "question-practice"
//     ]);

//     const VALID_DIFFICULTIES = Object.freeze([
//         "Easy",
//         "Intermediate",
//         "Difficult"
//     ]);

//     const VALID_CLASS_LEVELS = Object.freeze([
//         "Class 11",
//         "Class 12"
//     ]);

//     const VALID_PRACTICE_MODES = Object.freeze([
//         "NCERT Text",
//         "NCERT PYQs",
//         "NCERT Conceptual Practice",
//         "JEE Conceptual Practice",
//         "JEE Level Question"
//     ]);

//     const VALID_PRACTICE_DOMAINS = Object.freeze([
//         "conceptual",
//         "standard"
//     ]);

//     const CONCEPTUAL_REQUIRED_FIELDS = Object.freeze([
//         "question",
//         "options",
//         "correct_index",
//         "hint",
//         "no_pen_logic"
//     ]);

//     const STANDARD_REQUIRED_FIELDS = Object.freeze([
//         "question",
//         "options",
//         "correct_index",
//         "hint",
//         "explanation"
//     ]);

//     // =================================================
//     // 2. COMMON HELPERS
//     // =================================================

//     function toText(value) {
//         return String(value ?? "").trim();
//     }

//     function isPlainObject(value) {
//         return (
//             value !== null &&
//             typeof value === "object" &&
//             !Array.isArray(value)
//         );
//     }

//     function makeResult(passed, status, details = {}) {
//         return {
//             passed: Boolean(passed),
//             status,
//             ...details
//         };
//     }

//     function getEngine() {
//         return globalThis.UACPromptEngine || null;
//     }

//     function getPracticeModule() {
//         return globalThis.UACQuestionPractice || null;
//     }

//     function getExpectedQuestionCount(config) {
//         if (!config || typeof config !== "object") {
//             return null;
//         }

//         const raw =
//             config.quantity !== undefined
//                 ? config.quantity
//                 : config.count;

//         if (raw === undefined || raw === null || raw === "") {
//             return null;
//         }

//         const count = Number(raw);

//         if (
//             !Number.isInteger(count) ||
//             count < MIN_QUESTIONS ||
//             count > MAX_QUESTIONS
//         ) {
//             return NaN;
//         }

//         return count;
//     }

//     function getPracticeMode(config) {
//         if (!config || typeof config !== "object") {
//             return null;
//         }

//         const engine = getEngine();
//         const practiceMod = getPracticeModule();
//         const modeName = toText(config.practiceMode);

//         if (practiceMod && typeof practiceMod.resolveMode === "function") {
//             const resolved = practiceMod.resolveMode(modeName);
//             if (resolved) {
//                 return {
//                     name: resolved.label,
//                     domain: resolved.domain,
//                     ...resolved
//                 };
//             }
//         }

//         if (
//             engine &&
//             engine.PRACTICE_MODES &&
//             modeName &&
//             engine.PRACTICE_MODES[modeName]
//         ) {
//             return {
//                 name: modeName,
//                 ...engine.PRACTICE_MODES[modeName]
//             };
//         }

//         if (modeName === "NCERT Text") {
//             return { name: modeName, domain: "standard" };
//         }
//         if (modeName === "NCERT PYQs") {
//             return { name: modeName, domain: "standard" };
//         }
//         if (modeName === "NCERT Conceptual Practice") {
//             return { name: modeName, domain: "conceptual" };
//         }
//         if (modeName === "JEE Conceptual Practice") {
//             return { name: modeName, domain: "conceptual" };
//         }
//         if (modeName === "JEE Level Question") {
//             return { name: modeName, domain: "standard" };
//         }

//         if (config.domain === "conceptual") {
//             return { name: "NCERT Conceptual Practice", domain: "conceptual" };
//         }
//         if (config.domain === "standard") {
//             return { name: "NCERT Text", domain: "standard" };
//         }

//         return null;
//     }

//     function getPracticeDomain(config) {
//         const mode = getPracticeMode(config);
//         if (mode && VALID_PRACTICE_DOMAINS.includes(mode.domain)) {
//             return mode.domain;
//         }

//         const domain = toText(config && config.domain).toLowerCase();
//         return VALID_PRACTICE_DOMAINS.includes(domain) ? domain : "";
//     }

//     function getExpectedFields(domain) {
//         return domain === "conceptual"
//             ? CONCEPTUAL_REQUIRED_FIELDS
//             : STANDARD_REQUIRED_FIELDS;
//     }

//     // =================================================
//     // 3. EXACT RESPONSE TEST
//     // =================================================

//     function exactMatch(
//         actual,
//         expected = EXPECTED_TEST_RESPONSE
//     ) {
//         const received = toText(actual);
//         const expectedText = toText(expected);
//         const passed = received === expectedText;

//         return makeResult(
//             passed,
//             passed ? "EXACT_MATCH" : "MISMATCH",
//             {
//                 expected: expectedText,
//                 received
//             }
//         );
//     }

//     // =================================================
//     // 4. EMPTY RESPONSE CHECK
//     // =================================================

//     function checkEmptyResponse(response) {
//         const received = toText(response);
//         const passed = received.length > 0;

//         return makeResult(
//             passed,
//             passed ? "RESPONSE_RECEIVED" : "EMPTY_RESPONSE"
//         );
//     }

//     // =================================================
//     // 5. CONFIGURATION VALIDATION
//     // =================================================

//     function checkConfiguration(config) {
//         if (!isPlainObject(config)) {
//             return makeResult(
//                 false,
//                 "CONFIGURATION_MISSING",
//                 {
//                     missing: ["subject", "language", "domain"],
//                     invalid: []
//                 }
//             );
//         }

//         const missing = [];
//         const invalid = [];

//         if (!config.subject) {
//             missing.push("subject");
//         } else if (!VALID_SUBJECTS.includes(config.subject)) {
//             invalid.push("subject");
//         }

//         if (!config.language) {
//             missing.push("language");
//         } else if (!VALID_LANGUAGES.includes(config.language)) {
//             invalid.push("language");
//         }

//         const engine = getEngine();
//         const domains = engine && engine.DOMAINS;

//         if (!config.domain) {
//             missing.push("domain");
//         } else if (
//             domains &&
//             !Object.prototype.hasOwnProperty.call(domains, config.domain)
//         ) {
//             invalid.push("domain");
//         }

//         if (config.learningMode !== undefined) {
//             if (!VALID_LEARNING_MODES.includes(config.learningMode)) {
//                 invalid.push("learningMode");
//             } else {
//                 const expectedDomain = {
//                     quick: "quick",
//                     deep: "deep",
//                     image: "image",
//                     revision: "revision"
//                 };

//                 if (
//                     config.learningMode !== "question-practice" &&
//                     config.domain !== expectedDomain[config.learningMode]
//                 ) {
//                     invalid.push("learningMode/domain mapping");
//                 }

//                 if (
//                     config.learningMode === "question-practice" &&
//                     !["conceptual", "standard"].includes(config.domain)
//                 ) {
//                     invalid.push("question-practice/domain mapping");
//                 }
//             }
//         }

//         const isPractice =
//             config.learningMode === "question-practice" ||
//             (domains && domains[config.domain] && domains[config.domain].practice);

//         if (isPractice) {
//             const practiceMode = getPracticeMode(config);

//             if (!config.practiceMode) {
//                 missing.push("practiceMode");
//             } else if (!practiceMode) {
//                 invalid.push("practiceMode");
//             } else if (practiceMode.domain !== config.domain) {
//                 invalid.push("practiceMode/domain mapping");
//             }

//             if (!config.difficulty) {
//                 missing.push("difficulty");
//             } else if (!VALID_DIFFICULTIES.includes(config.difficulty)) {
//                 invalid.push("difficulty");
//             }

//             const count = getExpectedQuestionCount(config);
//             if (count === null) {
//                 missing.push("quantity");
//             } else if (Number.isNaN(count)) {
//                 invalid.push("quantity");
//             }

//             if (
//                 config.classLevel &&
//                 !VALID_CLASS_LEVELS.includes(config.classLevel)
//             ) {
//                 invalid.push("classLevel");
//             }

//             if (practiceMode && practiceMode.name === "NCERT PYQs") {
//                 const years = Number(config.yearRange);

//                 if (
//                     config.yearRange === undefined ||
//                     config.yearRange === null ||
//                     config.yearRange === ""
//                 ) {
//                     missing.push("yearRange");
//                 } else if (
//                     !Number.isInteger(years) ||
//                     years < 1 ||
//                     years > 50
//                 ) {
//                     invalid.push("yearRange");
//                 }
//             }
//         } else {
//             const selectedDomain =
//                 domains && config.domain ? domains[config.domain] : null;

//             if (selectedDomain && !selectedDomain.practice) {
//                 if (!config.submode) {
//                     missing.push("submode");
//                 } else if (
//                     !Array.isArray(selectedDomain.submodes) ||
//                     !selectedDomain.submodes.includes(config.submode)
//                 ) {
//                     invalid.push("submode");
//                 }
//             }
//         }

//         const passed = missing.length === 0 && invalid.length === 0;

//         return makeResult(
//             passed,
//             passed ? "CONFIGURATION_VALID" : "CONFIGURATION_INVALID",
//             {
//                 missing,
//                 invalid,
//                 learningMode: config.learningMode || null,
//                 domain: config.domain || null,
//                 practiceMode: config.practiceMode || null
//             }
//         );
//     }

//     // =================================================
//     // 6. SUBMODE CHECK
//     // =================================================

//     function checkSubmode(config, response) {
//         if (!config || !config.submode) {
//             return makeResult(true, "SUBMODE_NOT_REQUIRED");
//         }

//         const received = toText(response).toLowerCase();
//         const submode = toText(config.submode).toLowerCase();
//         const passed = received.includes(submode);

//         return makeResult(
//             passed,
//             passed ? "SUBMODE_LABEL_FOUND" : "SUBMODE_LABEL_NOT_FOUND",
//             { expected: config.submode }
//         );
//     }

//     // =================================================
//     // 7. BASIC OUTPUT FORMAT CHECK
//     // =================================================

//     function checkOutputFormat(response) {
//         const received = toText(response);

//         const checks = {
//             nonEmpty: received.length > 0,
//             reasonableLength: received.length <= MAX_RESPONSE_LENGTH,
//             noEmptyMarkdownFence: !/```(?:json)?\s*```/i.test(received)
//         };

//         const passed = Object.values(checks).every(Boolean);

//         return makeResult(
//             passed,
//             passed ? "BASIC_FORMAT_OK" : "FORMAT_WARNING",
//             {
//                 checks,
//                 length: received.length,
//                 maximumLength: MAX_RESPONSE_LENGTH
//             }
//         );
//     }

//     // =================================================
//     // 8. MARKDOWN CLEANUP
//     // =================================================

//     function cleanMarkdownFence(response) {
//         let text = toText(response);
//         text = text.replace(/^\uFEFF/, "");
//         text = text.replace(/^\s*```(?:json)?[ \t]*(?:\r?\n)?/i, "");
//         text = text.replace(/(?:\r?\n)?\s*```\s*$/i, "");
//         return text.trim();
//     }

//     // =================================================
//     // 9. JSON STRING REPAIR
//     // =================================================

//     function repairJsonString(rawText) {
//         let output = "";
//         let insideString = false;

//         for (let i = 0; i < rawText.length; i++) {
//             const char = rawText[i];

//             if (!insideString) {
//                 output += char;
//                 if (char === '"') insideString = true;
//                 continue;
//             }

//             if (char === '"') {
//                 output += char;
//                 insideString = false;
//                 continue;
//             }

//             if (char === "\\") {
//                 const next = rawText[i + 1];

//                 if (next === undefined) {
//                     output += "\\\\";
//                     continue;
//                 }

//                 const validEscapes = ['"', "\\", "/", "b", "f", "n", "r", "t"];
//                 if (validEscapes.includes(next)) {
//                     output += char + next;
//                     i++;
//                     continue;
//                 }

//                 if (next === "u") {
//                     const hex = rawText.slice(i + 2, i + 6);
//                     if (/^[0-9a-fA-F]{4}$/.test(hex)) {
//                         output += "\\u" + hex;
//                         i += 5;
//                         continue;
//                     }
//                 }

//                 output += "\\\\";
//                 continue;
//             }

//             const code = char.charCodeAt(0);

//             if (code <= 0x1F) {
//                 switch (code) {
//                     case 0x08: output += "\\b"; break;
//                     case 0x09: output += "\\t"; break;
//                     case 0x0A: output += "\\n"; break;
//                     case 0x0C: output += "\\f"; break;
//                     case 0x0D: output += "\\r"; break;
//                     default:
//                         output += "\\u" + code.toString(16).padStart(4, "0");
//                 }
//                 continue;
//             }

//             output += char;
//         }

//         return output;
//     }

//     // =================================================
//     // 10. BALANCED JSON ARRAY EXTRACTION
//     // =================================================

//     function extractBalancedArray(text, startIndex) {
//         let depth = 0;
//         let insideString = false;
//         let escaped = false;

//         for (let i = startIndex; i < text.length; i++) {
//             const char = text[i];

//             if (insideString) {
//                 if (escaped) {
//                     escaped = false;
//                     continue;
//                 }
//                 if (char === "\\") {
//                     escaped = true;
//                     continue;
//                 }
//                 if (char === '"') {
//                     insideString = false;
//                 }
//                 continue;
//             }

//             if (char === '"') {
//                 insideString = true;
//                 continue;
//             }

//             if (char === "[") {
//                 depth++;
//                 continue;
//             }

//             if (char === "]") {
//                 depth--;
//                 if (depth === 0) {
//                     return {
//                         text: text.slice(startIndex, i + 1),
//                         start: startIndex,
//                         end: i + 1
//                     };
//                 }
//                 if (depth < 0) return null;
//             }
//         }

//         return null;
//     }

//     // =================================================
//     // 11. JSON ARRAY EXTRACTION
//     // =================================================

//     function extractJsonArray(response) {
//         const text = cleanMarkdownFence(response);
//         if (!text) throw new Error("JSON_RESPONSE_EMPTY");

//         try {
//             const parsed = JSON.parse(text);
//             if (!Array.isArray(parsed)) {
//                 throw new Error("JSON_ROOT_MUST_BE_ARRAY");
//             }
//             return { data: parsed, repaired: false, extracted: false };
//         } catch (error) {
//             if (error.message === "JSON_ROOT_MUST_BE_ARRAY") throw error;
//         }

//         let lastError = null;

//         for (
//             let start = text.indexOf("[");
//             start !== -1;
//             start = text.indexOf("[", start + 1)
//         ) {
//             const candidate = extractBalancedArray(text, start);
//             if (!candidate) continue;

//             try {
//                 const parsed = JSON.parse(candidate.text);
//                 if (Array.isArray(parsed)) {
//                     return { data: parsed, repaired: false, extracted: true };
//                 }
//             } catch (error) {
//                 lastError = error;
//             }

//             try {
//                 const repairedText = repairJsonString(candidate.text);
//                 const parsed = JSON.parse(repairedText);
//                 if (Array.isArray(parsed)) {
//                     return { data: parsed, repaired: true, extracted: true };
//                 }
//             } catch (error) {
//                 lastError = error;
//             }
//         }

//         try {
//             const repairedText = repairJsonString(text);
//             const parsed = JSON.parse(repairedText);
//             if (Array.isArray(parsed)) {
//                 return { data: parsed, repaired: true, extracted: false };
//             }
//         } catch (error) {
//             lastError = error;
//         }

//         throw lastError || new Error("JSON_ARRAY_NOT_FOUND");
//     }

//     // =================================================
//     // 12. PUBLIC JSON PARSER
//     // =================================================

//     function parseQuizResponse(response) {
//         if (toText(response).length > MAX_RESPONSE_LENGTH) {
//             return makeResult(
//                 false,
//                 "RESPONSE_TOO_LONG",
//                 {
//                     data: null,
//                     error: "Response exceeds maximum allowed length.",
//                     repaired: false,
//                     extracted: false,
//                     questionCount: 0
//                 }
//             );
//         }

//         try {
//             const result = extractJsonArray(response);

//             return makeResult(
//                 true,
//                 result.repaired
//                     ? "JSON_PARSED_AFTER_REPAIR"
//                     : "JSON_PARSED_SUCCESSFULLY",
//                 {
//                     data: result.data,
//                     error: null,
//                     repaired: result.repaired,
//                     extracted: result.extracted,
//                     questionCount: result.data.length
//                 }
//             );
//         } catch (error) {
//             return makeResult(
//                 false,
//                 "JSON_PARSE_FAILED",
//                 {
//                     data: null,
//                     error: error.message || "UNKNOWN_JSON_ERROR",
//                     repaired: false,
//                     extracted: false,
//                     questionCount: 0
//                 }
//             );
//         }
//     }

//     // =================================================
//     // 13. SINGLE QUESTION VALIDATION
//     // =================================================

//     function validateQuestion(question, index, domain) {
//         const errors = [];
//         const label = `QUESTION_${index + 1}`;

//         if (!isPlainObject(question)) {
//             return {
//                 passed: false,
//                 index,
//                 errors: [`${label}_NOT_OBJECT`]
//             };
//         }

//         if (!VALID_PRACTICE_DOMAINS.includes(domain)) {
//             return {
//                 passed: false,
//                 index,
//                 errors: ["INVALID_PRACTICE_DOMAIN"]
//             };
//         }

//         const requiredFields = getExpectedFields(domain);

//         requiredFields.forEach(field => {
//             if (!Object.prototype.hasOwnProperty.call(question, field)) {
//                 errors.push(`${label}_MISSING_${field.toUpperCase()}`);
//             }
//         });

//         if (typeof question.question !== "string" || !question.question.trim()) {
//             errors.push(`${label}_INVALID_TEXT`);
//         }

//         if (!Array.isArray(question.options)) {
//             errors.push(`${label}_OPTIONS_NOT_ARRAY`);
//         } else {
//             if (question.options.length !== 4) {
//                 errors.push(`${label}_OPTIONS_COUNT_INVALID`);
//             }

//             question.options.forEach((option, optionIndex) => {
//                 if (typeof option !== "string" || !option.trim()) {
//                     errors.push(`${label}_OPTION_${optionIndex + 1}_INVALID`);
//                 }
//             });

//             const normalized = question.options
//                 .filter(x => typeof x === "string")
//                 .map(x => x.trim().toLowerCase());

//             if (normalized.length === 4 && new Set(normalized).size !== 4) {
//                 errors.push(`${label}_DUPLICATE_OPTIONS`);
//             }
//         }

//         if (
//             !Number.isInteger(question.correct_index) ||
//             question.correct_index < 0 ||
//             question.correct_index > 3
//         ) {
//             errors.push(`${label}_INVALID_CORRECT_INDEX`);
//         }

//         if (typeof question.hint !== "string" || !question.hint.trim()) {
//             errors.push(`${label}_INVALID_HINT`);
//         }

//         const explanationField =
//             domain === "conceptual" ? "no_pen_logic" : "explanation";

//         if (
//             typeof question[explanationField] !== "string" ||
//             !question[explanationField].trim()
//         ) {
//             errors.push(`${label}_INVALID_${explanationField.toUpperCase()}`);
//         }

//         return {
//             passed: errors.length === 0,
//             index,
//             errors
//         };
//     }

//     // =================================================
//     // 14. COMPLETE QUIZ VALIDATION
//     // =================================================

//     function validateQuizResponse(response, config) {
//         const configuration = checkConfiguration(config);

//         if (!configuration.passed) {
//             return makeResult(
//                 false,
//                 "INVALID_QUIZ_CONFIGURATION",
//                 {
//                     errors: [
//                         ...configuration.missing.map(x => `MISSING_${x}`),
//                         ...configuration.invalid.map(x => `INVALID_${x}`)
//                     ],
//                     configuration,
//                     questions: [],
//                     data: null
//                 }
//             );
//         }

//         const domain = getPracticeDomain(config);
//         if (!domain) {
//             return makeResult(
//                 false,
//                 "INVALID_PRACTICE_DOMAIN",
//                 {
//                     errors: ["DOMAIN_MUST_BE_CONCEPTUAL_OR_STANDARD"],
//                     questions: [],
//                     data: null
//                 }
//             );
//         }

//         const parsed = parseQuizResponse(response);
//         if (!parsed.passed) {
//             return makeResult(
//                 false,
//                 "QUIZ_JSON_INVALID",
//                 {
//                     errors: [parsed.error],
//                     parseError: parsed.error,
//                     repaired: false,
//                     expectedCount: getExpectedQuestionCount(config),
//                     actualCount: 0,
//                     questions: [],
//                     data: null
//                 }
//             );
//         }

//         const questions = parsed.data;
//         const errors = [];
//         const expectedCount = getExpectedQuestionCount(config);

//         if (questions.length === 0) {
//             errors.push("QUIZ_HAS_NO_QUESTIONS");
//         }

//         if (questions.length > MAX_QUESTIONS) {
//             errors.push("QUESTION_LIMIT_EXCEEDED");
//         }

//         if (
//             expectedCount !== null &&
//             !Number.isNaN(expectedCount) &&
//             questions.length !== expectedCount
//         ) {
//             errors.push("QUESTION_COUNT_MISMATCH");
//         }

//         const questionReports = questions.map((question, index) => {
//             const report = validateQuestion(question, index, domain);
//             errors.push(...report.errors);
//             return report;
//         });

//         const passed = errors.length === 0;

//         return makeResult(
//             passed,
//             passed ? "QUIZ_VALID" : "QUIZ_VALIDATION_FAILED",
//             {
//                 domain,
//                 practiceMode: config.practiceMode || null,
//                 expectedCount,
//                 actualCount: questions.length,
//                 repaired: parsed.repaired,
//                 extracted: parsed.extracted,
//                 errors,
//                 questions: questionReports,
//                 data: passed ? questions : null,
//                 structuralValidation: true,
//                 factualAccuracyVerified: false
//             }
//         );
//     }

//     // =================================================
//     // 15. QUIZ SCHEMA CHECK
//     // =================================================

//     function checkQuizSchema(response, config) {
//         return validateQuizResponse(response, config);
//     }

//     // =================================================
//     // 16. COMPLETE DIAGNOSTIC REPORT
//     // =================================================

//     function diagnose(config, response, expected) {
//         const configuration = checkConfiguration(config);
//         const emptyResponse = checkEmptyResponse(response);
//         const outputFormat = checkOutputFormat(response);

//         const report = {
//             timestamp: new Date().toISOString(),
//             configuration,
//             response: emptyResponse,
//             outputFormat
//         };

//         if (expected !== undefined) {
//             report.exactMatch = exactMatch(response, expected);
//         }

//         if (config && config.submode) {
//             report.submode = checkSubmode(config, response);
//         }

//         if (getPracticeDomain(config)) {
//             report.quiz = validateQuizResponse(response, config);
//         }

//         const checks = [
//             configuration.passed,
//             emptyResponse.passed,
//             outputFormat.passed
//         ];

//         if (report.exactMatch) checks.push(report.exactMatch.passed);
//         if (report.quiz) checks.push(report.quiz.passed);

//         report.overallStatus = checks.every(Boolean)
//             ? "CHECKS_PASSED"
//             : "CHECKS_FAILED";

//         return report;
//     }

//     // =================================================
//     // 17. PUBLIC API
//     // =================================================

//     return Object.freeze({
//         EXPECTED_TEST_RESPONSE,

//         VALID_SUBJECTS,
//         VALID_LANGUAGES,
//         VALID_LEARNING_MODES,
//         VALID_DIFFICULTIES,
//         VALID_CLASS_LEVELS,
//         VALID_PRACTICE_MODES,
//         VALID_PRACTICE_DOMAINS,

//         CONCEPTUAL_REQUIRED_FIELDS,
//         STANDARD_REQUIRED_FIELDS,

//         MAX_RESPONSE_LENGTH,
//         MAX_QUESTIONS,

//         exactMatch,
//         checkEmptyResponse,
//         checkConfiguration,
//         checkSubmode,
//         checkOutputFormat,
//         diagnose,

//         parseQuizResponse,
//         validateQuestion,
//         validateQuizResponse,
//         checkQuizSchema,

//         cleanMarkdownFence,
//         repairJsonString
//     });

// })();

// /* END OF VALIDATOR.JS */

























































/* =====================================================
   UNIVERSAL AI CONTROL SYSTEM
   PLATFORM: GOOGLE GEMINI
   FILE: validator.js
   VERSION: 3.5 (SYNCHRONIZED & ENHANCED REPAIR)
   PURPOSE: Synchronized configuration and quiz validation
===================================================== */

globalThis.UACValidator = (() => {
    "use strict";

    // =================================================
    // 1. CONSTANTS
    // =================================================

    const EXPECTED_TEST_RESPONSE = "UAC-RECEIVED-7319";

    const MAX_RESPONSE_LENGTH = 100000;
    const MAX_QUESTIONS = 20;
    const MIN_QUESTIONS = 1;

    const VALID_SUBJECTS = Object.freeze([
        "Physics",
        "Chemistry",
        "Mathematics"
    ]);

    const VALID_LANGUAGES = Object.freeze([
        "Hindi",
        "English",
        "Hinglish"
    ]);

    const VALID_LEARNING_MODES = Object.freeze([
        "quick",
        "deep",
        "image",
        "revision",
        "creator",
        "question-practice"
    ]);

    const VALID_DIFFICULTIES = Object.freeze([
        "Easy",
        "Intermediate",
        "Difficult"
    ]);

    const VALID_CLASS_LEVELS = Object.freeze([
        "Class 11",
        "Class 12"
    ]);

    const VALID_PRACTICE_MODES = Object.freeze([
        "NCERT Text",
        "NCERT PYQs",
        "NCERT Conceptual Practice",
        "JEE Conceptual Practice",
        "JEE Level Question"
    ]);

    const VALID_PRACTICE_DOMAINS = Object.freeze([
        "conceptual",
        "standard"
    ]);

    const CONCEPTUAL_REQUIRED_FIELDS = Object.freeze([
        "question",
        "options",
        "correct_index",
        "hint",
        "no_pen_logic"
    ]);

    const STANDARD_REQUIRED_FIELDS = Object.freeze([
        "question",
        "options",
        "correct_index",
        "hint",
        "explanation"
    ]);

    // =================================================
    // 2. COMMON HELPERS
    // =================================================

    function toText(value) {
        return String(value ?? "").trim();
    }

    function isPlainObject(value) {
        return (
            value !== null &&
            typeof value === "object" &&
            !Array.isArray(value)
        );
    }

    function makeResult(passed, status, details = {}) {
        return {
            passed: Boolean(passed),
            status,
            ...details
        };
    }

    function getEngine() {
        return globalThis.UACPromptEngine || null;
    }

    function getPracticeModule() {
        return globalThis.UACQuestionPractice || null;
    }

    function getExpectedQuestionCount(config) {
        if (!config || typeof config !== "object") {
            return null;
        }

        const raw =
            config.quantity !== undefined
                ? config.quantity
                : config.count;

        if (raw === undefined || raw === null || raw === "") {
            return null;
        }

        const count = Number(raw);

        if (
            !Number.isInteger(count) ||
            count < MIN_QUESTIONS ||
            count > MAX_QUESTIONS
        ) {
            return NaN;
        }

        return count;
    }

    function getPracticeMode(config) {
        if (!config || typeof config !== "object") {
            return null;
        }

        const engine = getEngine();
        const practiceMod = getPracticeModule();
        const modeName = toText(config.practiceMode);

        if (practiceMod && typeof practiceMod.resolveMode === "function") {
            const resolved = practiceMod.resolveMode(modeName);
            if (resolved) {
                return {
                    name: resolved.label,
                    domain: resolved.domain,
                    ...resolved
                };
            }
        }

        if (
            engine &&
            engine.PRACTICE_MODES &&
            modeName &&
            engine.PRACTICE_MODES[modeName]
        ) {
            return {
                name: modeName,
                ...engine.PRACTICE_MODES[modeName]
            };
        }

        if (modeName === "NCERT Text") {
            return { name: modeName, domain: "standard" };
        }
        if (modeName === "NCERT PYQs") {
            return { name: modeName, domain: "standard" };
        }
        if (modeName === "NCERT Conceptual Practice") {
            return { name: modeName, domain: "conceptual" };
        }
        if (modeName === "JEE Conceptual Practice") {
            return { name: modeName, domain: "conceptual" };
        }
        if (modeName === "JEE Level Question") {
            return { name: modeName, domain: "standard" };
        }

        return null;
    }

    function getPracticeDomain(config) {
        const mode = getPracticeMode(config);
        if (mode && VALID_PRACTICE_DOMAINS.includes(mode.domain)) {
            return mode.domain;
        }

        const domain = toText(config && config.domain).toLowerCase();
        return VALID_PRACTICE_DOMAINS.includes(domain) ? domain : "";
    }

    function getExpectedFields(domain) {
        return domain === "conceptual"
            ? CONCEPTUAL_REQUIRED_FIELDS
            : STANDARD_REQUIRED_FIELDS;
    }

    // =================================================
    // 3. EXACT RESPONSE TEST
    // =================================================

    function exactMatch(
        actual,
        expected = EXPECTED_TEST_RESPONSE
    ) {
        const received = toText(actual);
        const expectedText = toText(expected);
        const passed = received === expectedText;

        return makeResult(
            passed,
            passed ? "EXACT_MATCH" : "MISMATCH",
            {
                expected: expectedText,
                received
            }
        );
    }

    // =================================================
    // 4. EMPTY RESPONSE CHECK
    // =================================================

    function checkEmptyResponse(response) {
        const received = toText(response);
        const passed = received.length > 0;

        return makeResult(
            passed,
            passed ? "RESPONSE_RECEIVED" : "EMPTY_RESPONSE"
        );
    }

    // =================================================
    // 5. CONFIGURATION VALIDATION
    // =================================================

    function checkConfiguration(config) {
        if (!isPlainObject(config)) {
            return makeResult(
                false,
                "CONFIGURATION_MISSING",
                {
                    missing: ["subject", "language", "domain"],
                    invalid: []
                }
            );
        }

        const missing = [];
        const invalid = [];

        if (!config.subject) {
            missing.push("subject");
        } else if (!VALID_SUBJECTS.includes(config.subject)) {
            invalid.push("subject");
        }

        if (!config.language) {
            missing.push("language");
        } else if (!VALID_LANGUAGES.includes(config.language)) {
            invalid.push("language");
        }

        const engine = getEngine();
        const domains = engine && engine.DOMAINS;

        if (!config.domain) {
            missing.push("domain");
        } else if (
            domains &&
            !Object.prototype.hasOwnProperty.call(domains, config.domain)
        ) {
            invalid.push("domain");
        }

        if (config.learningMode !== undefined) {
            if (!VALID_LEARNING_MODES.includes(config.learningMode)) {
                invalid.push("learningMode");
            } else {
                const expectedDomain = {
                    quick: "quick",
                    deep: "deep",
                    image: "image",
                    revision: "revision",
                    creator: "creator"
                };

                if (
                    config.learningMode !== "question-practice" &&
                    config.domain !== expectedDomain[config.learningMode]
                ) {
                    invalid.push("learningMode/domain mapping");
                }

                if (
                    config.learningMode === "question-practice" &&
                    !["conceptual", "standard"].includes(config.domain)
                ) {
                    invalid.push("question-practice/domain mapping");
                }
            }
        }

        const isPractice =
            config.learningMode === "question-practice" ||
            (domains && domains[config.domain] && domains[config.domain].practice);

        if (isPractice) {
            const practiceMode = getPracticeMode(config);

            if (!config.practiceMode) {
                missing.push("practiceMode");
            } else if (!practiceMode) {
                invalid.push("practiceMode");
            } else if (practiceMode.domain !== config.domain) {
                invalid.push("practiceMode/domain mapping");
            }

            if (!config.difficulty) {
                missing.push("difficulty");
            } else if (!VALID_DIFFICULTIES.includes(config.difficulty)) {
                invalid.push("difficulty");
            }

            const count = getExpectedQuestionCount(config);
            if (count === null) {
                missing.push("quantity");
            } else if (Number.isNaN(count)) {
                invalid.push("quantity");
            }

            if (
                config.classLevel &&
                !VALID_CLASS_LEVELS.includes(config.classLevel)
            ) {
                invalid.push("classLevel");
            }

            if (practiceMode && practiceMode.name === "NCERT PYQs") {
                const years = Number(config.yearRange);

                if (
                    config.yearRange === undefined ||
                    config.yearRange === null ||
                    config.yearRange === ""
                ) {
                    missing.push("yearRange");
                } else if (
                    !Number.isInteger(years) ||
                    years < 1 ||
                    years > 50
                ) {
                    invalid.push("yearRange");
                }
            }
        } else {
            const selectedDomain =
                domains && config.domain ? domains[config.domain] : null;

            if (selectedDomain && !selectedDomain.practice) {
                if (!config.submode) {
                    missing.push("submode");
                } else if (
                    !Array.isArray(selectedDomain.submodes) ||
                    !selectedDomain.submodes.includes(config.submode)
                ) {
                    invalid.push("submode");
                }
            }
        }

        const passed = missing.length === 0 && invalid.length === 0;

        return makeResult(
            passed,
            passed ? "CONFIGURATION_VALID" : "CONFIGURATION_INVALID",
            {
                missing,
                invalid,
                learningMode: config.learningMode || null,
                domain: config.domain || null,
                practiceMode: config.practiceMode || null
            }
        );
    }

    // =================================================
    // 6. SUBMODE CHECK
    // =================================================

    function checkSubmode(config, response) {
        if (!config || !config.submode) {
            return makeResult(true, "SUBMODE_NOT_REQUIRED");
        }

        const received = toText(response).toLowerCase();
        const submode = toText(config.submode).toLowerCase();
        const passed = received.includes(submode);

        return makeResult(
            passed,
            passed ? "SUBMODE_LABEL_FOUND" : "SUBMODE_LABEL_NOT_FOUND",
            { expected: config.submode }
        );
    }

    // =================================================
    // 7. BASIC OUTPUT FORMAT CHECK
    // =================================================

    function checkOutputFormat(response) {
        const received = toText(response);

        const checks = {
            nonEmpty: received.length > 0,
            reasonableLength: received.length <= MAX_RESPONSE_LENGTH,
            noEmptyMarkdownFence: !/```(?:json)?\s*```/i.test(received)
        };

        const passed = Object.values(checks).every(Boolean);

        return makeResult(
            passed,
            passed ? "BASIC_FORMAT_OK" : "FORMAT_WARNING",
            {
                checks,
                length: received.length,
                maximumLength: MAX_RESPONSE_LENGTH
            }
        );
    }

    // =================================================
    // 8. MARKDOWN CLEANUP
    // =================================================

    function cleanMarkdownFence(response) {
        let text = toText(response);
        text = text.replace(/^\uFEFF/, "");
        text = text.replace(/^\s*```(?:json)?[ \t]*(?:\r?\n)?/i, "");
        text = text.replace(/(?:\r?\n)?\s*```\s*$/i, "");
        return text.trim();
    }

    // =================================================
    // 9. JSON STRING REPAIR
    // =================================================

    function repairJsonString(rawText) {
        let output = "";
        let insideString = false;

        for (let i = 0; i < rawText.length; i++) {
            const char = rawText[i];

            if (!insideString) {
                output += char;
                if (char === '"') insideString = true;
                continue;
            }

            if (char === '"') {
                output += char;
                insideString = false;
                continue;
            }

            if (char === "\\") {
                const next = rawText[i + 1];

                if (next === undefined) {
                    output += "\\\\";
                    continue;
                }

                const validEscapes = ['"', "\\", "/", "b", "f", "n", "r", "t"];
                if (validEscapes.includes(next)) {
                    output += char + next;
                    i++;
                    continue;
                }

                if (next === "u") {
                    const hex = rawText.slice(i + 2, i + 6);
                    if (/^[0-9a-fA-F]{4}$/.test(hex)) {
                        output += "\\u" + hex;
                        i += 5;
                        continue;
                    }
                }

                output += "\\\\";
                continue;
            }

            const code = char.charCodeAt(0);

            if (code <= 0x1F) {
                switch (code) {
                    case 0x08: output += "\\b"; break;
                    case 0x09: output += "\\t"; break;
                    case 0x0A: output += "\\n"; break;
                    case 0x0C: output += "\\f"; break;
                    case 0x0D: output += "\\r"; break;
                    default:
                        output += "\\u" + code.toString(16).padStart(4, "0");
                }
                continue;
            }

            output += char;
        }

        return output;
    }

    // =================================================
    // 10. BALANCED JSON ARRAY EXTRACTION
    // =================================================

    function extractBalancedArray(text, startIndex) {
        let depth = 0;
        let insideString = false;
        let escaped = false;

        for (let i = startIndex; i < text.length; i++) {
            const char = text[i];

            if (insideString) {
                if (escaped) {
                    escaped = false;
                    continue;
                }
                if (char === "\\") {
                    escaped = true;
                    continue;
                }
                if (char === '"') {
                    insideString = false;
                }
                continue;
            }

            if (char === '"') {
                insideString = true;
                continue;
            }

            if (char === "[") {
                depth++;
                continue;
            }

            if (char === "]") {
                depth--;
                if (depth === 0) {
                    return {
                        text: text.slice(startIndex, i + 1),
                        start: startIndex,
                        end: i + 1
                    };
                }
                if (depth < 0) return null;
            }
        }

        return null;
    }

    // =================================================
    // 11. JSON ARRAY EXTRACTION
    // =================================================

    function extractJsonArray(response) {
        const text = cleanMarkdownFence(response);
        if (!text) throw new Error("JSON_RESPONSE_EMPTY");

        try {
            const parsed = JSON.parse(text);
            if (!Array.isArray(parsed)) {
                throw new Error("JSON_ROOT_MUST_BE_ARRAY");
            }
            return { data: parsed, repaired: false, extracted: false };
        } catch (error) {
            if (error.message === "JSON_ROOT_MUST_BE_ARRAY") throw error;
        }

        let lastError = null;

        for (
            let start = text.indexOf("[");
            start !== -1;
            start = text.indexOf("[", start + 1)
        ) {
            const candidate = extractBalancedArray(text, start);
            if (!candidate) continue;

            try {
                const parsed = JSON.parse(candidate.text);
                if (Array.isArray(parsed)) {
                    return { data: parsed, repaired: false, extracted: true };
                }
            } catch (error) {
                lastError = error;
            }

            try {
                const repairedText = repairJsonString(candidate.text);
                const parsed = JSON.parse(repairedText);
                if (Array.isArray(parsed)) {
                    return { data: parsed, repaired: true, extracted: true };
                }
            } catch (error) {
                lastError = error;
            }
        }

        try {
            const repairedText = repairJsonString(text);
            const parsed = JSON.parse(repairedText);
            if (Array.isArray(parsed)) {
                return { data: parsed, repaired: true, extracted: false };
            }
        } catch (error) {
            lastError = error;
        }

        throw lastError || new Error("JSON_ARRAY_NOT_FOUND");
    }

    // =================================================
    // 12. PUBLIC JSON PARSER
    // =================================================

    function parseQuizResponse(response) {
        if (toText(response).length > MAX_RESPONSE_LENGTH) {
            return makeResult(
                false,
                "RESPONSE_TOO_LONG",
                {
                    data: null,
                    error: "Response exceeds maximum allowed length.",
                    repaired: false,
                    extracted: false,
                    questionCount: 0
                }
            );
        }

        try {
            const result = extractJsonArray(response);

            return makeResult(
                true,
                result.repaired
                    ? "JSON_PARSED_AFTER_REPAIR"
                    : "JSON_PARSED_SUCCESSFULLY",
                {
                    data: result.data,
                    error: null,
                    repaired: result.repaired,
                    extracted: result.extracted,
                    questionCount: result.data.length
                }
            );
        } catch (error) {
            return makeResult(
                false,
                "JSON_PARSE_FAILED",
                {
                    data: null,
                    error: error.message || "UNKNOWN_JSON_ERROR",
                    repaired: false,
                    extracted: false,
                    questionCount: 0
                }
            );
        }
    }

    // =================================================
    // 13. SINGLE QUESTION VALIDATION
    // =================================================

    function validateQuestion(question, index, domain) {
        const errors = [];
        const label = `QUESTION_${index + 1}`;

        if (!isPlainObject(question)) {
            return {
                passed: false,
                index,
                errors: [`${label}_NOT_OBJECT`]
            };
        }

        if (!VALID_PRACTICE_DOMAINS.includes(domain)) {
            return {
                passed: false,
                index,
                errors: ["INVALID_PRACTICE_DOMAIN"]
            };
        }

        const requiredFields = getExpectedFields(domain);
        const allowedFields = new Set(requiredFields);

        Object.keys(question).forEach(field => {
            if (!allowedFields.has(field)) errors.push(`${label}_UNEXPECTED_${field.toUpperCase()}`);
        });

        requiredFields.forEach(field => {
            if (!Object.prototype.hasOwnProperty.call(question, field)) {
                errors.push(`${label}_MISSING_${field.toUpperCase()}`);
            }
        });

        if (typeof question.question !== "string" || !question.question.trim()) {
            errors.push(`${label}_INVALID_TEXT`);
        }

        if (!Array.isArray(question.options)) {
            errors.push(`${label}_OPTIONS_NOT_ARRAY`);
        } else {
            if (question.options.length !== 4) {
                errors.push(`${label}_OPTIONS_COUNT_INVALID`);
            }

            question.options.forEach((option, optionIndex) => {
                if (typeof option !== "string" || !option.trim()) {
                    errors.push(`${label}_OPTION_${optionIndex + 1}_INVALID`);
                }
            });

            const normalized = question.options
                .filter(x => typeof x === "string")
                .map(x => x.trim().toLowerCase());

            if (normalized.length === 4 && new Set(normalized).size !== 4) {
                errors.push(`${label}_DUPLICATE_OPTIONS`);
            }
        }

        if (
            !Number.isInteger(question.correct_index) ||
            question.correct_index < 0 ||
            question.correct_index > 3
        ) {
            errors.push(`${label}_INVALID_CORRECT_INDEX`);
        }

        if (typeof question.hint !== "string" || !question.hint.trim()) {
            errors.push(`${label}_INVALID_HINT`);
        }

        const explanationField =
            domain === "conceptual" ? "no_pen_logic" : "explanation";

        if (
            typeof question[explanationField] !== "string" ||
            !question[explanationField].trim()
        ) {
            errors.push(`${label}_INVALID_${explanationField.toUpperCase()}`);
        }

        return {
            passed: errors.length === 0,
            index,
            errors
        };
    }

    // =================================================
    // 14. COMPLETE QUIZ VALIDATION
    // =================================================

    function validateQuizResponse(response, config) {
        const configuration = checkConfiguration(config);

        if (!configuration.passed) {
            return makeResult(
                false,
                "INVALID_QUIZ_CONFIGURATION",
                {
                    errors: [
                        ...configuration.missing.map(x => `MISSING_${x}`),
                        ...configuration.invalid.map(x => `INVALID_${x}`)
                    ],
                    configuration,
                    questions: [],
                    data: null
                }
            );
        }

        const domain = getPracticeDomain(config);
        if (!domain) {
            return makeResult(
                false,
                "INVALID_PRACTICE_DOMAIN",
                {
                    errors: ["DOMAIN_MUST_BE_CONCEPTUAL_OR_STANDARD"],
                    questions: [],
                    data: null
                }
            );
        }

        const parsed = parseQuizResponse(response);
        if (!parsed.passed) {
            return makeResult(
                false,
                "QUIZ_JSON_INVALID",
                {
                    errors: [parsed.error],
                    parseError: parsed.error,
                    repaired: false,
                    expectedCount: getExpectedQuestionCount(config),
                    actualCount: 0,
                    questions: [],
                    data: null
                }
            );
        }

        const questions = parsed.data;
        const errors = [];
        const expectedCount = getExpectedQuestionCount(config);

        if (questions.length === 0) {
            errors.push("QUIZ_HAS_NO_QUESTIONS");
        }

        if (questions.length > MAX_QUESTIONS) {
            errors.push("QUESTION_LIMIT_EXCEEDED");
        }

        if (
            expectedCount !== null &&
            !Number.isNaN(expectedCount) &&
            questions.length !== expectedCount
        ) {
            errors.push("QUESTION_COUNT_MISMATCH");
        }

        const questionReports = questions.map((question, index) => {
            const report = validateQuestion(question, index, domain);
            errors.push(...report.errors);
            return report;
        });

        const passed = errors.length === 0;

        return makeResult(
            passed,
            passed ? "QUIZ_VALID" : "QUIZ_VALIDATION_FAILED",
            {
                domain,
                practiceMode: config.practiceMode || null,
                expectedCount,
                actualCount: questions.length,
                repaired: parsed.repaired,
                extracted: parsed.extracted,
                errors,
                questions: questionReports,
                data: passed ? questions : null,
                structuralValidation: true,
                factualAccuracyVerified: false
            }
        );
    }

    // =================================================
    // 15. QUIZ SCHEMA CHECK
    // =================================================

    function checkQuizSchema(response, config) {
        return validateQuizResponse(response, config);
    }

    // =================================================
    // 16. COMPLETE DIAGNOSTIC REPORT
    // =================================================

    function diagnose(config, response, expected) {
        const configuration = checkConfiguration(config);
        const emptyResponse = checkEmptyResponse(response);
        const outputFormat = checkOutputFormat(response);

        const report = {
            timestamp: new Date().toISOString(),
            configuration,
            response: emptyResponse,
            outputFormat
        };

        if (expected !== undefined) {
            report.exactMatch = exactMatch(response, expected);
        }

        if (config && config.submode) {
            report.submode = checkSubmode(config, response);
        }

        if (getPracticeDomain(config)) {
            report.quiz = validateQuizResponse(response, config);
        }

        const checks = [
            configuration.passed,
            emptyResponse.passed,
            outputFormat.passed
        ];

        if (report.exactMatch) checks.push(report.exactMatch.passed);
        if (report.quiz) checks.push(report.quiz.passed);

        report.overallStatus = checks.every(Boolean)
            ? "CHECKS_PASSED"
            : "CHECKS_FAILED";

        return report;
    }

    // =================================================
    // 17. PUBLIC API
    // =================================================

    return Object.freeze({
        EXPECTED_TEST_RESPONSE,

        VALID_SUBJECTS,
        VALID_LANGUAGES,
        VALID_LEARNING_MODES,
        VALID_DIFFICULTIES,
        VALID_CLASS_LEVELS,
        VALID_PRACTICE_MODES,
        VALID_PRACTICE_DOMAINS,

        CONCEPTUAL_REQUIRED_FIELDS,
        STANDARD_REQUIRED_FIELDS,

        MAX_RESPONSE_LENGTH,
        MAX_QUESTIONS,

        exactMatch,
        checkEmptyResponse,
        checkConfiguration,
        checkSubmode,
        checkOutputFormat,
        diagnose,

        parseQuizResponse,
        validateQuestion,
        validateQuizResponse,
        checkQuizSchema,

        cleanMarkdownFence,
        repairJsonString
    });

})();

/* END OF VALIDATOR.JS */












