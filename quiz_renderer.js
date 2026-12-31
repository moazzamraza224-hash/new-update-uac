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

// //     const VERSION = "3.5.0";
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
// //                 background: rgba(20, 20, 20, 0.62);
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
// //                 width: min(760px, 100%);
// //                 max-height: min(88vh, 850px);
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
// //                     max-height: 94vh;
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

// //         document.head.appendChild(style);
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

// //     function renderQuestion() {
// //         const root = document.getElementById(ROOT_ID);
// //         if (!root) return;

// //         const content = root.querySelector(".uac-quiz-content");
// //         if (!content) return;

// //         content.replaceChildren();

// //         const question = STATE.questions[STATE.currentIndex];
// //         if (!question) {
// //             renderResults(content);
// //             return;
// //         }

// //         createProgress(content);

// //         const questionText = createElement(
// //             "div",
// //             "uac-quiz-question",
// //             `${getText("question")} ${STATE.currentIndex + 1}. ${question.question}`
// //         );
// //         content.appendChild(questionText);

// //         const optionsContainer = createElement("div", "uac-quiz-options");
// //         const letters = ["A", "B", "C", "D"];

// //         question.options.forEach((option, index) => {
// //             const button = createElement("button", "uac-quiz-option");
// //             button.type = "button";
// //             button.setAttribute("aria-pressed", "false");

// //             const letter = createElement("span", "uac-quiz-option-letter", letters[index]);
// //             const optionText = createElement("span", "", option);
// //             button.append(letter, optionText);

// //             if (STATE.answers[STATE.currentIndex] === index) {
// //                 button.classList.add("is-selected");
// //                 button.setAttribute("aria-pressed", "true");
// //             }

// //             if (STATE.submitted) {
// //                 button.disabled = true;
// //                 if (index === question.correct_index) {
// //                     button.classList.add("is-correct");
// //                 } else if (index === STATE.answers[STATE.currentIndex]) {
// //                     button.classList.add("is-incorrect");
// //                 }
// //             } else {
// //                 button.addEventListener("click", () => {
// //                     selectAnswer(index);
// //                 });
// //             }

// //             optionsContainer.appendChild(button);
// //         });

// //         content.appendChild(optionsContainer);

// //         if (STATE.submitted) {
// //             showFeedback(question, STATE.answers[STATE.currentIndex], content);
// //         }

// //         const actions = createElement("div", "uac-quiz-actions");

// //         const hintButton = createButton(
// //             getText("hint"),
// //             "uac-quiz-button secondary",
// //             () => showHint(question, content)
// //         );
// //         actions.appendChild(hintButton);

// //         if (!STATE.submitted) {
// //             const submitButton = createButton(
// //                 getText("submit"),
// //                 "uac-quiz-button",
// //                 submitAnswer
// //             );
// //             submitButton.disabled = !Number.isInteger(STATE.answers[STATE.currentIndex]);
// //             actions.appendChild(submitButton);
// //         } else {
// //             const isLast = STATE.currentIndex === STATE.questions.length - 1;
// //             const nextButton = createButton(
// //                 isLast ? getText("finish") : getText("next"),
// //                 "uac-quiz-button",
// //                 nextQuestion
// //             );
// //             actions.appendChild(nextButton);
// //         }

// //         content.appendChild(actions);
// //     }

// //     /* =================================================
// //        9. ANSWER SELECTION
// //     ================================================= */

// //     function selectAnswer(index) {
// //         if (STATE.submitted) return;
// //         if (!Number.isInteger(index) || index < 0 || index > 3) return;

// //         STATE.answers[STATE.currentIndex] = index;
// //         renderQuestion();
// //     }

// //     /* =================================================
// //        10. SUBMIT ANSWER
// //     ================================================= */

// //     function submitAnswer() {
// //         if (STATE.submitted) return;

// //         const selected = STATE.answers[STATE.currentIndex];
// //         if (!Number.isInteger(selected)) {
// //             announce(getText("selectOption"));
// //             return;
// //         }

// //         STATE.submitted = true;
// //         const question = STATE.questions[STATE.currentIndex];

// //         if (selected === question.correct_index) {
// //             STATE.score++;
// //         }

// //         renderQuestion();
// //         announce(getText("answered"));
// //     }

// //     /* =================================================
// //        11. NEXT QUESTION
// //     ================================================= */

// //     function nextQuestion() {
// //         if (!STATE.submitted) return;

// //         if (STATE.currentIndex >= STATE.questions.length - 1) {
// //             const root = document.getElementById(ROOT_ID);
// //             if (root) {
// //                 const content = root.querySelector(".uac-quiz-content");
// //                 renderResults(content);
// //             }
// //             return;
// //         }

// //         STATE.currentIndex++;
// //         STATE.submitted = false;
// //         renderQuestion();
// //     }

// //     /* =================================================
// //        12. RESULTS
// //     ================================================= */

// //     function renderResults(container) {
// //         container.replaceChildren();

// //         const results = createElement("div", "uac-quiz-results");
// //         const heading = createElement("h2", "", getText("completed"));
// //         const score = createElement("div", "uac-quiz-score", `${STATE.score} / ${STATE.questions.length}`);
// //         const scoreLabel = createElement(
// //             "p",
// //             "",
// //             `${getText("score")}: ${STATE.score} ${getText("outOf")} ${STATE.questions.length}`
// //         );

// //         const restartButton = createButton(getText("restart"), "uac-quiz-button", restart);
// //         const closeButton = createButton(getText("close"), "uac-quiz-button secondary", close);

// //         results.append(heading, score, scoreLabel, restartButton, closeButton);
// //         container.appendChild(results);
// //         announce(getText("completed"));
// //     }

// //     /* =================================================
// //        13. RESTART
// //     ================================================= */

// //     function restart() {
// //         STATE.currentIndex = 0;
// //         STATE.answers = [];
// //         STATE.submitted = false;
// //         STATE.score = 0;
// //         renderQuestion();
// //     }

// //     /* =================================================
// //        14. CLOSE
// //     ================================================= */

// //     function close() {
// //         removeExistingRoot();

// //         if (typeof STATE.config.onClose === "function") {
// //             try {
// //                 STATE.config.onClose();
// //             } catch (error) {
// //                 console.error("[UAC Quiz Renderer] onClose callback failed.", error);
// //             }
// //         }
// //     }

// //     /* =================================================
// //        15. PUBLIC RENDER API
// //     ================================================= */

// //     function render(options = {}) {
// //         if (!isPlainObject(options)) {
// //             return { ok: false, error: "Render options must be an object." };
// //         }

// //         const questions = options.questions;
// //         const config = isPlainObject(options.config) ? options.config : {};
// //         const validation = options.validation;

// //         if (!isValidationSuccessful(validation)) {
// //             return {
// //                 ok: false,
// //                 error: "Quiz rendering blocked: successful structural validation is required."
// //             };
// //         }

// //         const dataCheck = validateQuestionData(questions);
// //         if (!dataCheck.valid) {
// //             return { ok: false, error: dataCheck.error };
// //         }

// //         if (Number.isInteger(config.quantity) && config.quantity !== questions.length) {
// //             return {
// //                 ok: false,
// //                 error: "Question count does not match the configured quantity."
// //             };
// //         }

// //         STATE.questions = questions.map(question => ({
// //             question: question.question,
// //             options: question.options.slice(),
// //             correct_index: question.correct_index,
// //             hint: question.hint,
// //             explanation: question.explanation,
// //             no_pen_logic: question.no_pen_logic
// //         }));

// //         STATE.config = { ...config };
// //         STATE.currentIndex = 0;
// //         STATE.answers = [];
// //         STATE.submitted = false;
// //         STATE.score = 0;

// //         createRoot();
// //         renderQuestion();

// //         return {
// //             ok: true,
// //             status: "rendered",
// //             questionCount: STATE.questions.length,
// //             version: VERSION
// //         };
// //     }

// //     /* =================================================
// //        16. PUBLIC API
// //     ================================================= */

// //     globalThis.UACQuizRenderer = Object.freeze({
// //         VERSION,
// //         render,
// //         close,
// //         restart,
// //         isValidationSuccessful,
// //         validateQuestionData
// //     });

// //     console.log(`[UAC] Quiz Renderer v${VERSION} initialized.`);

// // })();

// // /* =====================================================
// //    END OF QUIZ_RENDERER.JS
// // ===================================================== */

















"use strict";

/* =====================================================
   UNIVERSAL AI CONTROL SYSTEM
   PLATFORM: GOOGLE GEMINI
   FILE: quiz_renderer.js
   VERSION: 3.5.0 (INTERACTIVE PRACTICE & ZERO HALLUCINATION)

   RESPONSIBILITY:
   - Render validated practice questions
   - Interactive MCQ modal experience
   - Real-time feedback, hint reveal & explanations
   - Score tracking, progress bar & restart flow

   SECURITY & STABILITY:
   - Zero unsanitized innerHTML
   - Pure DOM generation using textContent
   - Gated behind strict structural validation
===================================================== */

(() => {
    if (globalThis.UACQuizRenderer) {
        console.warn("[UAC] Quiz Renderer already initialized.");
        return;
    }

    const VERSION = "3.5.0";
    const ROOT_ID = "uac-quiz-root";
    const STYLE_ID = "uac-quiz-renderer-styles";

    const STATE = {
        questions: [],
        config: {},
        currentIndex: 0,
        answers: [],
        submitted: false,
        score: 0,
        mounted: false,
        persistenceKey: ""
    };

    function makePersistenceKey(questions, explicitId) {
        const source = JSON.stringify(questions.map(q => [q.question, q.options]));
        let hash = 2166136261;
        for (let i = 0; i < source.length; i++) {
            hash ^= source.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return "uacQuizProgress:v1:" + (location.pathname || "gemini") + ":" + (explicitId || (hash >>> 0).toString(36));
    }

    function saveProgress() {
        if (!STATE.persistenceKey) return;
        try {
            localStorage.setItem(STATE.persistenceKey, JSON.stringify({
                currentIndex: STATE.currentIndex,
                answers: STATE.answers,
                submitted: STATE.submitted,
                score: STATE.score,
                updatedAt: Date.now()
            }));
        } catch (error) {
            console.warn("[UAC Quiz Renderer] Progress save failed.", error);
        }
    }

    function restoreProgress() {
        if (!STATE.persistenceKey) return false;
        try {
            const saved = JSON.parse(localStorage.getItem(STATE.persistenceKey) || "null");
            if (!saved || typeof saved !== "object") return false;
            STATE.currentIndex = Math.max(0, Math.min(STATE.questions.length - 1, Number(saved.currentIndex) || 0));
            STATE.answers = Array.isArray(saved.answers)
                ? saved.answers.slice(0, STATE.questions.length).map(v => Number.isInteger(v) && v >= 0 && v <= 3 ? v : null)
                : [];
            STATE.submitted = saved.submitted === true;
            STATE.score = Math.max(0, Number(saved.score) || 0);
            return true;
        } catch (error) {
            console.warn("[UAC Quiz Renderer] Progress restore failed.", error);
            return false;
        }
    }

    const TEXT = {
        Hindi: {
            title: "UAC इंटरैक्टिव क्विज़",
            question: "प्रश्न",
            submit: "उत्तर जमा करें",
            next: "अगला प्रश्न",
            finish: "क्विज़ पूरा करें",
            restart: "दोबारा शुरू करें",
            close: "बंद करें",
            hint: "संकेत देखें",
            explanation: "व्याख्या",
            correct: "सही उत्तर!",
            incorrect: "गलत उत्तर।",
            correctAnswer: "सही उत्तर",
            score: "आपका स्कोर",
            completed: "क्विज़ पूरा हुआ!",
            progress: "प्रगति",
            selectOption: "कृपया कोई एक विकल्प चुनें।",
            answered: "उत्तर जमा हो चुका है।",
            result: "परिणाम",
            outOf: "में से",
            conceptualLogic: "Conceptual Logic",
            questionNumber: "प्रश्न संख्या"
        },

        English: {
            title: "UAC Interactive Quiz",
            question: "Question",
            submit: "Submit Answer",
            next: "Next Question",
            finish: "Finish Quiz",
            restart: "Restart Quiz",
            close: "Close",
            hint: "Show Hint",
            explanation: "Explanation",
            correct: "Correct answer!",
            incorrect: "Incorrect answer.",
            correctAnswer: "Correct answer",
            score: "Your Score",
            completed: "Quiz Completed!",
            progress: "Progress",
            selectOption: "Please select an option.",
            answered: "Your answer has been submitted.",
            result: "Result",
            outOf: "out of",
            conceptualLogic: "Conceptual Logic",
            questionNumber: "Question Number"
        },

        Hinglish: {
            title: "UAC Interactive Quiz",
            question: "Question",
            submit: "Submit Answer",
            next: "Next Question",
            finish: "Finish Quiz",
            restart: "Restart Quiz",
            close: "Close",
            hint: "Hint Dekhein",
            explanation: "Explanation",
            correct: "Bilkul sahi jawab!",
            incorrect: "Jawab galat hai.",
            correctAnswer: "Correct Answer",
            score: "Aapka Score",
            completed: "Quiz Complete Ho Gaya!",
            progress: "Progress",
            selectOption: "Pehle ek option select karein.",
            answered: "Answer submit ho chuka hai.",
            result: "Result",
            outOf: "mein se",
            conceptualLogic: "Conceptual Logic",
            questionNumber: "Question Number"
        }
    };

    /* =================================================
       1. BASIC HELPERS
    ================================================= */

    function isPlainObject(value) {
        if (value === null || typeof value !== "object" || Array.isArray(value)) {
            return false;
        }
        const prototype = Object.getPrototypeOf(value);
        return prototype === Object.prototype || prototype === null;
    }

    function toSafeText(value) {
        if (typeof value === "string") return value;
        if (typeof value === "number" || typeof value === "boolean") return String(value);
        return "";
    }

    function getLanguage(config) {
        const language = config?.language;
        return TEXT[language] ? language : "English";
    }

    function getText(key) {
        return (
            TEXT[getLanguage(STATE.config)]?.[key] ||
            TEXT.English[key] ||
            key
        );
    }

    function createElement(tag, className, text = null) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== null) element.textContent = toSafeText(text);
        return element;
    }

    function createButton(label, className, onClick) {
        const button = createElement("button", className, label);
        button.type = "button";
        button.addEventListener("click", onClick);
        return button;
    }

    function announce(message) {
        const liveRegion = document.getElementById("uac-quiz-live-region");
        if (liveRegion) liveRegion.textContent = message;
    }

    /* =================================================
       2. QUESTION DATA CHECK
    ================================================= */

    function validateQuestionData(questions) {
        if (!Array.isArray(questions)) {
            return { valid: false, error: "Questions must be an array." };
        }

        if (questions.length < 1 || questions.length > 20) {
            return { valid: false, error: "Question count must be between 1 and 20." };
        }

        for (let index = 0; index < questions.length; index++) {
            const question = questions[index];

            if (!isPlainObject(question)) {
                return { valid: false, error: `Question ${index + 1} is not a valid object.` };
            }

            if (typeof question.question !== "string" || !question.question.trim()) {
                return { valid: false, error: `Question ${index + 1} has no question text.` };
            }

            if (
                !Array.isArray(question.options) ||
                question.options.length !== 4 ||
                !question.options.every(
                    option => typeof option === "string" && option.trim().length > 0
                )
            ) {
                return { valid: false, error: `Question ${index + 1} must contain four text options.` };
            }

            if (
                !Number.isInteger(question.correct_index) ||
                question.correct_index < 0 ||
                question.correct_index > 3
            ) {
                return { valid: false, error: `Question ${index + 1} has an invalid correct_index.` };
            }

            if (typeof question.hint !== "string") {
                return { valid: false, error: `Question ${index + 1} has an invalid hint.` };
            }

            const hasExplanation = typeof question.explanation === "string";
            const hasConceptualLogic = typeof question.no_pen_logic === "string";

            if (!hasExplanation && !hasConceptualLogic) {
                return {
                    valid: false,
                    error: `Question ${index + 1} has no explanation or conceptual logic.`
                };
            }
        }

        return { valid: true, error: null };
    }

    function isValidationSuccessful(validation) {
        if (validation === true) return true;
        if (!isPlainObject(validation)) return false;
        return validation.valid === true || validation.structuralValidation === true;
    }

    /* =================================================
       3. STYLES
    ================================================= */

    function injectStyles() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement("style");
        style.id = STYLE_ID;

        style.textContent = `
            #${ROOT_ID} {
                position: fixed;
                inset: 0;
                z-index: 2147483000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                background: rgba(20, 20, 20, 0.62);
                font-family: Arial, Helvetica, sans-serif;
                color: #29251f;
                box-sizing: border-box;
            }

            #${ROOT_ID} *,
            #${ROOT_ID} *::before,
            #${ROOT_ID} *::after {
                box-sizing: border-box;
            }

            #${ROOT_ID} .uac-quiz-card {
                width: min(760px, 100%);
                max-height: min(88vh, 850px);
                overflow-y: auto;
                background: #fffdf8;
                border: 1px solid #d8c9b5;
                border-radius: 16px;
                box-shadow: 0 16px 55px rgba(0,0,0,.30);
                padding: 22px;
            }

            #${ROOT_ID} .uac-quiz-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 12px;
                padding-bottom: 14px;
                border-bottom: 1px solid #e6ddcf;
            }

            #${ROOT_ID} .uac-quiz-title {
                margin: 0;
                font-size: 21px;
                font-weight: 700;
                color: #62452e;
            }

            #${ROOT_ID} .uac-quiz-close {
                border: 0;
                background: transparent;
                color: #554a3e;
                font-size: 24px;
                cursor: pointer;
                padding: 4px 10px;
                border-radius: 50%;
                line-height: 1;
            }

            #${ROOT_ID} .uac-quiz-close:hover {
                background: #eee5dc;
            }

            #${ROOT_ID} .uac-quiz-progress {
                margin: 17px 0;
            }

            #${ROOT_ID} .uac-quiz-progress-label {
                display: flex;
                justify-content: space-between;
                gap: 10px;
                font-size: 13px;
                color: #655b50;
                margin-bottom: 7px;
            }

            #${ROOT_ID} .uac-quiz-progress-track {
                height: 8px;
                overflow: hidden;
                background: #e9e2d7;
                border-radius: 20px;
            }

            #${ROOT_ID} .uac-quiz-progress-fill {
                height: 100%;
                width: 0;
                background: #21834d;
                border-radius: 20px;
                transition: width .25s ease;
            }

            #${ROOT_ID} .uac-quiz-question {
                font-size: 17px;
                line-height: 1.6;
                font-weight: 600;
                margin: 18px 0;
                white-space: pre-wrap;
                overflow-wrap: anywhere;
                color: #2b231d;
            }

            #${ROOT_ID} .uac-quiz-options {
                display: grid;
                gap: 10px;
            }

            #${ROOT_ID} .uac-quiz-option {
                display: flex;
                align-items: flex-start;
                gap: 12px;
                width: 100%;
                padding: 13px 14px;
                border: 1px solid #d8d0c5;
                border-radius: 10px;
                background: #ffffff;
                color: #29251f;
                text-align: left;
                cursor: pointer;
                font-size: 14.5px;
                line-height: 1.5;
                transition: border-color .15s ease, background .15s ease;
            }

            #${ROOT_ID} .uac-quiz-option:hover:not(:disabled) {
                border-color: #21834d;
                background: #f4f9f4;
            }

            #${ROOT_ID} .uac-quiz-option:focus-visible,
            #${ROOT_ID} button:focus-visible {
                outline: 3px solid #21834d;
                outline-offset: 2px;
            }

            #${ROOT_ID} .uac-quiz-option:disabled {
                cursor: default;
                opacity: 1;
            }

            #${ROOT_ID} .uac-quiz-option.is-selected {
                border: 2px solid #21834d;
                background: #eef6ee;
            }

            #${ROOT_ID} .uac-quiz-option.is-correct {
                border: 2px solid #1e7e44;
                background: #e4f4e7;
                color: #12532c;
                font-weight: 600;
            }

            #${ROOT_ID} .uac-quiz-option.is-incorrect {
                border: 2px solid #b3261e;
                background: #fcebea;
                color: #8c1d18;
            }

            #${ROOT_ID} .uac-quiz-option-letter {
                flex: 0 0 25px;
                width: 25px;
                height: 25px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                background: #eee7dc;
                font-size: 13px;
                font-weight: 700;
                color: #5b3c2c;
            }

            #${ROOT_ID} .uac-quiz-feedback {
                margin-top: 16px;
                padding: 14px;
                border-radius: 10px;
                background: #f1eee8;
                line-height: 1.6;
                white-space: pre-wrap;
                overflow-wrap: anywhere;
            }

            #${ROOT_ID} .uac-quiz-feedback.is-correct {
                background: #e8f5e9;
                color: #1b5e20;
                border: 1px solid #c8e6c9;
            }

            #${ROOT_ID} .uac-quiz-feedback.is-incorrect {
                background: #ffebee;
                color: #b71c1c;
                border: 1px solid #ffcdd2;
            }

            #${ROOT_ID} .uac-quiz-hint {
                margin-top: 12px;
                padding: 12px;
                background: #fff8e1;
                border: 1px solid #ffe082;
                border-radius: 9px;
                white-space: pre-wrap;
                line-height: 1.55;
                color: #6a4f00;
            }

            #${ROOT_ID} .uac-quiz-actions {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 10px;
                margin-top: 20px;
            }

            #${ROOT_ID} .uac-quiz-button {
                border: 0;
                border-radius: 8px;
                padding: 11px 18px;
                background: #21834d;
                color: #ffffff;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: background .15s ease;
            }

            #${ROOT_ID} .uac-quiz-button:hover:not(:disabled) {
                background: #17683c;
            }

            #${ROOT_ID} .uac-quiz-button:disabled {
                opacity: .5;
                cursor: not-allowed;
            }

            #${ROOT_ID} .uac-quiz-button.secondary {
                background: #eee5dc;
                color: #5b3c2c;
            }

            #${ROOT_ID} .uac-quiz-button.secondary:hover {
                background: #e3d8ce;
            }

            #${ROOT_ID} .uac-quiz-results {
                text-align: center;
                padding: 28px 10px;
            }

            #${ROOT_ID} .uac-quiz-score {
                margin: 18px 0;
                font-size: 38px;
                font-weight: 750;
                color: #21834d;
            }

            #${ROOT_ID} .uac-quiz-live {
                position: absolute;
                width: 1px;
                height: 1px;
                padding: 0;
                margin: -1px;
                overflow: hidden;
                clip: rect(0,0,0,0);
                white-space: nowrap;
                border: 0;
            }

            @media (max-width: 520px) {
                #${ROOT_ID} {
                    padding: 8px;
                }

                #${ROOT_ID} .uac-quiz-card {
                    padding: 15px;
                    max-height: 94vh;
                }

                #${ROOT_ID} .uac-quiz-title {
                    font-size: 18px;
                }

                #${ROOT_ID} .uac-quiz-question {
                    font-size: 15px;
                }

                #${ROOT_ID} .uac-quiz-actions {
                    flex-direction: column;
                    align-items: stretch;
                }

                #${ROOT_ID} .uac-quiz-button {
                    width: 100%;
                }
            }
        `;

        document.head.appendChild(style);
    }

    /* =================================================
       4. ROOT CREATION
    ================================================= */

    function removeExistingRoot() {
        const existing = document.getElementById(ROOT_ID);
        if (existing) existing.remove();
        STATE.mounted = false;
    }

    function createRoot() {
        removeExistingRoot();
        injectStyles();

        const root = createElement("section", "");
        root.id = ROOT_ID;
        root.setAttribute("role", "dialog");
        root.setAttribute("aria-modal", "true");
        root.setAttribute("aria-label", getText("title"));

        const card = createElement("div", "uac-quiz-card");
        const header = createElement("header", "uac-quiz-header");
        const title = createElement("h2", "uac-quiz-title", getText("title"));

        const closeButton = createButton("×", "uac-quiz-close", close);
        closeButton.setAttribute("aria-label", getText("close"));

        header.append(title, closeButton);

        const content = createElement("div", "uac-quiz-content");

        const liveRegion = createElement("div", "uac-quiz-live", "");
        liveRegion.id = "uac-quiz-live-region";
        liveRegion.setAttribute("aria-live", "polite");

        card.append(header, content, liveRegion);
        root.appendChild(card);

        root.addEventListener("click", event => {
            if (event.target === root) close();
        });

        document.body.appendChild(root);
        STATE.mounted = true;

        return { root, content };
    }

    /* =================================================
       5. PROGRESS
    ================================================= */

    function createProgress(container) {
        const wrapper = createElement("div", "uac-quiz-progress");
        const label = createElement("div", "uac-quiz-progress-label");

        const current = STATE.currentIndex + 1;
        const total = STATE.questions.length;

        const left = createElement("span", "", `${getText("question")} ${current} / ${total}`);
        const right = createElement("span", "", `${getText("progress")}: ${Math.round((current / total) * 100)}%`);

        label.append(left, right);

        const track = createElement("div", "uac-quiz-progress-track");
        const fill = createElement("div", "uac-quiz-progress-fill");
        fill.style.width = `${(current / total) * 100}%`;

        track.appendChild(fill);
        wrapper.append(label, track);
        container.appendChild(wrapper);
    }

    /* =================================================
       6. HINT
    ================================================= */

    function showHint(question, container) {
        const existing = container.querySelector(".uac-quiz-hint");
        if (existing) {
            existing.remove();
            return;
        }

        const hint = createElement("div", "uac-quiz-hint");
        hint.setAttribute("role", "note");

        const heading = createElement("strong", "", `${getText("hint")}: `);
        const text = createElement("span", "", question.hint);

        hint.append(heading, text);
        container.appendChild(hint);
    }

    /* =================================================
       7. ANSWER FEEDBACK
    ================================================= */

    function showFeedback(question, selectedIndex, container) {
        const correct = selectedIndex === question.correct_index;

        const feedback = createElement(
            "div",
            `uac-quiz-feedback ${correct ? "is-correct" : "is-incorrect"}`
        );
        feedback.setAttribute("role", "status");

        const status = createElement("strong", "", correct ? getText("correct") : getText("incorrect"));
        const correctText = createElement(
            "p",
            "",
            `${getText("correctAnswer")}: ${question.options[question.correct_index]}`
        );

        feedback.append(status, correctText);

        const detail =
            typeof question.explanation === "string"
                ? question.explanation
                : question.no_pen_logic;

        if (detail && detail.trim()) {
            const heading = createElement(
                "strong",
                "",
                typeof question.explanation === "string"
                    ? `${getText("explanation")}: `
                    : `${getText("conceptualLogic")}: `
            );
            const explanation = createElement("p", "", detail);
            feedback.append(heading, explanation);
        }

        container.appendChild(feedback);
    }

    /* =================================================
       8. QUESTION RENDERING
    ================================================= */

    function renderQuestion() {
        const root = document.getElementById(ROOT_ID);
        if (!root) return;

        const content = root.querySelector(".uac-quiz-content");
        if (!content) return;

        content.replaceChildren();

        const question = STATE.questions[STATE.currentIndex];
        if (!question) {
            renderResults(content);
            return;
        }

        createProgress(content);

        const questionText = createElement(
            "div",
            "uac-quiz-question",
            `${getText("question")} ${STATE.currentIndex + 1}. ${question.question}`
        );
        content.appendChild(questionText);

        const optionsContainer = createElement("div", "uac-quiz-options");
        const letters = ["A", "B", "C", "D"];

        question.options.forEach((option, index) => {
            const button = createElement("button", "uac-quiz-option");
            button.type = "button";
            button.setAttribute("aria-pressed", "false");

            const letter = createElement("span", "uac-quiz-option-letter", letters[index]);
            const optionText = createElement("span", "", option);
            button.append(letter, optionText);

            if (STATE.answers[STATE.currentIndex] === index) {
                button.classList.add("is-selected");
                button.setAttribute("aria-pressed", "true");
            }

            if (STATE.submitted) {
                button.disabled = true;
                if (index === question.correct_index) {
                    button.classList.add("is-correct");
                } else if (index === STATE.answers[STATE.currentIndex]) {
                    button.classList.add("is-incorrect");
                }
            } else {
                button.addEventListener("click", () => {
                    selectAnswer(index);
                });
            }

            optionsContainer.appendChild(button);
        });

        content.appendChild(optionsContainer);

        if (STATE.submitted) {
            showFeedback(question, STATE.answers[STATE.currentIndex], content);
        }

        const actions = createElement("div", "uac-quiz-actions");

        const hintButton = createButton(
            getText("hint"),
            "uac-quiz-button secondary",
            () => showHint(question, content)
        );
        actions.appendChild(hintButton);

        if (!STATE.submitted) {
            const submitButton = createButton(
                getText("submit"),
                "uac-quiz-button",
                submitAnswer
            );
            submitButton.disabled = !Number.isInteger(STATE.answers[STATE.currentIndex]);
            actions.appendChild(submitButton);
        } else {
            const isLast = STATE.currentIndex === STATE.questions.length - 1;
            const nextButton = createButton(
                isLast ? getText("finish") : getText("next"),
                "uac-quiz-button",
                nextQuestion
            );
            actions.appendChild(nextButton);
        }

        content.appendChild(actions);
    }

    /* =================================================
       9. ANSWER SELECTION
    ================================================= */

    function selectAnswer(index) {
        if (STATE.submitted) return;
        if (!Number.isInteger(index) || index < 0 || index > 3) return;

        STATE.answers[STATE.currentIndex] = index;
        saveProgress();
        renderQuestion();
    }

    /* =================================================
       10. SUBMIT ANSWER
    ================================================= */

    function submitAnswer() {
        if (STATE.submitted) return;

        const selected = STATE.answers[STATE.currentIndex];
        if (!Number.isInteger(selected)) {
            announce(getText("selectOption"));
            return;
        }

        STATE.submitted = true;
        const question = STATE.questions[STATE.currentIndex];

        if (selected === question.correct_index) {
            STATE.score++;
        }

        saveProgress();
        renderQuestion();
        announce(getText("answered"));
    }

    /* =================================================
       11. NEXT QUESTION
    ================================================= */

    function nextQuestion() {
        if (!STATE.submitted) return;

        if (STATE.currentIndex >= STATE.questions.length - 1) {
            const root = document.getElementById(ROOT_ID);
            if (root) {
                const content = root.querySelector(".uac-quiz-content");
                renderResults(content);
            }
            return;
        }

        STATE.currentIndex++;
        STATE.submitted = false;
        saveProgress();
        renderQuestion();
    }

    /* =================================================
       12. RESULTS
    ================================================= */

    function renderResults(container) {
        container.replaceChildren();

        const results = createElement("div", "uac-quiz-results");
        const heading = createElement("h2", "", getText("completed"));
        const score = createElement("div", "uac-quiz-score", `${STATE.score} / ${STATE.questions.length}`);
        const scoreLabel = createElement(
            "p",
            "",
            `${getText("score")}: ${STATE.score} ${getText("outOf")} ${STATE.questions.length}`
        );

        const restartButton = createButton(getText("restart"), "uac-quiz-button", restart);
        const closeButton = createButton(getText("close"), "uac-quiz-button secondary", close);

        results.append(heading, score, scoreLabel, restartButton, closeButton);
        container.appendChild(results);
        announce(getText("completed"));
    }

    /* =================================================
       13. RESTART
    ================================================= */

    function restart() {
        STATE.currentIndex = 0;
        STATE.answers = [];
        STATE.submitted = false;
        STATE.score = 0;
        saveProgress();
        renderQuestion();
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
        STATE.persistenceKey = makePersistenceKey(STATE.questions, options.quizId || "");
        STATE.currentIndex = 0;
        STATE.answers = [];
        STATE.submitted = false;
        STATE.score = 0;
        const resumed = restoreProgress();

        createRoot();
        renderQuestion();
        saveProgress();

        return {
            ok: true,
            status: resumed ? "resumed" : "rendered",
            resumed,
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




