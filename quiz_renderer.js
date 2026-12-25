// // "use strict";

// // /* =====================================================
// //    UNIVERSAL AI CONTROL SYSTEM
// //    PLATFORM: GOOGLE GEMINI
// //    FILE: quiz_renderer.js
// //    VERSION: 3.5.0 (INTERACTIVE PRACTICE & ZERO HALLUCINATION)

// //    RESPONSIBILITY:
// //    - Render validated practice questions
// //    - Interactive MCQ modal experience
// //    - Real-time feedback, hint reveal & explanations
// //    - Score tracking, progress bar & restart flow

// //    SECURITY & STABILITY:
// //    - Zero unsanitized innerHTML
// //    - Pure DOM generation using textContent
// //    - Gated behind strict structural validation
// // ===================================================== */

// // (() => {
// //     if (globalThis.UACQuizRenderer) {
// //         console.warn("[UAC] Quiz Renderer already initialized.");
// //         return;
// //     }

// //     const VERSION = "4.0.0";
// //     const ROOT_ID = "uac-quiz-root";
// //     const STYLE_ID = "uac-quiz-renderer-styles";

// //     const STATE = {
// //         questions: [],
// //         config: {},
// //         currentIndex: 0,
// //         answers: [],
// //         submitted: false,
// //         score: 0,
// //         mounted: false
// //     };

// //     const TEXT = {
// //         Hindi: {
// //             title: "UAC इंटरैक्टिव क्विज़",
// //             question: "प्रश्न",
// //             submit: "उत्तर जमा करें",
// //             next: "अगला प्रश्न",
// //             finish: "क्विज़ पूरा करें",
// //             restart: "दोबारा शुरू करें",
// //             close: "बंद करें",
// //             hint: "संकेत देखें",
// //             explanation: "व्याख्या",
// //             correct: "सही उत्तर!",
// //             incorrect: "गलत उत्तर।",
// //             correctAnswer: "सही उत्तर",
// //             score: "आपका स्कोर",
// //             completed: "क्विज़ पूरा हुआ!",
// //             progress: "प्रगति",
// //             selectOption: "कृपया कोई एक विकल्प चुनें।",
// //             answered: "उत्तर जमा हो चुका है।",
// //             result: "परिणाम",
// //             outOf: "में से",
// //             conceptualLogic: "Conceptual Logic",
// //             questionNumber: "प्रश्न संख्या"
// //         },

// //         English: {
// //             title: "UAC Interactive Quiz",
// //             question: "Question",
// //             submit: "Submit Answer",
// //             next: "Next Question",
// //             finish: "Finish Quiz",
// //             restart: "Restart Quiz",
// //             close: "Close",
// //             hint: "Show Hint",
// //             explanation: "Explanation",
// //             correct: "Correct answer!",
// //             incorrect: "Incorrect answer.",
// //             correctAnswer: "Correct answer",
// //             score: "Your Score",
// //             completed: "Quiz Completed!",
// //             progress: "Progress",
// //             selectOption: "Please select an option.",
// //             answered: "Your answer has been submitted.",
// //             result: "Result",
// //             outOf: "out of",
// //             conceptualLogic: "Conceptual Logic",
// //             questionNumber: "Question Number"
// //         },

// //         Hinglish: {
// //             title: "UAC Interactive Quiz",
// //             question: "Question",
// //             submit: "Submit Answer",
// //             next: "Next Question",
// //             finish: "Finish Quiz",
// //             restart: "Restart Quiz",
// //             close: "Close",
// //             hint: "Hint Dekhein",
// //             explanation: "Explanation",
// //             correct: "Bilkul sahi jawab!",
// //             incorrect: "Jawab galat hai.",
// //             correctAnswer: "Correct Answer",
// //             score: "Aapka Score",
// //             completed: "Quiz Complete Ho Gaya!",
// //             progress: "Progress",
// //             selectOption: "Pehle ek option select karein.",
// //             answered: "Answer submit ho chuka hai.",
// //             result: "Result",
// //             outOf: "mein se",
// //             conceptualLogic: "Conceptual Logic",
// //             questionNumber: "Question Number"
// //         }
// //     };

// //     /* =================================================
// //        1. BASIC HELPERS
// //     ================================================= */

// //     function isPlainObject(value) {
// //         if (value === null || typeof value !== "object" || Array.isArray(value)) {
// //             return false;
// //         }
// //         const prototype = Object.getPrototypeOf(value);
// //         return prototype === Object.prototype || prototype === null;
// //     }

// //     function toSafeText(value) {
// //         if (typeof value === "string") return value;
// //         if (typeof value === "number" || typeof value === "boolean") return String(value);
// //         return "";
// //     }

// //     function getLanguage(config) {
// //         const language = config?.language;
// //         return TEXT[language] ? language : "English";
// //     }

// //     function getText(key) {
// //         return (
// //             TEXT[getLanguage(STATE.config)]?.[key] ||
// //             TEXT.English[key] ||
// //             key
// //         );
// //     }

// //     function createElement(tag, className, text = null) {
// //         const element = document.createElement(tag);
// //         if (className) element.className = className;
// //         if (text !== null) element.textContent = toSafeText(text);
// //         return element;
// //     }

// //     function createButton(label, className, onClick) {
// //         const button = createElement("button", className, label);
// //         button.type = "button";
// //         button.addEventListener("click", onClick);
// //         return button;
// //     }

// //     function announce(message) {
// //         const liveRegion = document.getElementById("uac-quiz-live-region");
// //         if (liveRegion) liveRegion.textContent = message;
// //     }

// //     /* =================================================
// //        2. QUESTION DATA CHECK
// //     ================================================= */

// //     function validateQuestionData(questions) {
// //         if (!Array.isArray(questions)) {
// //             return { valid: false, error: "Questions must be an array." };
// //         }

// //         if (questions.length < 1 || questions.length > 20) {
// //             return { valid: false, error: "Question count must be between 1 and 20." };
// //         }

// //         for (let index = 0; index < questions.length; index++) {
// //             const question = questions[index];

// //             if (!isPlainObject(question)) {
// //                 return { valid: false, error: `Question ${index + 1} is not a valid object.` };
// //             }

// //             if (typeof question.question !== "string" || !question.question.trim()) {
// //                 return { valid: false, error: `Question ${index + 1} has no question text.` };
// //             }

// //             if (
// //                 !Array.isArray(question.options) ||
// //                 question.options.length !== 4 ||
// //                 !question.options.every(
// //                     option => typeof option === "string" && option.trim().length > 0
// //                 )
// //             ) {
// //                 return { valid: false, error: `Question ${index + 1} must contain four text options.` };
// //             }

// //             if (
// //                 !Number.isInteger(question.correct_index) ||
// //                 question.correct_index < 0 ||
// //                 question.correct_index > 3
// //             ) {
// //                 return { valid: false, error: `Question ${index + 1} has an invalid correct_index.` };
// //             }

// //             if (typeof question.hint !== "string") {
// //                 return { valid: false, error: `Question ${index + 1} has an invalid hint.` };
// //             }

// //             const hasExplanation = typeof question.explanation === "string";
// //             const hasConceptualLogic = typeof question.no_pen_logic === "string";

// //             if (!hasExplanation && !hasConceptualLogic) {
// //                 return {
// //                     valid: false,
// //                     error: `Question ${index + 1} has no explanation or conceptual logic.`
// //                 };
// //             }
// //         }

// //         return { valid: true, error: null };
// //     }

// //     function isValidationSuccessful(validation) {
// //         if (validation === true) return true;
// //         if (!isPlainObject(validation)) return false;
// //         return validation.valid === true || validation.structuralValidation === true;
// //     }

// //     /* =================================================
// //        3. STYLES
// //     ================================================= */

// //     function injectStyles() {
// //         if (document.getElementById(STYLE_ID)) return;

// //         const style = document.createElement("style");
// //         style.id = STYLE_ID;

// //         style.textContent = `
// //             #${ROOT_ID} {
// //                 position: fixed;
// //                 inset: 0;
// //                 z-index: 2147483000;
// //                 display: flex;
// //                 align-items: center;
// //                 justify-content: center;
// //                 padding: 16px;
// //                 background: #0b1210;
// //                 font-family: Arial, Helvetica, sans-serif;
// //                 color: #29251f;
// //                 box-sizing: border-box;
// //             }

// //             #${ROOT_ID} *,
// //             #${ROOT_ID} *::before,
// //             #${ROOT_ID} *::after {
// //                 box-sizing: border-box;
// //             }

// //             #${ROOT_ID} .uac-quiz-card {
// //                 width: 100%;
// //                 height: 100%;
                max-height: 100%;
// //                 overflow-y: auto;
// //                 background: #fffdf8;
// //                 border: 1px solid #d8c9b5;
// //                 border-radius: 16px;
// //                 box-shadow: 0 16px 55px rgba(0,0,0,.30);
// //                 padding: 22px;
// //             }

// //             #${ROOT_ID} .uac-quiz-header {
// //                 display: flex;
// //                 justify-content: space-between;
// //                 align-items: center;
// //                 gap: 12px;
// //                 padding-bottom: 14px;
// //                 border-bottom: 1px solid #e6ddcf;
// //             }

// //             #${ROOT_ID} .uac-quiz-title {
// //                 margin: 0;
// //                 font-size: 21px;
// //                 font-weight: 700;
// //                 color: #62452e;
// //             }

// //             #${ROOT_ID} .uac-quiz-close {
// //                 border: 0;
// //                 background: transparent;
// //                 color: #554a3e;
// //                 font-size: 24px;
// //                 cursor: pointer;
// //                 padding: 4px 10px;
// //                 border-radius: 50%;
// //                 line-height: 1;
// //             }

// //             #${ROOT_ID} .uac-quiz-close:hover {
// //                 background: #eee5dc;
// //             }

// //             #${ROOT_ID} .uac-quiz-progress {
// //                 margin: 17px 0;
// //             }

// //             #${ROOT_ID} .uac-quiz-progress-label {
// //                 display: flex;
// //                 justify-content: space-between;
// //                 gap: 10px;
// //                 font-size: 13px;
// //                 color: #655b50;
// //                 margin-bottom: 7px;
// //             }

// //             #${ROOT_ID} .uac-quiz-progress-track {
// //                 height: 8px;
// //                 overflow: hidden;
// //                 background: #e9e2d7;
// //                 border-radius: 20px;
// //             }

// //             #${ROOT_ID} .uac-quiz-progress-fill {
// //                 height: 100%;
// //                 width: 0;
// //                 background: #21834d;
// //                 border-radius: 20px;
// //                 transition: width .25s ease;
// //             }

// //             #${ROOT_ID} .uac-quiz-question {
// //                 font-size: 17px;
// //                 line-height: 1.6;
// //                 font-weight: 600;
// //                 margin: 18px 0;
// //                 white-space: pre-wrap;
// //                 overflow-wrap: anywhere;
// //                 color: #2b231d;
// //             }

// //             #${ROOT_ID} .uac-quiz-options {
// //                 display: grid;
// //                 gap: 10px;
// //             }

// //             #${ROOT_ID} .uac-quiz-option {
// //                 display: flex;
// //                 align-items: flex-start;
// //                 gap: 12px;
// //                 width: 100%;
// //                 padding: 13px 14px;
// //                 border: 1px solid #d8d0c5;
// //                 border-radius: 10px;
// //                 background: #ffffff;
// //                 color: #29251f;
// //                 text-align: left;
// //                 cursor: pointer;
// //                 font-size: 14.5px;
// //                 line-height: 1.5;
// //                 transition: border-color .15s ease, background .15s ease;
// //             }

// //             #${ROOT_ID} .uac-quiz-option:hover:not(:disabled) {
// //                 border-color: #21834d;
// //                 background: #f4f9f4;
// //             }

// //             #${ROOT_ID} .uac-quiz-option:focus-visible,
// //             #${ROOT_ID} button:focus-visible {
// //                 outline: 3px solid #21834d;
// //                 outline-offset: 2px;
// //             }

// //             #${ROOT_ID} .uac-quiz-option:disabled {
// //                 cursor: default;
// //                 opacity: 1;
// //             }

// //             #${ROOT_ID} .uac-quiz-option.is-selected {
// //                 border: 2px solid #21834d;
// //                 background: #eef6ee;
// //             }

// //             #${ROOT_ID} .uac-quiz-option.is-correct {
// //                 border: 2px solid #1e7e44;
// //                 background: #e4f4e7;
// //                 color: #12532c;
// //                 font-weight: 600;
// //             }

// //             #${ROOT_ID} .uac-quiz-option.is-incorrect {
// //                 border: 2px solid #b3261e;
// //                 background: #fcebea;
// //                 color: #8c1d18;
// //             }

// //             #${ROOT_ID} .uac-quiz-option-letter {
// //                 flex: 0 0 25px;
// //                 width: 25px;
// //                 height: 25px;
// //                 display: inline-flex;
// //                 align-items: center;
// //                 justify-content: center;
// //                 border-radius: 50%;
// //                 background: #eee7dc;
// //                 font-size: 13px;
// //                 font-weight: 700;
// //                 color: #5b3c2c;
// //             }

// //             #${ROOT_ID} .uac-quiz-feedback {
// //                 margin-top: 16px;
// //                 padding: 14px;
// //                 border-radius: 10px;
// //                 background: #f1eee8;
// //                 line-height: 1.6;
// //                 white-space: pre-wrap;
// //                 overflow-wrap: anywhere;
// //             }

// //             #${ROOT_ID} .uac-quiz-feedback.is-correct {
// //                 background: #e8f5e9;
// //                 color: #1b5e20;
// //                 border: 1px solid #c8e6c9;
// //             }

// //             #${ROOT_ID} .uac-quiz-feedback.is-incorrect {
// //                 background: #ffebee;
// //                 color: #b71c1c;
// //                 border: 1px solid #ffcdd2;
// //             }

// //             #${ROOT_ID} .uac-quiz-hint {
// //                 margin-top: 12px;
// //                 padding: 12px;
// //                 background: #fff8e1;
// //                 border: 1px solid #ffe082;
// //                 border-radius: 9px;
// //                 white-space: pre-wrap;
// //                 line-height: 1.55;
// //                 color: #6a4f00;
// //             }

// //             #${ROOT_ID} .uac-quiz-actions {
// //                 display: flex;
// //                 flex-wrap: wrap;
// //                 align-items: center;
// //                 gap: 10px;
// //                 margin-top: 20px;
// //             }

// //             #${ROOT_ID} .uac-quiz-button {
// //                 border: 0;
// //                 border-radius: 8px;
// //                 padding: 11px 18px;
// //                 background: #21834d;
// //                 color: #ffffff;
// //                 font-size: 14px;
// //                 font-weight: 600;
// //                 cursor: pointer;
// //                 transition: background .15s ease;
// //             }

// //             #${ROOT_ID} .uac-quiz-button:hover:not(:disabled) {
// //                 background: #17683c;
// //             }

// //             #${ROOT_ID} .uac-quiz-button:disabled {
// //                 opacity: .5;
// //                 cursor: not-allowed;
// //             }

// //             #${ROOT_ID} .uac-quiz-button.secondary {
// //                 background: #eee5dc;
// //                 color: #5b3c2c;
// //             }

// //             #${ROOT_ID} .uac-quiz-button.secondary:hover {
// //                 background: #e3d8ce;
// //             }

// //             #${ROOT_ID} .uac-quiz-results {
// //                 text-align: center;
// //                 padding: 28px 10px;
// //             }

// //             #${ROOT_ID} .uac-quiz-score {
// //                 margin: 18px 0;
// //                 font-size: 38px;
// //                 font-weight: 750;
// //                 color: #21834d;
// //             }

// //             #${ROOT_ID} .uac-quiz-live {
// //                 position: absolute;
// //                 width: 1px;
// //                 height: 1px;
// //                 padding: 0;
// //                 margin: -1px;
// //                 overflow: hidden;
// //                 clip: rect(0,0,0,0);
// //                 white-space: nowrap;
// //                 border: 0;
// //             }

// //             @media (max-width: 520px) {
// //                 #${ROOT_ID} {
// //                     padding: 8px;
// //                 }

// //                 #${ROOT_ID} .uac-quiz-card {
// //                     padding: 15px;
// //                     max-height: 100%;
                    height: 100%;
// //                 }

// //                 #${ROOT_ID} .uac-quiz-title {
// //                     font-size: 18px;
// //                 }

// //                 #${ROOT_ID} .uac-quiz-question {
// //                     font-size: 15px;
// //                 }

// //                 #${ROOT_ID} .uac-quiz-actions {
// //                     flex-direction: column;
// //                     align-items: stretch;
// //                 }

// //                 #${ROOT_ID} .uac-quiz-button {
// //                     width: 100%;
// //                 }
// //             }
// //         `;

// //         style.textContent += "\n            #uac-quiz-root .uac-quiz-content{width:min(1100px,100%);margin:0 auto}\n            #uac-quiz-root .uac-quiz-card{display:flex;flex-direction:column}\n            #uac-quiz-root .uac-quiz-header{border-color:#29443a}\n            #uac-quiz-root .uac-quiz-title{color:#8ce6c5}\n            #uac-quiz-root .uac-quiz-close{color:#d7e9e1}\n            #uac-quiz-root .uac-quiz-question{color:#f1f7f4;font-size:clamp(20px,2vw,28px);margin:30px 0}\n            #uac-quiz-root .uac-quiz-progress-label{color:#b7ccc2}\n            #uac-quiz-root .uac-quiz-option{background:#172720;border-color:#355448;color:#edf6f1;padding:18px;font-size:16px}\n            #uac-quiz-root .uac-quiz-option:hover:not(:disabled){background:#203a2e}\n            #uac-quiz-root .uac-quiz-option.is-selected{background:#1d4435;border-color:#6cddb1}\n            #uac-quiz-root .uac-quiz-option-letter{background:#29483b;color:#b7f3d8}\n            #uac-quiz-root .uac-quiz-actions{justify-content:space-between}\n            #uac-quiz-root .uac-quiz-button{background:#16865f}\n            #uac-quiz-root .uac-quiz-button.secondary{background:#243b31;color:#dcebe3}\n            #uac-quiz-root .uac-quiz-count,#uac-quiz-root .uac-quiz-eyebrow{color:#8ce6c5;letter-spacing:.12em;font-size:12px;font-weight:800}\n            #uac-quiz-root .uac-quiz-topbar{display:flex;justify-content:space-between;gap:12px}\n            #uac-quiz-root .uac-quiz-start{max-width:720px;margin:8vh auto;text-align:center;padding:30px}\n            #uac-quiz-root .uac-quiz-start-title{color:#e9f7f0;font-size:clamp(32px,5vw,54px);margin:14px 0}\n            #uac-quiz-root .uac-quiz-start-description{color:#b8ccc2;line-height:1.7;font-size:16px}\n            #uac-quiz-root .uac-quiz-start-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:32px 0}\n            #uac-quiz-root .uac-quiz-stat{background:#172720;border:1px solid #355448;border-radius:12px;padding:16px 10px;display:grid;gap:6px}\n            #uac-quiz-root .uac-quiz-stat strong{color:#8ce6c5;font-size:16px;overflow-wrap:anywhere}\n            #uac-quiz-root .uac-quiz-stat span{color:#a9c0b5;font-size:12px}\n            #uac-quiz-root .uac-quiz-start-button{min-width:220px;padding:15px 24px;font-size:16px}\n            #uac-quiz-root .uac-quiz-results{color:#e8f4ee}\n            #uac-quiz-root .uac-quiz-review{text-align:left;margin-top:26px}\n            #uac-quiz-root .uac-quiz-review-card{border:1px solid #3a5448;background:#172720;border-radius:12px;padding:16px;margin:12px 0;line-height:1.65}\n            #uac-quiz-root .uac-quiz-review-correct{color:#8ce6c5;font-weight:700}\n            @media(max-width:620px){#uac-quiz-root .uac-quiz-start-stats{grid-template-columns:1fr}#uac-quiz-root .uac-quiz-actions{display:grid;grid-template-columns:1fr 1fr}}\n";
        document.head.appendChild(style);
// //     }

// //     /* =================================================
// //        4. ROOT CREATION
// //     ================================================= */

// //     function removeExistingRoot() {
// //         const existing = document.getElementById(ROOT_ID);
// //         if (existing) existing.remove();
// //         STATE.mounted = false;
// //     }

// //     function createRoot() {
// //         removeExistingRoot();
// //         injectStyles();

// //         const root = createElement("section", "");
// //         root.id = ROOT_ID;
// //         root.setAttribute("role", "dialog");
// //         root.setAttribute("aria-modal", "true");
// //         root.setAttribute("aria-label", getText("title"));

// //         const card = createElement("div", "uac-quiz-card");
// //         const header = createElement("header", "uac-quiz-header");
// //         const title = createElement("h2", "uac-quiz-title", getText("title"));

// //         const closeButton = createButton("×", "uac-quiz-close", close);
// //         closeButton.setAttribute("aria-label", getText("close"));

// //         header.append(title, closeButton);

// //         const content = createElement("div", "uac-quiz-content");

// //         const liveRegion = createElement("div", "uac-quiz-live", "");
// //         liveRegion.id = "uac-quiz-live-region";
// //         liveRegion.setAttribute("aria-live", "polite");

// //         card.append(header, content, liveRegion);
// //         root.appendChild(card);

// //         root.addEventListener("click", event => {
// //             if (event.target === root) close();
// //         });

// //         document.body.appendChild(root);
// //         STATE.mounted = true;

// //         return { root, content };
// //     }

// //     /* =================================================
// //        5. PROGRESS
// //     ================================================= */

// //     function createProgress(container) {
// //         const wrapper = createElement("div", "uac-quiz-progress");
// //         const label = createElement("div", "uac-quiz-progress-label");

// //         const current = STATE.currentIndex + 1;
// //         const total = STATE.questions.length;

// //         const left = createElement("span", "", `${getText("question")} ${current} / ${total}`);
// //         const right = createElement("span", "", `${getText("progress")}: ${Math.round((current / total) * 100)}%`);

// //         label.append(left, right);

// //         const track = createElement("div", "uac-quiz-progress-track");
// //         const fill = createElement("div", "uac-quiz-progress-fill");
// //         fill.style.width = `${(current / total) * 100}%`;

// //         track.appendChild(fill);
// //         wrapper.append(label, track);
// //         container.appendChild(wrapper);
// //     }

// //     /* =================================================
// //        6. HINT
// //     ================================================= */

// //     function showHint(question, container) {
// //         const existing = container.querySelector(".uac-quiz-hint");
// //         if (existing) {
// //             existing.remove();
// //             return;
// //         }

// //         const hint = createElement("div", "uac-quiz-hint");
// //         hint.setAttribute("role", "note");

// //         const heading = createElement("strong", "", `${getText("hint")}: `);
// //         const text = createElement("span", "", question.hint);

// //         hint.append(heading, text);
// //         container.appendChild(hint);
// //     }

// //     /* =================================================
// //        7. ANSWER FEEDBACK
// //     ================================================= */

// //     function showFeedback(question, selectedIndex, container) {
// //         const correct = selectedIndex === question.correct_index;

// //         const feedback = createElement(
// //             "div",
// //             `uac-quiz-feedback ${correct ? "is-correct" : "is-incorrect"}`
// //         );
// //         feedback.setAttribute("role", "status");

// //         const status = createElement("strong", "", correct ? getText("correct") : getText("incorrect"));
// //         const correctText = createElement(
// //             "p",
// //             "",
// //             `${getText("correctAnswer")}: ${question.options[question.correct_index]}`
// //         );

// //         feedback.append(status, correctText);

// //         const detail =
// //             typeof question.explanation === "string"
// //                 ? question.explanation
// //                 : question.no_pen_logic;

// //         if (detail && detail.trim()) {
// //             const heading = createElement(
// //                 "strong",
// //                 "",
// //                 typeof question.explanation === "string"
// //                     ? `${getText("explanation")}: `
// //                     : `${getText("conceptualLogic")}: `
// //             );
// //             const explanation = createElement("p", "", detail);
// //             feedback.append(heading, explanation);
// //         }

// //         container.appendChild(feedback);
// //     }

// //     /* =================================================
// //        8. QUESTION RENDERING
// //     ================================================= */

// //     function renderStartMenu() {
        const content = document.querySelector("#uac-quiz-root .uac-quiz-content");
        if (!content) return;
        content.replaceChildren();
        const intro = createElement("section", "uac-quiz-start");
        const eyebrow = createElement("p", "uac-quiz-eyebrow", "UAC • SCIENTIFIC PRACTICE");
        const title = createElement("h1", "uac-quiz-start-title", getText("title"));
        const description = createElement("p", "uac-quiz-start-description",
            "Questions and options stay inside this practice window—not in the Gemini chat. Navigate freely and submit the complete test when ready.");
        const stats = createElement("div", "uac-quiz-start-stats");
        [[String(STATE.questions.length),"Questions"],[String(STATE.config.difficulty||"Selected"),"Difficulty"],[String(STATE.config.practiceMode||"Practice"),"Practice mode"]].forEach(([value,label])=>{
            const item=createElement("div","uac-quiz-stat");
            item.append(createElement("strong","",value),createElement("span","",label));stats.appendChild(item);
        });
        const start=createButton("Start Practice","uac-quiz-button uac-quiz-start-button",()=>{STATE.started=true;renderQuestion();});
        const closeButton=createButton(getText("close"),"uac-quiz-button secondary",close);
        intro.append(eyebrow,title,description,stats,start,closeButton);content.appendChild(intro);
    }

    function renderQuestion() {
        const root=document.getElementById(ROOT_ID);
        if(!root||!STATE.started||STATE.testSubmitted)return;
        const content=root.querySelector(".uac-quiz-content");if(!content)return;
        content.replaceChildren();
        const question=STATE.questions[STATE.currentIndex];if(!question)return;
        const topbar=createElement("div","uac-quiz-topbar");
        topbar.append(createElement("span","uac-quiz-count",`QUESTION ${String(STATE.currentIndex+1).padStart(2,"0")} / ${String(STATE.questions.length).padStart(2,"0")}`),
          createElement("span","uac-quiz-count",STATE.skipped.has(STATE.currentIndex)?"Skipped • revisit anytime":Number.isInteger(STATE.answers[STATE.currentIndex])?"Answered":"Not answered"));
        content.appendChild(topbar);createProgress(content);
        content.appendChild(createElement("div","uac-quiz-question",`${STATE.currentIndex+1}. ${question.question}`));
        const options=createElement("div","uac-quiz-options"),letters=["A","B","C","D"];
        question.options.forEach((option,index)=>{
            const button=createElement("button","uac-quiz-option");button.type="button";
            button.setAttribute("aria-pressed",String(STATE.answers[STATE.currentIndex]===index));
            button.append(createElement("span","uac-quiz-option-letter",letters[index]),createElement("span","",option));
            if(STATE.answers[STATE.currentIndex]===index)button.classList.add("is-selected");
            button.addEventListener("click",()=>{STATE.answers[STATE.currentIndex]=index;STATE.skipped.delete(STATE.currentIndex);renderQuestion();});
            options.appendChild(button);
        });content.appendChild(options);
        const actions=createElement("div","uac-quiz-actions uac-quiz-navigation");
        const previous=createButton("← Previous","uac-quiz-button secondary",()=>{if(STATE.currentIndex>0){STATE.currentIndex--;renderQuestion();}});
        previous.disabled=STATE.currentIndex===0;
        const skip=createButton("Skip","uac-quiz-button secondary",()=>{STATE.skipped.add(STATE.currentIndex);if(STATE.currentIndex<STATE.questions.length-1){STATE.currentIndex++;renderQuestion();}else{announce("Last question skipped. Submit the test when ready.");renderQuestion();}});
        const next=createButton("Next →","uac-quiz-button",()=>{if(STATE.currentIndex<STATE.questions.length-1){STATE.currentIndex++;renderQuestion();}});
        next.disabled=STATE.currentIndex===STATE.questions.length-1;
        const submit=createButton("Submit Test","uac-quiz-button uac-quiz-submit-test",()=>{
            const unanswered=STATE.questions.length-STATE.answers.filter(Number.isInteger).length;
            if(window.confirm(unanswered?`You have ${unanswered} unanswered or skipped question(s). Submit anyway?`:"Submit your test and view the result?"))submitTest();
        });
        actions.append(previous,skip,next,submit);content.appendChild(actions);
        announce(`Question ${STATE.currentIndex+1} of ${STATE.questions.length}`);
    }

    function submitTest(){
        if(STATE.testSubmitted)return;STATE.testSubmitted=true;
        STATE.score=STATE.questions.reduce((score,q,index)=>score+(STATE.answers[index]===q.correct_index?1:0),0);
        renderResults(document.querySelector("#"+ROOT_ID+" .uac-quiz-content"));
    }

    function renderMistakeReview(container){
        const mistakes=STATE.questions.map((question,index)=>({question,index,selected:STATE.answers[index],skipped:STATE.skipped.has(index),correct:STATE.answers[index]===question.correct_index})).filter(item=>!item.correct);
        const section=createElement("section","uac-quiz-review");section.appendChild(createElement("h3","","Mistake Review"));
        if(!mistakes.length)section.appendChild(createElement("p","","Excellent—no incorrect or skipped questions."));
        mistakes.forEach(item=>{
            const card=createElement("article","uac-quiz-review-card");
            card.appendChild(createElement("strong","",`Q${item.index+1}. ${item.question.question}`));
            card.appendChild(createElement("p","",item.skipped?"Status: Skipped (not counted as incorrect).":`Your answer: ${item.question.options[item.selected]||"Not answered"}`));
            card.appendChild(createElement("p","uac-quiz-review-correct",`Correct answer: ${item.question.options[item.question.correct_index]}`));
            card.appendChild(createElement("p","",item.question.explanation||item.question.no_pen_logic||"No explanation supplied."));
            section.appendChild(card);
        });container.appendChild(section);
    }

        /* =================================================
       9. ANSWER SELECTION
    ================================================= */

    function selectAnswer(index) {
        if (STATE.submitted) return;
        if (!Number.isInteger(index) || index < 0 || index > 3) return;

        STATE.answers[STATE.currentIndex] = index;
        renderQuestion();
    }

    /* =================================================
       10. SUBMIT ANSWER
    ================================================= */

    function submitAnswer(){submitTest();}

        /* =================================================
       11. NEXT QUESTION
    ================================================= */

    function nextQuestion(){if(STATE.currentIndex<STATE.questions.length-1){STATE.currentIndex++;renderQuestion();}}

        /* =================================================
       12. RESULTS
    ================================================= */

    function renderResults(container){
        if(!container)return;container.replaceChildren();
        const attempted=STATE.answers.filter(Number.isInteger).length,skipped=STATE.questions.length-attempted,wrong=attempted-STATE.score;
        const results=createElement("div","uac-quiz-results");
        results.append(createElement("p","uac-quiz-eyebrow","TEST ANALYSIS"),createElement("h2","",getText("completed")),
          createElement("div","uac-quiz-score",`${STATE.score} / ${STATE.questions.length}`),
          createElement("p","",`Correct: ${STATE.score} • Incorrect: ${wrong} • Skipped: ${skipped}`),
          createElement("p","",`Attempted: ${attempted} / ${STATE.questions.length}`));
        const review=createButton("Review Mistakes","uac-quiz-button secondary",()=>{const old=container.querySelector(".uac-quiz-review");if(old)old.remove();else renderMistakeReview(container);});
        const retry=createButton("Retry Practice","uac-quiz-button",restart);
        const more=createButton("More Practice","uac-quiz-button secondary",()=>{window.dispatchEvent(new CustomEvent("uac:more-practice",{detail:{topic:STATE.config.topic||"",config:{...STATE.config},questionCount:STATE.questions.length}}));if(typeof STATE.config.onMorePractice==="function")STATE.config.onMorePractice();});
        const closeButton=createButton(getText("close"),"uac-quiz-button secondary",close);
        results.append(review,retry,more,closeButton);container.appendChild(results);announce(getText("completed"));
    }

        /* =================================================
       13. RESTART
    ================================================= */

    function restart(){
        STATE.currentIndex=0;STATE.answers=[];STATE.skipped=new Set();STATE.submitted=false;STATE.testSubmitted=false;STATE.started=true;STATE.score=0;renderQuestion();
    }

        /* =================================================
       14. CLOSE
    ================================================= */

    function close() {
        removeExistingRoot();

        if (typeof STATE.config.onClose === "function") {
            try {
                STATE.config.onClose();
            } catch (error) {
                console.error("[UAC Quiz Renderer] onClose callback failed.", error);
            }
        }
    }

    /* =================================================
       15. PUBLIC RENDER API
    ================================================= */

    function render(options = {}) {
        if (!isPlainObject(options)) {
            return { ok: false, error: "Render options must be an object." };
        }

        const questions = options.questions;
        const config = isPlainObject(options.config) ? options.config : {};
        const validation = options.validation;

        if (!isValidationSuccessful(validation)) {
            return {
                ok: false,
                error: "Quiz rendering blocked: successful structural validation is required."
            };
        }

        const dataCheck = validateQuestionData(questions);
        if (!dataCheck.valid) {
            return { ok: false, error: dataCheck.error };
        }

        if (Number.isInteger(config.quantity) && config.quantity !== questions.length) {
            return {
                ok: false,
                error: "Question count does not match the configured quantity."
            };
        }

        STATE.questions = questions.map(question => ({
            question: question.question,
            options: question.options.slice(),
            correct_index: question.correct_index,
            hint: question.hint,
            explanation: question.explanation,
            no_pen_logic: question.no_pen_logic
        }));

        STATE.config = { ...config };
        STATE.currentIndex = 0;
        STATE.answers = [];
        STATE.skipped = new Set();
        STATE.submitted = false;
        STATE.testSubmitted = false;
        STATE.started = false;
        STATE.score = 0;

        createRoot();
        renderStartMenu();

        return {
            ok: true,
            status: "rendered",
            questionCount: STATE.questions.length,
            version: VERSION
        };
    }

    /* =================================================
       16. PUBLIC API
    ================================================= */

    globalThis.UACQuizRenderer = Object.freeze({
        VERSION,
        render,
        start: () => { STATE.started = true; renderQuestion(); },
        close,
        restart,
        isValidationSuccessful,
        validateQuestionData
    });

    console.log(`[UAC] Quiz Renderer v${VERSION} initialized.`);

})();

/* =====================================================
   END OF QUIZ_RENDERER.JS
===================================================== */




