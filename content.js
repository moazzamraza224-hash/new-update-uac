// (() => {
//     "use strict";

//     // =====================================================
//     // UNIVERSAL AI CONTROL SYSTEM
//     // PLATFORM: GOOGLE GEMINI
//     // FILE: content.js
//     // VERSION: 3.0 (SYNCHRONIZED & STABILIZED)
//     // UI: SYNCHRONIZED 4-COLUMN CONTROL PANEL
//     // =====================================================

//     if (window.__UAC_GEMINI_INITIALIZED__) return;
//     window.__UAC_GEMINI_INITIALIZED__ = true;

//     // =====================================================
//     // 1. DEPENDENCIES & CONSTANTS
//     // =====================================================

//     const Engine = globalThis.UACPromptEngine;
//     const Validator = globalThis.UACValidator;
//     const QuizRenderer = globalThis.UACQuizRenderer;
//     const QuestionPractice = globalThis.UACQuestionPractice;

//     const TEST_INPUT = "UAC-VERIFY-7319";
//     const STORAGE_KEY = "uacGeminiConfig";

//     const SUBJECTS = Object.freeze([
//         "Physics",
//         "Chemistry",
//         "Mathematics"
//     ]);

//     const LANGUAGES = Object.freeze([
//         "Hindi",
//         "English",
//         "Hinglish"
//     ]);

//     const CLASSES = Object.freeze([
//         "Class 11",
//         "Class 12"
//     ]);

//     const DEFAULT_CONFIG = Object.freeze({
//         subject: "Physics",
//         language: "Hinglish",
//         domain: "",
//         learningMode: "",
//         submode: "",
//         practiceMode: "",
//         classLevel: "Class 11",
//         difficulty: "Easy",
//         quantity: 10,
//         yearRange: 10,
//         category: "Core Concept & Reasoning"
//     });

//     const VALID_DIFFICULTIES = Object.freeze([
//         "Easy",
//         "Intermediate",
//         "Difficult"
//     ]);

//     const VALID_QUANTITIES = Object.freeze({
//         min: 1,
//         max: 20
//     });

//     const VALID_YEAR_RANGE = Object.freeze({
//         min: 1,
//         max: 50
//     });

//     const FALLBACK_CATEGORIES = Object.freeze([
//         "Information-Based",
//         "Core Concept & Reasoning",
//         "NCERT & Board Pattern"
//     ]);

//     const LEARNING_MODES = Object.freeze([
//         {
//             value: "quick",
//             label: "Quick Doubt Solver",
//             submodes: [
//                 "Dictionary",
//                 "Yes and No",
//                 "Confusion",
//                 "Formula",
//                 "What?",
//                 "How?",
//                 "Why?",
//                 "When?"
//             ]
//         },
//         {
//             value: "deep",
//             label: "Deep Learning",
//             submodes: [
//                 "Information",
//                 "First Principles",
//                 "Condition or Range",
//                 "Failure Point & Limitation",
//                 "Mechanism / Working",
//                 "Where Usage Concept",
//                 "Process"
//             ]
//         },
//         {
//             value: "image",
//             label: "Image Problem Solver",
//             submodes: [
//                 "First Principles",
//                 "Approachment",
//                 "First Think",
//                 "Analogy Mapping",
//                 "What Ask",
//                 "Solver",
//                 "Application"
//             ]
//         },
//         {
//             value: "revision",
//             label: "Revision Engine",
//             submodes: [
//                 "Quick Revision",
//                 "Short Notes",
//                 "Important Formulas",
//                 "Key Concepts",
//                 "Full Revision"
//             ]
//         },
//         {
//             value: "question-practice",
//             label: "Question Practice",
//             submodes: [
//                 "NCERT Text",
//                 "NCERT PYQs",
//                 "NCERT Conceptual Practice",
//                 "JEE Conceptual Practice",
//                 "JEE Level Question"
//             ]
//         }
//     ]);

//     const PRACTICE_MODES = Object.freeze({
//         "NCERT Text": {
//             domain: "standard",
//             key: "ncert-text"
//         },
//         "NCERT PYQs": {
//             domain: "standard",
//             key: "ncert-pyq"
//         },
//         "NCERT Conceptual Practice": {
//             domain: "conceptual",
//             key: "ncert-conceptual"
//         },
//         "JEE Conceptual Practice": {
//             domain: "conceptual",
//             key: "jee-conceptual"
//         },
//         "JEE Level Question": {
//             domain: "standard",
//             key: "jee-standard"
//         }
//     });

//     const RESPONSE_STABLE_DELAY = 1400;
//     const RESPONSE_RECHECK_DELAY = 700;
//     const RESPONSE_MAX_WAIT = 120000;
//     const RESPONSE_MAX_LENGTH = 100000;

//     // =====================================================
//     // 2. RUNTIME STATE
//     // =====================================================

//     let config = { ...DEFAULT_CONFIG };

//     let panelCreated = false;
//     let bypassNextSend = false;
//     let isProcessingSend = false;

//     let positionFrame = 0;
//     let mutationObserver = null;

//     let saveQueue = Promise.resolve();
//     let configSaveTimer = null;

//     let pendingPractice = null;
//     let responseCaptureTimer = null;
//     let responseTimeoutTimer = null;
//     let responseCheckAttempts = 0;

//     let lastCapturedResponseText = "";
//     let lastCapturedRequestId = null;

//     // Persistent Anchor for Toggle Icon
//     let lastValidAnchor = null;

//     // =====================================================
//     // 3. COMMON HELPERS
//     // =====================================================

//     function log(...args) {
//         console.log("[UAC Gemini]", ...args);
//     }

//     function logError(...args) {
//         console.error("[UAC Gemini]", ...args);
//     }

//     function getDomains() {
//         return (Engine && Engine.DOMAINS) || {};
//     }

//     function getDomain(key) {
//         return getDomains()[key] || null;
//     }

//     function getLearningMode(value) {
//         return LEARNING_MODES.find(item => item.value === value) || null;
//     }

//     function isQuestionPractice() {
//         return config.learningMode === "question-practice";
//     }

//     function getPracticeCategories() {
//         const categories =
//             (Engine && Array.isArray(Engine.PRACTICE_SETTINGS?.conceptualCategories)
//                 ? Engine.PRACTICE_SETTINGS.conceptualCategories
//                 : null) ||
//             (QuestionPractice && Array.isArray(QuestionPractice.CONCEPTUAL_CATEGORIES)
//                 ? QuestionPractice.CONCEPTUAL_CATEGORIES
//                 : null) ||
//             FALLBACK_CATEGORIES;

//         return categories.filter(item => typeof item === "string" && item.trim());
//     }

//     function isVisible(element) {
//         if (!element || !element.isConnected) return false;

//         const style = window.getComputedStyle(element);

//         return (
//             style.display !== "none" &&
//             style.visibility !== "hidden" &&
//             element.getClientRects().length > 0
//         );
//     }

//     function clampInteger(value, min, max, fallback) {
//         const number = Number(value);

//         if (!Number.isFinite(number)) return fallback;

//         return Math.min(max, Math.max(min, Math.trunc(number)));
//     }

//     // =====================================================
//     // 4. STATUS MANAGEMENT
//     // =====================================================

//     function setStatus(message, type = "info") {
//         const status = document.getElementById("uac-status");
//         if (!status) return;

//         status.textContent = String(message || "");
//         status.className = "uac-status " + type;
//     }

//     // =====================================================
//     // 5. CONFIGURATION SANITIZATION
//     // =====================================================

//     function sanitizeConfig(source) {
//         const stored = source && typeof source === "object" ? source : {};

//         const next = {
//             ...DEFAULT_CONFIG,
//             ...stored
//         };

//         if (!SUBJECTS.includes(next.subject)) {
//             next.subject = DEFAULT_CONFIG.subject;
//         }

//         if (!LANGUAGES.includes(next.language)) {
//             next.language = DEFAULT_CONFIG.language;
//         }

//         if (!CLASSES.includes(next.classLevel)) {
//             next.classLevel = DEFAULT_CONFIG.classLevel;
//         }

//         const learningMode = getLearningMode(next.learningMode);

//         if (!learningMode) {
//             const legacyDomain = getDomain(next.domain);

//             if (legacyDomain && ["quick", "deep", "image", "revision"].includes(next.domain)) {
//                 next.learningMode = next.domain;
//             } else if (legacyDomain && legacyDomain.practice) {
//                 next.learningMode = "question-practice";
//                 next.practiceMode = "JEE Level Question";
//             } else {
//                 next.learningMode = "quick";
//                 next.submode = "Dictionary";
//             }
//         }

//         const activeMode = getLearningMode(next.learningMode);

//         if (activeMode) {
//             if (next.learningMode === "question-practice") {
//                 if (!activeMode.submodes.includes(next.practiceMode)) {
//                     next.practiceMode = "NCERT Text";
//                 }
//                 next.domain = PRACTICE_MODES[next.practiceMode]?.domain || "standard";
//                 next.submode = "";
//             } else {
//                 if (!activeMode.submodes.includes(next.submode)) {
//                     next.submode = activeMode.submodes[0] || "";
//                 }
//                 next.domain = next.learningMode;
//                 next.practiceMode = "";
//             }
//         }

//         if (!VALID_DIFFICULTIES.includes(next.difficulty)) {
//             next.difficulty = DEFAULT_CONFIG.difficulty;
//         }

//         next.quantity = clampInteger(
//             next.quantity,
//             VALID_QUANTITIES.min,
//             VALID_QUANTITIES.max,
//             DEFAULT_CONFIG.quantity
//         );

//         next.yearRange = clampInteger(
//             next.yearRange,
//             VALID_YEAR_RANGE.min,
//             VALID_YEAR_RANGE.max,
//             DEFAULT_CONFIG.yearRange
//         );

//         if (!getPracticeCategories().includes(next.category)) {
//             next.category = DEFAULT_CONFIG.category;
//         }

//         return next;
//     }

//     // =====================================================
//     // 6. CONFIGURATION PERSISTENCE
//     // =====================================================

//     function saveConfig() {
//         const snapshot = { ...config };

//         if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) {
//             return Promise.reject(new Error("Chrome Storage उपलब्ध नहीं है।"));
//         }

//         saveQueue = saveQueue
//             .catch(() => {})
//             .then(() => new Promise((resolve, reject) => {
//                 chrome.storage.local.set({ [STORAGE_KEY]: snapshot }, () => {
//                     const error = chrome.runtime && chrome.runtime.lastError;
//                     if (error) {
//                         reject(new Error(error.message));
//                         return;
//                     }
//                     resolve(true);
//                 });
//             }));

//         return saveQueue;
//     }

//     async function autoSave(message = "Configuration saved.") {
//         try {
//             await saveConfig();
//             setStatus(message, "success");
//             log("Configuration saved:", { ...config });
//         } catch (error) {
//             logError("Auto-save error:", error);
//             setStatus("Auto-save नहीं हो सका: " + error.message, "error");
//         }
//     }

//     function loadConfig() {
//         return new Promise((resolve, reject) => {
//             if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) {
//                 reject(new Error("Chrome Storage उपलब्ध नहीं है।"));
//                 return;
//             }

//             chrome.storage.local.get([STORAGE_KEY], result => {
//                 const error = chrome.runtime && chrome.runtime.lastError;
//                 if (error) {
//                     reject(new Error(error.message));
//                     return;
//                 }

//                 config = sanitizeConfig(result && result[STORAGE_KEY]);
//                 resolve(config);
//             });
//         });
//     }

//     // =====================================================
//     // 7. DOM COMPONENT HELPERS
//     // =====================================================

//     function createElement(tag, className, text) {
//         const element = document.createElement(tag);
//         if (className) element.className = className;
//         if (text !== undefined) element.textContent = text;
//         return element;
//     }

//     function makeRadioChoice(group, value, label, selected) {
//         const button = document.createElement("button");
//         button.type = "button";
//         button.className = "uac-choice";
//         button.dataset.group = group;
//         button.dataset.value = value;
//         button.setAttribute("role", "radio");
//         button.setAttribute("aria-checked", selected ? "true" : "false");

//         const radio = createElement("span", "uac-radio");
//         radio.setAttribute("aria-hidden", "true");

//         const text = createElement("span", "uac-choice-label", label);
//         button.append(radio, text);
//         return button;
//     }

//     function makeOptionButton(group, value, label, selected) {
//         const button = document.createElement("button");
//         button.type = "button";
//         button.className = "uac-choice uac-option";
//         button.dataset.group = group;
//         button.dataset.value = value;
//         button.setAttribute("aria-pressed", selected ? "true" : "false");
//         button.classList.toggle("is-selected", selected);
//         button.textContent = label;
//         return button;
//     }

//     function renderRadioGroup(container, group, options, selectedValue) {
//         if (!container) return;
//         container.replaceChildren();

//         options.forEach(option => {
//             container.appendChild(
//                 makeRadioChoice(
//                     group,
//                     option.value,
//                     option.label,
//                     selectedValue === option.value
//                 )
//             );
//         });
//     }

//     function renderOptionGroup(container, group, options, selectedValue) {
//         if (!container) return;
//         container.replaceChildren();

//         options.forEach(value => {
//             container.appendChild(
//                 makeOptionButton(
//                     group,
//                     value,
//                     value,
//                     selectedValue === value
//                 )
//             );
//         });
//     }

//     // =====================================================
//     // 8. SUBJECT & LANGUAGE
//     // =====================================================

//     function renderSubject() {
//         const container = document.getElementById("uac-subject-options");
//         renderRadioGroup(
//             container,
//             "subject",
//             SUBJECTS.map(value => ({ value, label: value })),
//             config.subject
//         );
//     }

//     function renderLanguage() {
//         const container = document.getElementById("uac-language-options");
//         renderRadioGroup(
//             container,
//             "language",
//             LANGUAGES.map(value => ({ value, label: value })),
//             config.language
//         );
//     }

//     // =====================================================
//     // 9. LEARNING MODE
//     // =====================================================

//     function renderLearningModes() {
//         const container = document.getElementById("uac-learning-options");
//         if (!container) return;

//         container.replaceChildren();

//         LEARNING_MODES.forEach(mode => {
//             container.appendChild(
//                 makeOptionButton(
//                     "learningMode",
//                     mode.value,
//                     mode.label,
//                     config.learningMode === mode.value
//                 )
//             );
//         });
//     }

//     // =====================================================
//     // 10. SUBMODE / QUESTION PRACTICE ENGINES
//     // =====================================================

//     function renderSubmodes() {
//         const container = document.getElementById("uac-submode-options");
//         const heading = document.getElementById("uac-submode-heading");
//         if (!container || !heading) return;

//         container.replaceChildren();

//         const mode = getLearningMode(config.learningMode);
//         if (!mode) {
//             heading.textContent = "Select Submode";
//             return;
//         }

//         const practice = isQuestionPractice();
//         heading.textContent = practice ? "Question Practice Engines" : "Select Submode";

//         const selectedValue = practice ? config.practiceMode : config.submode;

//         mode.submodes.forEach(value => {
//             container.appendChild(
//                 makeOptionButton(
//                     practice ? "practiceMode" : "submode",
//                     value,
//                     value,
//                     selectedValue === value
//                 )
//             );
//         });
//     }

//     // =====================================================
//     // 11. QUANTITY SLIDER
//     // =====================================================

//     function renderQuantity() {
//         const area = document.getElementById("uac-quantity-area");
//         const slider = document.getElementById("uac-quantity");
//         const value = document.getElementById("uac-quantity-value");
//         if (!area || !slider || !value) return;

//         area.classList.toggle("uac-hidden-section", !isQuestionPractice());
//         slider.value = String(config.quantity);
//         value.textContent = config.quantity + " Questions";
//         slider.setAttribute("aria-valuenow", String(config.quantity));
//     }

//     // =====================================================
//     // 12. LABELS / DIFFICULTY / YEAR RANGE
//     // =====================================================

//     function renderLabels() {
//         const area = document.getElementById("uac-labels-area");
//         const difficulty = document.getElementById("uac-difficulty-options");
//         const yearArea = document.getElementById("uac-year-area");
//         const yearInput = document.getElementById("uac-year-range");

//         if (!area || !difficulty || !yearArea || !yearInput) return;

//         const practice = isQuestionPractice();
//         area.classList.toggle("uac-labels-locked", !practice);
//         difficulty.replaceChildren();

//         if (practice) {
//             renderOptionGroup(
//                 difficulty,
//                 "difficulty",
//                 VALID_DIFFICULTIES,
//                 config.difficulty
//             );
//         } else {
//             difficulty.appendChild(
//                 createElement(
//                     "div",
//                     "uac-locked-note",
//                     "🔒 Question Practice चुनें।"
//                 )
//             );
//         }

//         const showYearRange = practice && config.practiceMode === "NCERT PYQs";
//         yearArea.classList.toggle("uac-hidden-section", !showYearRange);
//         yearInput.value = String(config.yearRange);

//         renderClassControl();
//     }

//     // =====================================================
//     // 13. CLASS SELECTION
//     // =====================================================

//     function renderClassControl() {
//         const area = document.getElementById("uac-class-control");
//         const button = document.getElementById("uac-class-toggle");
//         const label = document.getElementById("uac-class-current");
//         const menu = document.getElementById("uac-class-menu");

//         if (!area || !button || !label || !menu) return;

//         label.textContent = config.classLevel;
//         button.setAttribute(
//             "aria-expanded",
//             menu.classList.contains("uac-class-menu-open") ? "true" : "false"
//         );

//         menu.replaceChildren();

//         CLASSES.forEach(className => {
//             const option = document.createElement("button");
//             option.type = "button";
//             option.className = "uac-class-option";
//             option.dataset.classLevel = className;

//             const isSelected = config.classLevel === className;
//             option.classList.toggle("uac-selected", isSelected);
//             option.classList.toggle("is-selected", isSelected);
//             option.setAttribute("aria-pressed", isSelected ? "true" : "false");
//             option.textContent = className;

//             menu.appendChild(option);
//         });
//     }

//     function toggleClassMenu(force) {
//         const menu = document.getElementById("uac-class-menu");
//         const button = document.getElementById("uac-class-toggle");
//         if (!menu || !button) return;

//         const shouldOpen =
//             typeof force === "boolean"
//                 ? force
//                 : !menu.classList.contains("uac-class-menu-open");

//         menu.classList.toggle("uac-class-menu-open", shouldOpen);
//         button.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
//     }

//     function selectClass(className) {
//         if (!CLASSES.includes(className)) return;

//         config.classLevel = className;
//         toggleClassMenu(false);
//         renderClassControl();
//         autoSave(className + " पूरे Control Panel के लिए सक्रिय है।");
//     }

//     // =====================================================
//     // 14. RENDER ALL
//     // =====================================================

//     function renderAll() {
//         renderSubject();
//         renderLanguage();
//         renderLearningModes();
//         renderSubmodes();
//         renderQuantity();
//         renderLabels();
//     }

//     // =====================================================
//     // 15. PANEL HTML
//     // =====================================================

//     function createPanel() {
//         if (panelCreated || document.getElementById("uac-panel")) return;

//         const toggle = document.createElement("button");
//         toggle.id = "uac-toggle";
//         toggle.type = "button";
//         toggle.textContent = "AI";
//         toggle.setAttribute("aria-label", "Open UAC Control Panel");
//         toggle.setAttribute("aria-expanded", "false");
//         toggle.title = "Universal AI Control System";

//         const panel = document.createElement("div");
//         panel.id = "uac-panel";
//         panel.className = "uac-hidden";
//         panel.setAttribute("role", "dialog");
//         panel.setAttribute("aria-modal", "false");
//         panel.setAttribute("aria-label", "Universal AI Control Panel");

//         panel.innerHTML = `
//             <div class="uac-header">
//                 <div class="uac-heading">
//                     <span class="uac-title">Universal AI Control System</span>
//                     <span class="uac-subtitle">Gemini Control Panel</span>
//                 </div>
//                 <button id="uac-close" type="button" aria-label="Close UAC Panel">×</button>
//             </div>

//             <div class="uac-body">
//                 <div class="uac-layout">
//                     <section class="uac-column uac-subject-column">
//                         <div class="uac-section">
//                             <div class="uac-section-title">Subject</div>
//                             <div id="uac-subject-options" class="uac-radio-list" role="radiogroup" aria-label="Subject"></div>
//                         </div>
//                         <div class="uac-section">
//                             <div class="uac-section-title">Language</div>
//                             <div id="uac-language-options" class="uac-radio-list uac-language-options" role="radiogroup" aria-label="Language"></div>
//                         </div>
//                     </section>

//                     <section class="uac-column uac-learning-column">
//                         <div class="uac-section-title">Learning Mode</div>
//                         <div id="uac-learning-options" class="uac-option-list" role="group" aria-label="Learning Mode"></div>
//                         <div id="uac-quantity-area" class="uac-quantity-area uac-hidden-section">
//                             <div class="uac-quantity-control">
//                                 <div class="uac-quantity-value-row">
//                                     <span id="uac-quantity-value">10 Questions</span>
//                                 </div>
//                                 <input
//                                     id="uac-quantity"
//                                     type="range"
//                                     min="1"
//                                     max="20"
//                                     step="1"
//                                     value="10"
//                                     aria-label="Number of Questions"
//                                 >
//                                 <div class="uac-range-limits">
//                                     <span>1</span>
//                                     <span>20</span>
//                                 </div>
//                             </div>
//                         </div>
//                     </section>

//                     <section class="uac-column uac-submode-column">
//                         <div id="uac-submode-heading" class="uac-section-title">Select Submode</div>
//                         <div id="uac-submode-options" class="uac-option-list" role="group" aria-label="Submode"></div>
//                     </section>

//                     <section id="uac-labels-area" class="uac-column uac-labels-column">
//                         <div class="uac-section-title">Labels</div>
//                         <div id="uac-difficulty-options" class="uac-option-list uac-difficulty-list"></div>
//                         <div id="uac-year-area" class="uac-year-area uac-hidden-section">
//                             <label for="uac-year-range">Year Range</label>
//                             <input
//                                 id="uac-year-range"
//                                 type="number"
//                                 min="1"
//                                 max="50"
//                                 step="1"
//                                 value="10"
//                                 placeholder="Years"
//                             >
//                         </div>
//                         <div id="uac-class-control" class="uac-class-control">
//                             <div class="uac-class-row">
//                                 <span id="uac-class-current">Class 11</span>
//                                 <button
//                                     id="uac-class-toggle"
//                                     type="button"
//                                     class="uac-class-icon"
//                                     aria-label="Select Class"
//                                     aria-expanded="false"
//                                     title="Select Class"
//                                 >⚙</button>
//                             </div>
//                             <div id="uac-class-menu" class="uac-class-menu"></div>
//                         </div>
//                     </section>
//                 </div>

//                 <div class="uac-topic-note">
//                     अपना Topic Gemini Chat Box में लिखें।
//                 </div>

//                 <div id="uac-status" class="uac-status">
//                     Select your configuration.
//                 </div>

//                 <div class="uac-footer">
//                     UAC System · Changes save automatically
//                 </div>
//             </div>
//         `;

//         document.body.append(toggle, panel);
//         panelCreated = true;

//         // Position icon directly locked beside Gemini's composer
//         positionToggle(toggle);

//         // -------------------------------------------------
//         // Floating Icon Click
//         // -------------------------------------------------
//         toggle.addEventListener("click", event => {
//             event.preventDefault();
//             event.stopPropagation();

//             if (panel.classList.contains("uac-hidden")) {
//                 openPanel();
//             } else {
//                 closePanel();
//             }
//         });

//         panel.querySelector("#uac-close").addEventListener("click", event => {
//             event.stopPropagation();
//             closePanel();
//         });

//         // -------------------------------------------------
//         // Delegated Panel Selection
//         // -------------------------------------------------
//         panel.addEventListener("click", event => {
//             const choice = event.target.closest(
//                 ".uac-choice, .uac-option, .uac-class-option"
//             );
//             if (!choice || !panel.contains(choice)) return;

//             if (choice.classList.contains("uac-class-option")) {
//                 selectClass(choice.dataset.classLevel);
//                 return;
//             }

//             handleChoice(choice.dataset.group, choice.dataset.value);
//         });

//         // -------------------------------------------------
//         // Class Menu Toggle
//         // -------------------------------------------------
//         panel.querySelector("#uac-class-toggle").addEventListener("click", event => {
//             event.preventDefault();
//             event.stopPropagation();
//             toggleClassMenu();
//         });

//         // -------------------------------------------------
//         // Quantity Slider
//         // -------------------------------------------------
//         panel.querySelector("#uac-quantity").addEventListener("input", event => {
//             const value = clampInteger(
//                 event.target.value,
//                 VALID_QUANTITIES.min,
//                 VALID_QUANTITIES.max,
//                 config.quantity
//             );
//             config.quantity = value;
//             renderQuantity();
//             scheduleConfigSave("Question quantity automatically saved.");
//         });

//         // -------------------------------------------------
//         // Year Range (Bugfix: Fixed VALID_RANGE_YEAR to VALID_YEAR_RANGE.min)
//         // -------------------------------------------------
//         panel.querySelector("#uac-year-range").addEventListener("change", event => {
//             const value = Number(event.target.value);
//             if (
//                 !Number.isInteger(value) ||
//                 value < VALID_YEAR_RANGE.min ||
//                 value > VALID_YEAR_RANGE.max
//             ) {
//                 event.target.value = String(config.yearRange);
//                 setStatus(
//                     `Year Range ${VALID_YEAR_RANGE.min} से ${VALID_YEAR_RANGE.max} के बीच होना चाहिए।`,
//                     "error"
//                 );
//                 return;
//             }

//             config.yearRange = value;
//             autoSave("Year Range automatically saved.");
//         });

//         // -------------------------------------------------
//         // Outside Click
//         // -------------------------------------------------
//         document.addEventListener(
//             "click",
//             event => {
//                 if (panel.classList.contains("uac-hidden")) return;
//                 if (panel.contains(event.target) || toggle.contains(event.target)) return;
//                 closePanel();
//             },
//             true
//         );

//         renderAll();
//         log("UAC Control Panel created.");
//     }

//     // =====================================================
//     // 16. CONFIGURATION CHANGE HANDLER
//     // =====================================================

//     function handleChoice(group, value) {
//         if (typeof group !== "string" || typeof value !== "string") return;

//         if (group === "subject") {
//             if (!SUBJECTS.includes(value)) return;
//             config.subject = value;
//         } else if (group === "language") {
//             if (!LANGUAGES.includes(value)) return;
//             config.language = value;
//         } else if (group === "learningMode") {
//             const mode = getLearningMode(value);
//             if (!mode) return;

//             config.learningMode = value;
//             if (value === "question-practice") {
//                 config.domain = "standard";
//                 config.submode = "";
//                 config.practiceMode = "NCERT Text";
//             } else {
//                 config.domain = value;
//                 config.submode = mode.submodes[0] || "";
//                 config.practiceMode = "";
//             }
//         } else if (group === "submode") {
//             const mode = getLearningMode(config.learningMode);
//             if (!mode || isQuestionPractice() || !mode.submodes.includes(value)) return;
//             config.submode = value;
//         } else if (group === "practiceMode") {
//             const mode = getLearningMode(config.learningMode);
//             if (!mode || !isQuestionPractice() || !mode.submodes.includes(value) || !PRACTICE_MODES[value]) return;

//             config.practiceMode = value;
//             config.domain = PRACTICE_MODES[value].domain;
//             config.submode = "";
//         } else if (group === "difficulty") {
//             if (!VALID_DIFFICULTIES.includes(value)) return;
//             config.difficulty = value;
//         } else {
//             return;
//         }

//         renderAll();

//         const labels = {
//             subject: "Subject",
//             language: "Language",
//             learningMode: "Learning Mode",
//             submode: "Submode",
//             practiceMode: "Question Practice Engine",
//             difficulty: "Difficulty"
//         };

//         autoSave((labels[group] || "Configuration") + " automatically saved.");
//     }

//     // =====================================================
//     // 17. CONFIGURATION SAVE SCHEDULER
//     // =====================================================

//     function scheduleConfigSave(message) {
//         if (configSaveTimer) {
//             clearTimeout(configSaveTimer);
//         }

//         configSaveTimer = window.setTimeout(() => {
//             configSaveTimer = null;
//             autoSave(message);
//         }, 350);
//     }

//     // =====================================================
//     // 18. PANEL OPEN / CLOSE
//     // =====================================================

//     function openPanel() {
//         const panel = document.getElementById("uac-panel");
//         const toggle = document.getElementById("uac-toggle");
//         if (!panel || !toggle) return;

//         positionToggle();
//         panel.classList.remove("uac-hidden");
//         toggle.setAttribute("aria-expanded", "true");
//         positionPanel();

//         setStatus("Choose your configuration. Changes save automatically.", "info");
//     }

//     function closePanel() {
//         const panel = document.getElementById("uac-panel");
//         const toggle = document.getElementById("uac-toggle");
//         if (!panel || !toggle) return;

//         toggleClassMenu(false);
//         panel.classList.add("uac-hidden");
//         toggle.setAttribute("aria-expanded", "false");
//     }

//     // =====================================================
//     // 19. GEMINI COMPOSER DETECTION (ROBUST)
//     // =====================================================

//     function getComposer() {
//         const selectors = [
//             "rich-textarea [contenteditable='true']",
//             "div[contenteditable='true'][role='textbox']",
//             ".ql-editor[contenteditable='true']",
//             "textarea[aria-label*='prompt' i]",
//             "div[contenteditable='true']",
//             "textarea"
//         ];

//         for (const selector of selectors) {
//             const elements = document.querySelectorAll(selector);

//             for (const element of elements) {
//                 if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) continue;
//                 if (!isVisible(element)) continue;

//                 if (element.getAttribute("aria-disabled") === "true" || element.disabled) {
//                     continue;
//                 }

//                 return element;
//             }
//         }

//         return null;
//     }

//     function getComposerContainer(composer) {
//         if (!composer) return null;
//         return (
//             composer.closest("form") ||
//             composer.closest(".input-area") ||
//             composer.closest(".chat-input-container") ||
//             composer.closest("rich-textarea") ||
//             composer.parentElement
//         );
//     }

//     function getComposerText(composer) {
//         if (!composer) return "";

//         if ("value" in composer) {
//             return String(composer.value || "").trim();
//         }

//         return (composer.innerText || composer.textContent || "").trim();
//     }

//     // =====================================================
//     // 20. COMPOSER INPUT MANAGEMENT
//     // =====================================================

//     function writeComposer(composer, text) {
//         if (!composer || !composer.isConnected) return false;

//         composer.focus();

//         if (composer.tagName === "TEXTAREA" || composer.tagName === "INPUT") {
//             const prototype =
//                 composer.tagName === "TEXTAREA"
//                     ? HTMLTextAreaElement.prototype
//                     : HTMLInputElement.prototype;

//             const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;

//             if (setter) {
//                 setter.call(composer, text);
//             } else {
//                 composer.value = text;
//             }
//         } else {
//             let inserted = false;

//             try {
//                 const selection = window.getSelection();
//                 const range = document.createRange();

//                 range.selectNodeContents(composer);
//                 selection.removeAllRanges();
//                 selection.addRange(range);

//                 inserted = document.execCommand("insertText", false, text);
//             } catch (error) {
//                 log("Composer insertText fallback:", error);
//             }

//             if (!inserted) {
//                 composer.textContent = text;
//             }
//         }

//         composer.dispatchEvent(
//             new InputEvent("input", {
//                 bubbles: true,
//                 inputType: "insertText",
//                 data: text
//             })
//         );

//         composer.dispatchEvent(new Event("change", { bubbles: true }));
//         return true;
//     }

//     // =====================================================
//     // 21. GEMINI SEND BUTTON
//     // =====================================================

//     function getSendButton() {
//         const selectors = [
//             "button[aria-label*='Send' i]",
//             "button[data-tooltip*='Send' i]",
//             "button[aria-label*='send message' i]",
//             "button[mattooltip*='Send' i]",
//             "button.send-button"
//         ];

//         for (const selector of selectors) {
//             const buttons = document.querySelectorAll(selector);

//             for (const button of buttons) {
//                 if (button.closest("#uac-panel") || button.closest("#uac-quiz-root")) continue;
//                 if (!isVisible(button)) continue;

//                 if (button.disabled || button.getAttribute("aria-disabled") === "true") {
//                     continue;
//                 }

//                 return button;
//             }
//         }

//         return null;
//     }

//     // =====================================================
//     // 22. PROMPT CONFIGURATION
//     // =====================================================

//     function getPromptConfig() {
//         return {
//             ...config,
//             subject: config.subject,
//             language: config.language,
//             classLevel: config.classLevel,
//             learningMode: config.learningMode,
//             domain: config.domain,
//             submode: config.submode,
//             practiceMode: config.practiceMode,
//             difficulty: config.difficulty,
//             quantity: Number(config.quantity),
//             count: Number(config.quantity),
//             yearRange: Number(config.yearRange),
//             category: config.category
//         };
//     }

//     // =====================================================
//     // 23. PROMPT GENERATION
//     // =====================================================

//     function buildPrompt(userMessage) {
//         if (!Engine) {
//             throw new Error("Prompt Engine उपलब्ध नहीं है।");
//         }

//         if (typeof userMessage !== "string" || !userMessage.trim()) {
//             throw new Error("Topic या प्रश्न खाली है।");
//         }

//         if (userMessage.trim() === TEST_INPUT) {
//             if (typeof Engine.buildVerificationPrompt !== "function") {
//                 throw new Error("Verification function उपलब्ध नहीं है।");
//             }
//             return Engine.buildVerificationPrompt();
//         }

//         const promptConfig = getPromptConfig();

//         if (typeof Engine.validate === "function") {
//             Engine.validate(promptConfig);
//         }

//         if (isQuestionPractice()) {
//             if (!config.practiceMode) {
//                 throw new Error("पहले Question Practice Engine चुनिए।");
//             }

//             if (typeof Engine.buildQuizPrompt !== "function") {
//                 throw new Error("Practice Prompt function उपलब्ध नहीं है।");
//             }

//             return Engine.buildQuizPrompt(promptConfig, userMessage.trim());
//         }

//         if (!config.learningMode || !config.submode) {
//             throw new Error("पहले Learning Mode और Submode चुनिए।");
//         }

//         if (typeof Engine.buildPrompt !== "function") {
//             throw new Error("Prompt Builder उपलब्ध नहीं है।");
//         }

//         return Engine.buildPrompt(promptConfig, userMessage.trim());
//     }

//     // =====================================================
//     // 24. GEMINI RESPONSE CAPTURE
//     // =====================================================

//     function getModelResponseElements() {
//         const selectors = [
//             "message-content",
//             "model-response",
//             "[data-message-author-role='model']",
//             ".model-response",
//             ".response-container",
//             ".markdown"
//         ];

//         const found = new Set();

//         selectors.forEach(selector => {
//             try {
//                 document.querySelectorAll(selector).forEach(element => {
//                     if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) return;
//                     if (!isVisible(element)) return;

//                     const text = (element.innerText || element.textContent || "").trim();
//                     if (!text || text.length < 10) return;

//                     found.add(element);
//                 });
//             } catch (error) {
//                 log("Response selector error:", selector, error);
//             }
//         });

//         return Array.from(found).sort((a, b) => {
//             const position = a.compareDocumentPosition(b);
//             if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
//             if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
//             return 0;
//         });
//     }

//     function getLatestModelResponse() {
//         const elements = getModelResponseElements();
//         if (!elements.length) return null;
//         return elements[elements.length - 1];
//     }

//     function getResponseText(element) {
//         if (!element) return "";
//         return String(element.innerText || element.textContent || "").trim();
//     }

//     function isGeminiGenerating() {
//         const selectors = [
//             "button[aria-label*='Stop' i]",
//             "button[data-tooltip*='Stop' i]",
//             "button[data-testid*='stop' i]",
//             "[aria-label*='Stop generating' i]"
//         ];

//         for (const selector of selectors) {
//             const elements = document.querySelectorAll(selector);
//             for (const element of elements) {
//                 if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) continue;
//                 if (isVisible(element)) return true;
//             }
//         }

//         return false;
//     }

//     function clearResponseTimers() {
//         if (responseCaptureTimer) {
//             clearTimeout(responseCaptureTimer);
//             responseCaptureTimer = null;
//         }

//         if (responseTimeoutTimer) {
//             clearTimeout(responseTimeoutTimer);
//             responseTimeoutTimer = null;
//         }
//     }

//     function clearPendingPractice(reason = "") {
//         clearResponseTimers();
//         if (pendingPractice && reason) {
//             log("Pending Practice cleared:", reason);
//         }
//         pendingPractice = null;
//         responseCheckAttempts = 0;
//     }

//     function createPracticeRequest(topic) {
//         const latestResponse = getLatestModelResponse();

//         return {
//             id: "uac-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
//             topic,
//             config: getPromptConfig(),
//             baselineText: getResponseText(latestResponse),
//             startedAt: Date.now()
//         };
//     }

//     function scheduleResponseCapture() {
//         if (!pendingPractice) return;

//         if (responseCaptureTimer) {
//             clearTimeout(responseCaptureTimer);
//         }

//         responseCaptureTimer = window.setTimeout(() => {
//             responseCaptureTimer = null;
//             inspectPracticeResponse();
//         }, RESPONSE_STABLE_DELAY);
//     }

//     function inspectPracticeResponse() {
//         if (!pendingPractice) return;

//         const elapsed = Date.now() - pendingPractice.startedAt;
//         if (elapsed > RESPONSE_MAX_WAIT) {
//             setStatus("Gemini Response समय पर प्राप्त नहीं हुआ।", "error");
//             clearPendingPractice("response timeout");
//             return;
//         }

//         if (isGeminiGenerating()) {
//             responseCheckAttempts++;
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_RECHECK_DELAY);
//             return;
//         }

//         const responseElement = getLatestModelResponse();
//         if (!responseElement) {
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_RECHECK_DELAY);
//             return;
//         }

//         const responseText = getResponseText(responseElement);

//         if (!responseText || responseText.length < 10 || responseText === pendingPractice.baselineText) {
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_RECHECK_DELAY);
//             return;
//         }

//         if (responseText.length > RESPONSE_MAX_LENGTH) {
//             setStatus("Gemini का उत्तर निर्धारित सीमा से बड़ा है।", "error");
//             clearPendingPractice("response too large");
//             return;
//         }

//         // Response stability check
//         if (responseText !== pendingPractice.lastObservedText) {
//             pendingPractice.lastObservedText = responseText;
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_STABLE_DELAY);
//             return;
//         }

//         if (responseText === lastCapturedResponseText) {
//             clearPendingPractice("duplicate response");
//             return;
//         }

//         capturePracticeResponse(responseText, responseElement, pendingPractice);
//     }

//     function capturePracticeResponse(responseText, responseElement, request) {
//         if (!request || !pendingPractice) return;
//         if (request.id !== pendingPractice.id) return;
//         if (lastCapturedRequestId === request.id) return;

//         lastCapturedRequestId = request.id;
//         lastCapturedResponseText = responseText;

//         const captureData = {
//             requestId: request.id,
//             topic: request.topic,
//             config: { ...request.config },
//             capturedAt: new Date().toISOString(),
//             responseText,
//             responseElementTag: responseElement.tagName
//         };

//         window.__UAC_GEMINI_LAST_CAPTURE__ = captureData;
//         log("PRACTICE RESPONSE CAPTURED", captureData);

//         setStatus("Gemini Response Capture हो गया। JSON जाँचा जा रहा है...", "info");
//         validateCapturedPracticeResponse(responseText, request);
//         clearPendingPractice("response captured");
//     }

//     // =====================================================
//     // 25. VALIDATOR & QUIZ RENDERER INTEGRATION
//     // =====================================================

//     function validateCapturedPracticeResponse(responseText, request) {
//         if (!Validator || typeof Validator.validateQuizResponse !== "function") {
//             window.__UAC_GEMINI_LAST_VALIDATION__ = {
//                 passed: false,
//                 status: "VALIDATOR_UNAVAILABLE",
//                 errors: ["validator.js में validateQuizResponse() उपलब्ध नहीं है।"]
//             };
//             setStatus("Response Capture सफल, लेकिन Validator उपलब्ध नहीं है।", "error");
//             return;
//         }

//         try {
//             const result = Validator.validateQuizResponse(responseText, {
//                 ...request.config,
//                 count: Number(request.config.quantity),
//                 quantity: Number(request.config.quantity)
//             });

//             window.__UAC_GEMINI_LAST_VALIDATION__ = result;
//             log("Practice Validation Result:", result);

//             if (!result || result.passed !== true) {
//                 const errors =
//                     result && Array.isArray(result.errors)
//                         ? result.errors
//                         : ["Unknown validation error."];

//                 logError("Practice JSON Validation Failed:", errors);
//                 setStatus("Response Capture सफल, लेकिन JSON Validation असफल।", "error");
//                 return;
//             }

//             window.__UAC_GEMINI_LAST_QUIZ__ = {
//                 requestId: request.id,
//                 topic: request.topic,
//                 config: { ...request.config },
//                 questions: result.data,
//                 questionCount: result.data.length,
//                 validatedAt: new Date().toISOString()
//             };

//             log("PRACTICE JSON VALIDATION SUCCESS", result.data);

//             setStatus(
//                 `Response Capture और JSON Validation सफल। ${result.data.length} प्रश्न प्राप्त हुए।`,
//                 "success"
//             );

//             // =============================================
//             // SEAMLESS QUIZ RENDERER LAUNCH (HARMONIC FLOW)
//             // =============================================
//             if (globalThis.UACQuizRenderer && typeof globalThis.UACQuizRenderer.render === "function") {
//                 log("Launching Interactive Quiz via UACQuizRenderer...");
//                 globalThis.UACQuizRenderer.render({
//                     questions: result.data,
//                     config: request.config,
//                     validation: result
//                 });
//             }

//         } catch (error) {
//             logError("Practice Validation Exception:", error);

//             window.__UAC_GEMINI_LAST_VALIDATION__ = {
//                 passed: false,
//                 status: "VALIDATION_EXCEPTION",
//                 errors: [error.message || String(error)]
//             };

//             setStatus("JSON Validation के दौरान त्रुटि हुई।", "error");
//         }
//     }

//     // =====================================================
//     // 26. SEND PROCESSING
//     // =====================================================

//     function processSend() {
//         if (isProcessingSend) return;
//         isProcessingSend = true;

//         let delayedSendScheduled = false;

//         try {
//             const composer = getComposer();
//             if (!composer) {
//                 setStatus("Gemini Composer नहीं मिला।", "error");
//                 return;
//             }

//             const userMessage = getComposerText(composer);
//             if (!userMessage) {
//                 setStatus("पहले अपना प्रश्न या Topic लिखिए।", "error");
//                 return;
//             }

//             const sendButton = getSendButton();
//             if (!sendButton) {
//                 setStatus("Gemini का Send Button नहीं मिला।", "error");
//                 return;
//             }

//             setStatus("Prompt तैयार किया जा रहा है...", "info");
//             const generatedPrompt = buildPrompt(userMessage);

//             if (typeof generatedPrompt !== "string" || !generatedPrompt.trim()) {
//                 throw new Error("Generated Prompt खाली है।");
//             }

//             if (!composer.isConnected) {
//                 throw new Error("Gemini Composer बदल गया है।");
//             }

//             const practiceRequest = isQuestionPractice()
//                 ? createPracticeRequest(userMessage.trim())
//                 : null;

//             const written = writeComposer(composer, generatedPrompt);
//             if (!written) {
//                 throw new Error("Prompt Composer में नहीं डाला जा सका।");
//             }

//             setStatus("Prompt तैयार है। Gemini को भेजा जा रहा है...", "success");
//             delayedSendScheduled = true;

//             window.setTimeout(() => {
//                 try {
//                     const currentSendButton = getSendButton();
//                     if (!currentSendButton) {
//                         setStatus("Gemini का Send Button उपलब्ध नहीं है।", "error");
//                         return;
//                     }

//                     clearPendingPractice("new request started");

//                     if (practiceRequest) {
//                         pendingPractice = practiceRequest;
//                         responseCheckAttempts = 0;

//                         responseTimeoutTimer = window.setTimeout(() => {
//                             if (pendingPractice && pendingPractice.id === practiceRequest.id) {
//                                 setStatus("Gemini Response Timeout।", "error");
//                                 clearPendingPractice("maximum wait time reached");
//                             }
//                         }, RESPONSE_MAX_WAIT);
//                     }

//                     bypassNextSend = true;
//                     currentSendButton.click();

//                     window.setTimeout(() => {
//                         bypassNextSend = false;
//                     }, 1500);

//                     if (practiceRequest) {
//                         setStatus("Practice Prompt भेज दिया गया। Gemini के उत्तर की प्रतीक्षा है...", "info");
//                         window.setTimeout(scheduleResponseCapture, 900);
//                     }
//                 } catch (error) {
//                     bypassNextSend = false;
//                     clearPendingPractice("send failed");
//                     logError("Programmatic send error:", error);
//                     setStatus("Gemini को Prompt भेजने में समस्या हुई।", "error");
//                 } finally {
//                     isProcessingSend = false;
//                 }
//             }, 180);

//         } catch (error) {
//             logError("Send error:", error);
//             setStatus(error.message || "Prompt बनाने में त्रुटि।", "error");
//         } finally {
//             if (!delayedSendScheduled) {
//                 isProcessingSend = false;
//             }
//         }
//     }

//     // =====================================================
//     // 27. SEND BUTTON INTERCEPTION
//     // =====================================================

//     document.addEventListener(
//         "click",
//         event => {
//             const target = event.target;
//             const button = target && target.closest ? target.closest("button") : null;

//             if (!button) return;
//             if (button.closest("#uac-panel") || button.closest("#uac-quiz-root")) return;
//             if (button !== getSendButton()) return;

//             if (bypassNextSend) {
//                 bypassNextSend = false;
//                 return;
//             }

//             event.preventDefault();
//             event.stopImmediatePropagation();
//             processSend();
//         },
//         true
//     );

//     // =====================================================
//     // 28. ENTER KEY INTERCEPTION
//     // =====================================================

//     document.addEventListener(
//         "keydown",
//         event => {
//             if (event.key !== "Enter") return;
//             if (event.shiftKey) return;
//             if (event.isComposing) return;
//             if (event.repeat) return;

//             const composer = getComposer();
//             if (!composer) return;

//             if (event.target !== composer && !composer.contains(event.target)) {
//                 return;
//             }

//             event.preventDefault();
//             event.stopImmediatePropagation();
//             processSend();
//         },
//         true
//     );

//     // =====================================================
//     // 29. FLOATING ICON POSITIONING (STABILIZED & ANCHORED)
//     // FIX: Always stays anchored right beside Gemini's Chat Bar
//     // Never jumps to the center or top: 50%
//     // =====================================================

//     function positionToggle(toggleElement) {
//         const toggle = toggleElement || document.getElementById("uac-toggle");
//         if (!toggle) return;

//         const composer = getComposer();
//         const iconSize = 30;
//         const gap = 12;

//         let left, top;

//         if (composer) {
//             const container = getComposerContainer(composer);
//             const targetElement = container || composer;
//             const rect = targetElement.getBoundingClientRect();

//             // Right side of chat input container
//             left = rect.right + gap;

//             // Screen boundary check
//             if (left + iconSize > window.innerWidth - 10) {
//                 left = window.innerWidth - iconSize - 12;
//             }

//             // Vertically center-aligned with the composer input box
//             top = rect.top + (rect.height - iconSize) / 2;

//             // Clamping
//             top = Math.max(10, Math.min(top, window.innerHeight - iconSize - 10));
//             left = Math.max(10, Math.min(left, window.innerWidth - iconSize - 10));

//             // Cache valid anchor
//             lastValidAnchor = { left, top };

//         } else if (lastValidAnchor) {
//             // Retain last known position if composer is momentarily re-rendering
//             left = lastValidAnchor.left;
//             top = lastValidAnchor.top;

//         } else {
//             // Clean bottom-right anchor fallback (NEVER middle/center)
//             left = window.innerWidth - iconSize - 24;
//             top = window.innerHeight - iconSize - 32;
//         }

//         toggle.style.position = "fixed";
//         toggle.style.left = Math.round(left) + "px";
//         toggle.style.top = Math.round(top) + "px";
//         toggle.style.right = "auto";
//         toggle.style.bottom = "auto";
//         toggle.style.transform = "none";
//     }

//     // =====================================================
//     // 30. PANEL POSITIONING
//     // =====================================================

//     function positionPanel() {
//         const panel = document.getElementById("uac-panel");
//         const toggle = document.getElementById("uac-toggle");
//         if (!panel || !toggle) return;

//         const viewportWidth = window.innerWidth;
//         const viewportHeight = window.innerHeight;
//         const iconRect = toggle.getBoundingClientRect();

//         let panelWidth;
//         if (viewportWidth <= 420) {
//             panelWidth = viewportWidth - 16;
//         } else if (viewportWidth <= 760) {
//             panelWidth = Math.min(620, viewportWidth - 20);
//         } else {
//             panelWidth = Math.min(900, viewportWidth - 24);
//         }

//         const maxHeight = Math.min(
//             viewportWidth <= 420 ? viewportHeight * 0.78 : viewportHeight * 0.82,
//             650
//         );

//         panel.style.width = Math.max(0, panelWidth) + "px";
//         panel.style.maxWidth = panelWidth + "px";
//         panel.style.maxHeight = maxHeight + "px";

//         const panelRect = panel.getBoundingClientRect();
//         const actualWidth = panelRect.width || panelWidth;
//         const actualHeight = panelRect.height || maxHeight;

//         let left = iconRect.right + 10;
//         if (left + actualWidth > viewportWidth - 8) {
//             left = iconRect.left - actualWidth - 10;
//         }
//         if (left < 8) {
//             left = viewportWidth - actualWidth - 8;
//         }
//         left = Math.max(8, Math.min(left, viewportWidth - actualWidth - 8));

//         let top = iconRect.bottom - actualHeight;
//         top = Math.max(8, Math.min(top, viewportHeight - actualHeight - 8));

//         panel.style.position = "fixed";
//         panel.style.left = Math.round(left) + "px";
//         panel.style.top = Math.round(top) + "px";
//         panel.style.right = "auto";
//         panel.style.bottom = "auto";
//     }

//     // =====================================================
//     // 31. POSITION UPDATE SCHEDULER
//     // =====================================================

//     function schedulePositionUpdate() {
//         if (positionFrame) {
//             cancelAnimationFrame(positionFrame);
//         }

//         positionFrame = requestAnimationFrame(() => {
//             positionFrame = 0;
//             positionToggle();

//             const panel = document.getElementById("uac-panel");
//             if (panel && !panel.classList.contains("uac-hidden")) {
//                 positionPanel();
//             }
//         });
//     }

//     // =====================================================
//     // 32. BACKGROUND CONNECTION
//     // =====================================================

//     function connectBackground() {
//         if (
//             typeof chrome === "undefined" ||
//             !chrome.runtime ||
//             typeof chrome.runtime.sendMessage !== "function"
//         ) {
//             log("Background connection उपलब्ध नहीं है।");
//             return;
//         }

//         try {
//             chrome.runtime.sendMessage({ action: "UAC_PING" }, response => {
//                 const error = chrome.runtime.lastError;
//                 if (error) {
//                     log("Background connection error:", error.message);
//                     return;
//                 }
//                 log("Background connection:", response);
//             });
//         } catch (error) {
//             logError("Background connection failed:", error);
//         }
//     }

//     // =====================================================
//     // 33. DEPENDENCY CHECK
//     // =====================================================

//     function checkDependencies() {
//         if (!Engine) {
//             logError("ERROR: prompt_engine.js नहीं मिला।");
//             return false;
//         }

//         if (!Engine.DOMAINS) {
//             logError("ERROR: Prompt Engine में DOMAINS उपलब्ध नहीं हैं।");
//             return false;
//         }

//         if (!Validator) {
//             logError("WARNING: validator.js नहीं मिला।");
//         } else if (typeof Validator.validateQuizResponse !== "function") {
//             logError("WARNING: Validator में validateQuizResponse() नहीं मिला।");
//         }

//         if (!QuizRenderer) {
//             log("INFO: quiz_renderer.js लोड हो रहा है...");
//         }

//         if (!QuestionPractice) {
//             log("INFO: question_cues_practice.js लोड हो रहा है...");
//         }

//         ["quick", "deep", "image", "revision", "conceptual", "standard"].forEach(key => {
//             if (!getDomain(key)) {
//                 log("WARNING: Prompt Engine Domain उपलब्ध नहीं:", key);
//             }
//         });

//         return true;
//     }

//     // =====================================================
//     // 34. INITIALIZATION
//     // =====================================================

//     async function initialize() {
//         if (!document.body) {
//             document.addEventListener("DOMContentLoaded", initialize, { once: true });
//             return;
//         }

//         log("Gemini Content Script Loaded - UAC UI v3.0");

//         if (!checkDependencies()) return;

//         try {
//             await loadConfig();
//         } catch (error) {
//             logError("Configuration load error:", error);
//             config = { ...DEFAULT_CONFIG };
//         }

//         createPanel();
//         renderAll();
//         positionToggle();
//         connectBackground();

//         window.addEventListener("resize", schedulePositionUpdate, { passive: true });
//         window.addEventListener("scroll", schedulePositionUpdate, { passive: true, capture: true });

//         mutationObserver = new MutationObserver(() => {
//             schedulePositionUpdate();
//             if (pendingPractice) {
//                 scheduleResponseCapture();
//             }
//         });

//         mutationObserver.observe(document.body, {
//             childList: true,
//             subtree: true,
//             characterData: true,
//             attributes: true,
//             attributeFilter: ["class", "aria-label", "disabled", "aria-disabled"]
//         });

//         log("UAC UI v3.0 initialized.");
//         log("Configuration Persistence initialized.");
//         log("Practice Response Capture & Quiz Renderer integration active.");
//     }

//     // =====================================================
//     // 35. START
//     // =====================================================

//     initialize();

// })();













// (() => {
//     "use strict";

//     // =====================================================
//     // UNIVERSAL AI CONTROL SYSTEM
//     // PLATFORM: GOOGLE GEMINI
//     // FILE: content.js
//     // VERSION: 3.0 (SYNCHRONIZED & STABILIZED)
//     // UI: SYNCHRONIZED 4-COLUMN CONTROL PANEL
//     // =====================================================

//     if (window.__UAC_GEMINI_INITIALIZED__) return;
//     window.__UAC_GEMINI_INITIALIZED__ = true;

//     // =====================================================
//     // 1. DEPENDENCIES & CONSTANTS
//     // =====================================================

//     const Engine = globalThis.UACPromptEngine;
//     const Validator = globalThis.UACValidator;
//     const QuizRenderer = globalThis.UACQuizRenderer;
//     const QuestionPractice = globalThis.UACQuestionPractice;

//     const TEST_INPUT = "UAC-VERIFY-7319";
//     const STORAGE_KEY = "uacGeminiConfig";

//     const SUBJECTS = Object.freeze([
//         "Physics",
//         "Chemistry",
//         "Mathematics"
//     ]);

//     const LANGUAGES = Object.freeze([
//         "Hindi",
//         "English",
//         "Hinglish"
//     ]);

//     const CLASSES = Object.freeze([
//         "Class 11",
//         "Class 12"
//     ]);

//     const DEFAULT_CONFIG = Object.freeze({
//         subject: "Physics",
//         language: "Hinglish",
//         domain: "",
//         learningMode: "",
//         submode: "",
//         practiceMode: "",
//         classLevel: "Class 11",
//         difficulty: "Easy",
//         quantity: 10,
//         yearRange: 10,
//         category: "Core Concept & Reasoning"
//     });

//     const VALID_DIFFICULTIES = Object.freeze([
//         "Easy",
//         "Intermediate",
//         "Difficult"
//     ]);

//     const VALID_QUANTITIES = Object.freeze({
//         min: 1,
//         max: 20
//     });

//     const VALID_YEAR_RANGE = Object.freeze({
//         min: 1,
//         max: 20
//     });

//     const FALLBACK_CATEGORIES = Object.freeze([
//         "Information-Based",
//         "Core Concept & Reasoning",
//         "NCERT & Board Pattern"
//     ]);

//     const LEARNING_MODES = Object.freeze([
//         {
//             value: "quick",
//             label: "Quick Doubt Solver Engine",
//             submodes: [
//                 "Dictionary",
//                 "Yes and No",
//                 "Confusion",
//                 "what tell us",
//                 "What?",
//                 "How?",
//                 "Why?",
//                 "When use?",
//                 "whare use?"
//             ]
//         },
//         {
//             value: "deep",
//             label: "Deep Learning",
//             submodes: [
//                 "Information",
//                 "First Principles",
//                 "Condition or Range",
//                 "Failure Point & Limitation",
//                 "Mechanism / Working",
//                 "Method",
//                 "Example"
//             ]
//         },
//         {
//             value: "image",
//             label: "Image Problem Solver",
//             submodes: [
//                 "First Principles",
//                 "Approachment",
//                 "First Think",
//                 "Image create",
//                 "What Ask",
//                 "Solver",
//                 "Application"
//             ]
//         },
//         {
//             value: "revision",
//             label: "Revision Engine",
//             submodes: [
//                 "Quick Revision",
//                 "Short Notes",
//                 "Important Formulas",
//                 "Key Concepts",
//                 "Full Revision"
//             ]
//         },
//         {

//             // value: 'creator',
//             // label: 'Image Creator',
//             // submodes: [
//             //     'Image',
//             //     'Diagram'
//             // ]
//         },
//         {    value: "question-practice",
//             label: "Question Practice",
//             submodes: [
//                 "NCERT Text",
//                 "NCERT PYQs",
//                 "NCERT Conceptual Practice",
//                 "JEE Conceptual Practice",
//                 "JEE Level Question"
//             ]
//         }
//     ]);

//     const PRACTICE_MODES = Object.freeze({
//         "NCERT Text": {
//             domain: "standard",
//             key: "ncert-text"
//         },
//         "NCERT PYQs": {
//             domain: "standard",
//             key: "ncert-pyq"
//         },
//         "NCERT Conceptual Practice": {
//             domain: "conceptual",
//             key: "ncert-conceptual"
//         },
//         "JEE Conceptual Practice": {
//             domain: "conceptual",
//             key: "jee-conceptual"
//         },
//         "JEE Level Question": {
//             domain: "standard",
//             key: "jee-standard"
//         }
//     });

//     const RESPONSE_STABLE_DELAY = 1400;
//     const RESPONSE_RECHECK_DELAY = 700;
//     const RESPONSE_MAX_WAIT = 120000;
//     const RESPONSE_MAX_LENGTH = 100000;

//     // =====================================================
//     // 2. RUNTIME STATE
//     // =====================================================

//     let config = { ...DEFAULT_CONFIG };

//     let panelCreated = false;
//     let bypassNextSend = false;
//     let isProcessingSend = false;

//     let positionFrame = 0;
//     let mutationObserver = null;

//     let saveQueue = Promise.resolve();
//     let configSaveTimer = null;

//     let pendingPractice = null;
//     let responseCaptureTimer = null;
//     let responseTimeoutTimer = null;
//     let responseCheckAttempts = 0;

//     let lastCapturedResponseText = "";
//     let lastCapturedRequestId = null;

//     // Persistent Anchor for Toggle Icon (Prevents jumping to screen center)
//     let lastValidAnchor = null;

//     // =====================================================
//     // 3. COMMON HELPERS
//     // =====================================================

//     function log(...args) {
//         console.log("[UAC Gemini]", ...args);
//     }

//     function logError(...args) {
//         console.error("[UAC Gemini]", ...args);
//     }

//     function getDomains() {
//         return (Engine && Engine.DOMAINS) || {};
//     }

//     function getDomain(key) {
//         return getDomains()[key] || null;
//     }

//     function getLearningMode(value) {
//         return LEARNING_MODES.find(item => item.value === value) || null;
//     }

//     function isQuestionPractice() {
//         return config.learningMode === "question-practice";
//     }

//     function getPracticeCategories() {
//         const categories =
//             (Engine && Array.isArray(Engine.PRACTICE_SETTINGS?.conceptualCategories)
//                 ? Engine.PRACTICE_SETTINGS.conceptualCategories
//                 : null) ||
//             (QuestionPractice && Array.isArray(QuestionPractice.CONCEPTUAL_CATEGORIES)
//                 ? QuestionPractice.CONCEPTUAL_CATEGORIES
//                 : null) ||
//             FALLBACK_CATEGORIES;

//         return categories.filter(item => typeof item === "string" && item.trim());
//     }

//     function isVisible(element) {
//         if (!element || !element.isConnected) return false;

//         const style = window.getComputedStyle(element);

//         return (
//             style.display !== "none" &&
//             style.visibility !== "hidden" &&
//             element.getClientRects().length > 0
//         );
//     }

//     function clampInteger(value, min, max, fallback) {
//         const number = Number(value);

//         if (!Number.isFinite(number)) return fallback;

//         return Math.min(max, Math.max(min, Math.trunc(number)));
//     }

//     // =====================================================
//     // 4. STATUS MANAGEMENT
//     // =====================================================

//     function setStatus(message, type = "info") {
//         const status = document.getElementById("uac-status");
//         if (!status) return;

//         status.textContent = String(message || "");
//         status.className = "uac-status " + type;
//     }

//     // =====================================================
//     // 5. CONFIGURATION SANITIZATION
//     // =====================================================

//     function sanitizeConfig(source) {
//         const stored = source && typeof source === "object" ? source : {};

//         const next = {
//             ...DEFAULT_CONFIG,
//             ...stored
//         };

//         if (!SUBJECTS.includes(next.subject)) {
//             next.subject = DEFAULT_CONFIG.subject;
//         }

//         if (!LANGUAGES.includes(next.language)) {
//             next.language = DEFAULT_CONFIG.language;
//         }

//         if (!CLASSES.includes(next.classLevel)) {
//             next.classLevel = DEFAULT_CONFIG.classLevel;
//         }

//         const learningMode = getLearningMode(next.learningMode);

//         if (!learningMode) {
//             const legacyDomain = getDomain(next.domain);

//             if (legacyDomain && ["quick", "deep", "image", "revision","creator"].includes(next.domain)) {
//                 next.learningMode = next.domain;
//             } else if (legacyDomain && legacyDomain.practice) {
//                 next.learningMode = "question-practice";
//                 next.practiceMode = "JEE Level Question";
//             } else {
//                 next.learningMode = "quick";
//                 next.submode = "Dictionary";
//             }
//         }

//         const activeMode = getLearningMode(next.learningMode);

//         if (activeMode) {
//             if (next.learningMode === "question-practice") {
//                 if (!activeMode.submodes.includes(next.practiceMode)) {
//                     next.practiceMode = "NCERT Text";
//                 }
//                 next.domain = PRACTICE_MODES[next.practiceMode]?.domain || "standard";
//                 next.submode = "";
//             } else {
//                 if (!activeMode.submodes.includes(next.submode)) {
//                     next.submode = activeMode.submodes[0] || "";
//                 }
//                 next.domain = next.learningMode;
//                 next.practiceMode = "";
//             }
//         }

//         if (!VALID_DIFFICULTIES.includes(next.difficulty)) {
//             next.difficulty = DEFAULT_CONFIG.difficulty;
//         }

//         next.quantity = clampInteger(
//             next.quantity,
//             VALID_QUANTITIES.min,
//             VALID_QUANTITIES.max,
//             DEFAULT_CONFIG.quantity
//         );

//         next.yearRange = clampInteger(
//             next.yearRange,
//             VALID_YEAR_RANGE.min,
//             VALID_YEAR_RANGE.max,
//             DEFAULT_CONFIG.yearRange
//         );

//         if (!getPracticeCategories().includes(next.category)) {
//             next.category = DEFAULT_CONFIG.category;
//         }

//         return next;
//     }

//     // =====================================================
//     // 6. CONFIGURATION PERSISTENCE
//     // =====================================================

//     function saveConfig() {
//         const snapshot = { ...config };

//         if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) {
//             return Promise.reject(new Error("Chrome Storage उपलब्ध नहीं है।"));
//         }

//         saveQueue = saveQueue
//             .catch(() => { })
//             .then(() => new Promise((resolve, reject) => {
//                 chrome.storage.local.set({ [STORAGE_KEY]: snapshot }, () => {
//                     const error = chrome.runtime && chrome.runtime.lastError;
//                     if (error) {
//                         reject(new Error(error.message));
//                         return;
//                     }
//                     resolve(true);
//                 });
//             }));

//         return saveQueue;
//     }

//     async function autoSave(message = "Configuration saved.") {
//         try {
//             await saveConfig();
//             setStatus(message, "success");
//             log("Configuration saved:", { ...config });
//         } catch (error) {
//             logError("Auto-save error:", error);
//             setStatus("Auto-save नहीं हो सका: " + error.message, "error");
//         }
//     }

//     function loadConfig() {
//         return new Promise((resolve, reject) => {
//             if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) {
//                 reject(new Error("Chrome Storage उपलब्ध नहीं है।"));
//                 return;
//             }

//             chrome.storage.local.get([STORAGE_KEY], result => {
//                 const error = chrome.runtime && chrome.runtime.lastError;
//                 if (error) {
//                     reject(new Error(error.message));
//                     return;
//                 }

//                 config = sanitizeConfig(result && result[STORAGE_KEY]);
//                 resolve(config);
//             });
//         });
//     }

//     // =====================================================
//     // 7. DOM COMPONENT HELPERS
//     // =====================================================

//     function createElement(tag, className, text) {
//         const element = document.createElement(tag);
//         if (className) element.className = className;
//         if (text !== undefined) element.textContent = text;
//         return element;
//     }

//     function makeRadioChoice(group, value, label, selected) {
//         const button = document.createElement("button");
//         button.type = "button";
//         button.className = "uac-choice";
//         button.dataset.group = group;
//         button.dataset.value = value;
//         button.setAttribute("role", "radio");
//         button.setAttribute("aria-checked", selected ? "true" : "false");

//         const radio = createElement("span", "uac-radio");
//         radio.setAttribute("aria-hidden", "true");

//         const text = createElement("span", "uac-choice-label", label);
//         button.append(radio, text);
//         return button;
//     }

//     function makeOptionButton(group, value, label, selected) {
//         const button = document.createElement("button");
//         button.type = "button";
//         button.className = "uac-choice uac-option";
//         button.dataset.group = group;
//         button.dataset.value = value;
//         button.setAttribute("aria-pressed", selected ? "true" : "false");
//         button.classList.toggle("is-selected", selected);
//         button.textContent = label;
//         return button;
//     }

//     function renderRadioGroup(container, group, options, selectedValue) {
//         if (!container) return;
//         container.replaceChildren();

//         options.forEach(option => {
//             container.appendChild(
//                 makeRadioChoice(
//                     group,
//                     option.value,
//                     option.label,
//                     selectedValue === option.value
//                 )
//             );
//         });
//     }

//     function renderOptionGroup(container, group, options, selectedValue) {
//         if (!container) return;
//         container.replaceChildren();

//         options.forEach(value => {
//             container.appendChild(
//                 makeOptionButton(
//                     group,
//                     value,
//                     value,
//                     selectedValue === value
//                 )
//             );
//         });
//     }

//     // =====================================================
//     // 8. SUBJECT & LANGUAGE
//     // =====================================================

//     function renderSubject() {
//         const container = document.getElementById("uac-subject-options");
//         renderRadioGroup(
//             container,
//             "subject",
//             SUBJECTS.map(value => ({ value, label: value })),
//             config.subject
//         );
//     }

//     function renderLanguage() {
//         const container = document.getElementById("uac-language-options");
//         renderRadioGroup(
//             container,
//             "language",
//             LANGUAGES.map(value => ({ value, label: value })),
//             config.language
//         );
//     }

//     // =====================================================
//     // 9. LEARNING MODE
//     // =====================================================

//     function renderLearningModes() {
//         const container = document.getElementById("uac-learning-options");
//         if (!container) return;

//         container.replaceChildren();

//         LEARNING_MODES.forEach(mode => {
//             container.appendChild(
//                 makeOptionButton(
//                     "learningMode",
//                     mode.value,
//                     mode.label,
//                     config.learningMode === mode.value
//                 )
//             );
//         });
//     }

//     // =====================================================
//     // 10. SUBMODE / QUESTION PRACTICE ENGINES
//     // =====================================================

//     function renderSubmodes() {
//         const container = document.getElementById("uac-submode-options");
//         const heading = document.getElementById("uac-submode-heading");
//         if (!container || !heading) return;

//         container.replaceChildren();

//         const mode = getLearningMode(config.learningMode);
//         if (!mode) {
//             heading.textContent = "Select Submode";
//             return;
//         }

//         const practice = isQuestionPractice();
//         heading.textContent = practice ? "Question Practice Engines" : "Select Submode";

//         const selectedValue = practice ? config.practiceMode : config.submode;

//         mode.submodes.forEach(value => {
//             container.appendChild(
//                 makeOptionButton(
//                     practice ? "practiceMode" : "submode",
//                     value,
//                     value,
//                     selectedValue === value
//                 )
//             );
//         });
//     }

//     // =====================================================
//     // 11. QUANTITY SLIDER
//     // =====================================================

//     function renderQuantity() {
//         const area = document.getElementById("uac-quantity-area");
//         const slider = document.getElementById("uac-quantity");
//         const value = document.getElementById("uac-quantity-value");
//         if (!area || !slider || !value) return;

//         area.classList.toggle("uac-hidden-section", !isQuestionPractice());
//         slider.value = String(config.quantity);
//         value.textContent = config.quantity + " Questions";
//         slider.setAttribute("aria-valuenow", String(config.quantity));
//     }

//     // =====================================================
//     // 12. LABELS / DIFFICULTY / YEAR RANGE
//     // =====================================================

//     function renderLabels() {
//         const area = document.getElementById("uac-labels-area");
//         const difficulty = document.getElementById("uac-difficulty-options");
//         const yearArea = document.getElementById("uac-year-area");
//         const yearInput = document.getElementById("uac-year-range");

//         if (!area || !difficulty || !yearArea || !yearInput) return;

//         const practice = isQuestionPractice();
//         area.classList.toggle("uac-labels-locked", !practice);
//         difficulty.replaceChildren();

//         if (practice) {
//             renderOptionGroup(
//                 difficulty,
//                 "difficulty",
//                 VALID_DIFFICULTIES,
//                 config.difficulty
//             );
//         } else {
//             difficulty.appendChild(
//                 createElement(
//                     "div",
//                     "uac-locked-note",
//                     "🔒 Question Practice चुनें।"
//                 )
//             );
//         }

//         const showYearRange = practice && config.practiceMode === "NCERT PYQs";
//         yearArea.classList.toggle("uac-hidden-section", !showYearRange);
//         yearInput.value = String(config.yearRange);

//         renderClassControl();
//     }

//     // =====================================================
//     // 13. CLASS SELECTION
//     // =====================================================

//     function renderClassControl() {
//         const area = document.getElementById("uac-class-control");
//         const button = document.getElementById("uac-class-toggle");
//         const label = document.getElementById("uac-class-current");
//         const menu = document.getElementById("uac-class-menu");

//         if (!area || !button || !label || !menu) return;

//         label.textContent = config.classLevel;
//         button.setAttribute(
//             "aria-expanded",
//             menu.classList.contains("uac-class-menu-open") ? "true" : "false"
//         );

//         menu.replaceChildren();

//         CLASSES.forEach(className => {
//             const option = document.createElement("button");
//             option.type = "button";
//             option.className = "uac-class-option";
//             option.dataset.classLevel = className;

//             const isSelected = config.classLevel === className;
//             option.classList.toggle("uac-selected", isSelected);
//             option.classList.toggle("is-selected", isSelected);
//             option.setAttribute("aria-pressed", isSelected ? "true" : "false");
//             option.textContent = className;

//             menu.appendChild(option);
//         });
//     }

//     function toggleClassMenu(force) {
//         const menu = document.getElementById("uac-class-menu");
//         const button = document.getElementById("uac-class-toggle");
//         if (!menu || !button) return;

//         const shouldOpen =
//             typeof force === "boolean"
//                 ? force
//                 : !menu.classList.contains("uac-class-menu-open");

//         menu.classList.toggle("uac-class-menu-open", shouldOpen);
//         button.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
//     }

//     function selectClass(className) {
//         if (!CLASSES.includes(className)) return;

//         config.classLevel = className;
//         toggleClassMenu(false);
//         renderClassControl();
//         autoSave(className + " पूरे Control Panel के लिए सक्रिय है।");
//     }

//     // =====================================================
//     // 14. RENDER ALL
//     // =====================================================

//     function renderAll() {
//         renderSubject();
//         renderLanguage();
//         renderLearningModes();
//         renderSubmodes();
//         renderQuantity();
//         renderLabels();
//     }

//     // =====================================================
//     // 15. PANEL HTML
//     // =====================================================

//     function createPanel() {
//         if (panelCreated || document.getElementById("uac-panel")) return;

//         const toggle = document.createElement("button");
//         toggle.id = "uac-toggle";
//         toggle.type = "button";
//         toggle.textContent = "AI";
//         toggle.setAttribute("aria-label", "Open UAC Control Panel");
//         toggle.setAttribute("aria-expanded", "false");
//         toggle.title = "Universal AI Control System";

//         const panel = document.createElement("div");
//         panel.id = "uac-panel";
//         panel.className = "uac-hidden";
//         panel.setAttribute("role", "dialog");
//         panel.setAttribute("aria-modal", "false");
//         panel.setAttribute("aria-label", "Universal AI Control Panel");

//         panel.innerHTML = `
//             <div class="uac-header">
//                 <div class="uac-heading">
//                     <span class="uac-title">Universal AI Control System</span>
//                     <span class="uac-subtitle">Gemini Control Panel</span>
//                 </div>
//                 <button id="uac-close" type="button" aria-label="Close UAC Panel">×</button>
//             </div>

//             <div class="uac-body">
//                 <div class="uac-layout">
//                     <section class="uac-column uac-subject-column">
//                         <div class="uac-section">
//                             <div class="uac-section-title">Subject</div>
//                             <div id="uac-subject-options" class="uac-radio-list" role="radiogroup" aria-label="Subject"></div>
//                         </div>
//                         <div class="uac-section">
//                             <div class="uac-section-title">Language</div>
//                             <div id="uac-language-options" class="uac-radio-list uac-language-options" role="radiogroup" aria-label="Language"></div>
//                         </div>
//                     </section>

//                     <section class="uac-column uac-learning-column">
//                         <div class="uac-section-title">Learning Mode</div>
//                         <div id="uac-learning-options" class="uac-option-list" role="group" aria-label="Learning Mode"></div>
//                         <div id="uac-quantity-area" class="uac-quantity-area uac-hidden-section">
//                             <div class="uac-quantity-control">
//                                 <div class="uac-quantity-value-row">
//                                     <span id="uac-quantity-value">10 Questions</span>
//                                 </div>
//                                 <input
//                                     id="uac-quantity"
//                                     type="range"
//                                     min="1"
//                                     max="20"
//                                     step="1"
//                                     value="10"
//                                     aria-label="Number of Questions"
//                                 >
//                                 <div class="uac-range-limits">
//                                     <span>1</span>
//                                     <span>20</span>
//                                 </div>
//                             </div>
//                         </div>
//                     </section>

//                     <section class="uac-column uac-submode-column">
//                         <div id="uac-submode-heading" class="uac-section-title">Select Submode</div>
//                         <div id="uac-submode-options" class="uac-option-list" role="group" aria-label="Submode"></div>
//                     </section>

//                     <section id="uac-labels-area" class="uac-column uac-labels-column">
//                         <div class="uac-section-title">Labels</div>
//                         <div id="uac-difficulty-options" class="uac-option-list uac-difficulty-list"></div>
//                         <div id="uac-year-area" class="uac-year-area uac-hidden-section">
//                             <label for="uac-year-range">Year Range</label>
//                             <input
//                                 id="uac-year-range"
//                                 type="number"
//                                 min="1"
//                                 max="50"
//                                 step="1"
//                                 value="10"
//                                 placeholder="Years"
//                             >
//                         </div>
//                         <div id="uac-class-control" class="uac-class-control">
//                             <div class="uac-class-row">
//                                 <span id="uac-class-current">Class 11</span>
//                                 <button
//                                     id="uac-class-toggle"
//                                     type="button"
//                                     class="uac-class-icon"
//                                     aria-label="Select Class"
//                                     aria-expanded="false"
//                                     title="Select Class"
//                                 >⚙</button>
//                             </div>
//                             <div id="uac-class-menu" class="uac-class-menu"></div>
//                         </div>
//                     </section>
//                 </div>

//                 <div class="uac-topic-note">
//                     अपना Topic Gemini Chat Box में लिखें।
//                 </div>

//                 <div id="uac-status" class="uac-status">
//                     Select your configuration.
//                 </div>

//                 <div class="uac-footer">
//                     UAC System · Changes save automatically
//                 </div>
//             </div>
//         `;

//         document.body.append(toggle, panel);
//         panelCreated = true;

//         // Position icon directly locked beside Gemini's composer
//         positionToggle(toggle);

//         // -------------------------------------------------
//         // Floating Icon Click
//         // -------------------------------------------------
//         toggle.addEventListener("click", event => {
//             event.preventDefault();
//             event.stopPropagation();

//             if (panel.classList.contains("uac-hidden")) {
//                 openPanel();
//             } else {
//                 closePanel();
//             }
//         });

//         panel.querySelector("#uac-close").addEventListener("click", event => {
//             event.stopPropagation();
//             closePanel();
//         });

//         // -------------------------------------------------
//         // Delegated Panel Selection
//         // -------------------------------------------------
//         panel.addEventListener("click", event => {
//             const choice = event.target.closest(
//                 ".uac-choice, .uac-option, .uac-class-option"
//             );
//             if (!choice || !panel.contains(choice)) return;

//             if (choice.classList.contains("uac-class-option")) {
//                 selectClass(choice.dataset.classLevel);
//                 return;
//             }

//             handleChoice(choice.dataset.group, choice.dataset.value);
//         });

//         // -------------------------------------------------
//         // Class Menu Toggle
//         // -------------------------------------------------
//         panel.querySelector("#uac-class-toggle").addEventListener("click", event => {
//             event.preventDefault();
//             event.stopPropagation();
//             toggleClassMenu();
//         });

//         // -------------------------------------------------
//         // Quantity Slider
//         // -------------------------------------------------
//         panel.querySelector("#uac-quantity").addEventListener("input", event => {
//             const value = clampInteger(
//                 event.target.value,
//                 VALID_QUANTITIES.min,
//                 VALID_QUANTITIES.max,
//                 config.quantity
//             );
//             config.quantity = value;
//             renderQuantity();
//             scheduleConfigSave("Question quantity automatically saved.");
//         });

//         // -------------------------------------------------
//         // Year Range (Bugfix: Fixed VALID_RANGE_YEAR to VALID_YEAR_RANGE.min)
//         // -------------------------------------------------
//         panel.querySelector("#uac-year-range").addEventListener("change", event => {
//             const value = Number(event.target.value);
//             if (
//                 !Number.isInteger(value) ||
//                 value < VALID_YEAR_RANGE.min ||
//                 value > VALID_YEAR_RANGE.max
//             ) {
//                 event.target.value = String(config.yearRange);
//                 setStatus(
//                     `Year Range ${VALID_YEAR_RANGE.min} से ${VALID_YEAR_RANGE.max} के बीच होना चाहिए।`,
//                     "error"
//                 );
//                 return;
//             }

//             config.yearRange = value;
//             autoSave("Year Range automatically saved.");
//         });

//         // -------------------------------------------------
//         // Outside Click
//         // -------------------------------------------------
//         document.addEventListener(
//             "click",
//             event => {
//                 if (panel.classList.contains("uac-hidden")) return;
//                 if (panel.contains(event.target) || toggle.contains(event.target)) return;
//                 closePanel();
//             },
//             true
//         );

//         renderAll();
//         log("UAC Control Panel created.");
//     }

//     // =====================================================
//     // 16. CONFIGURATION CHANGE HANDLER
//     // =====================================================

//     function handleChoice(group, value) {
//         if (typeof group !== "string" || typeof value !== "string") return;

//         if (group === "subject") {
//             if (!SUBJECTS.includes(value)) return;
//             config.subject = value;
//         } else if (group === "language") {
//             if (!LANGUAGES.includes(value)) return;
//             config.language = value;
//         } else if (group === "learningMode") {
//             const mode = getLearningMode(value);
//             if (!mode) return;

//             config.learningMode = value;
//             if (value === "question-practice") {
//                 config.domain = "standard";
//                 config.submode = "";
//                 config.practiceMode = "NCERT Text";
//             } else {
//                 config.domain = value;
//                 config.submode = mode.submodes[0] || "";
//                 config.practiceMode = "";
//             }
//         } else if (group === "submode") {
//             const mode = getLearningMode(config.learningMode);
//             if (!mode || isQuestionPractice() || !mode.submodes.includes(value)) return;
//             config.submode = value;
//         } else if (group === "practiceMode") {
//             const mode = getLearningMode(config.learningMode);
//             if (!mode || !isQuestionPractice() || !mode.submodes.includes(value) || !PRACTICE_MODES[value]) return;

//             config.practiceMode = value;
//             config.domain = PRACTICE_MODES[value].domain;
//             config.submode = "";
//         } else if (group === "difficulty") {
//             if (!VALID_DIFFICULTIES.includes(value)) return;
//             config.difficulty = value;
//         } else {
//             return;
//         }

//         renderAll();

//         const labels = {
//             subject: "Subject",
//             language: "Language",
//             learningMode: "Learning Mode",
//             submode: "Submode",
//             practiceMode: "Question Practice Engine",
//             difficulty: "Difficulty"
//         };

//         autoSave((labels[group] || "Configuration") + " automatically saved.");
//     }

//     // =====================================================
//     // 17. CONFIGURATION SAVE SCHEDULER
//     // =====================================================

//     function scheduleConfigSave(message) {
//         if (configSaveTimer) {
//             clearTimeout(configSaveTimer);
//         }

//         configSaveTimer = window.setTimeout(() => {
//             configSaveTimer = null;
//             autoSave(message);
//         }, 350);
//     }

//     // =====================================================
//     // 18. PANEL OPEN / CLOSE
//     // =====================================================

//     function openPanel() {
//         const panel = document.getElementById("uac-panel");
//         const toggle = document.getElementById("uac-toggle");
//         if (!panel || !toggle) return;

//         positionToggle();
//         panel.classList.remove("uac-hidden");
//         toggle.setAttribute("aria-expanded", "true");
//         positionPanel();

//         setStatus("Choose your configuration. Changes save automatically.", "info");
//     }

//     function closePanel() {
//         const panel = document.getElementById("uac-panel");
//         const toggle = document.getElementById("uac-toggle");
//         if (!panel || !toggle) return;

//         toggleClassMenu(false);
//         panel.classList.add("uac-hidden");
//         toggle.setAttribute("aria-expanded", "false");
//     }

//     // =====================================================
//     // 19. GEMINI COMPOSER DETECTION (ROBUST)
//     // =====================================================

//     function getComposer() {
//         const selectors = [
//             "rich-textarea [contenteditable='true']",
//             "div[contenteditable='true'][role='textbox']",
//             ".ql-editor[contenteditable='true']",
//             "textarea[aria-label*='prompt' i]",
//             "div[contenteditable='true']",
//             "textarea"
//         ];

//         for (const selector of selectors) {
//             const elements = document.querySelectorAll(selector);

//             for (const element of elements) {
//                 if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) continue;
//                 if (!isVisible(element)) continue;

//                 if (element.getAttribute("aria-disabled") === "true" || element.disabled) {
//                     continue;
//                 }

//                 return element;
//             }
//         }

//         return null;
//     }

//     function getComposerContainer(composer) {
//         if (!composer) return null;
//         return (
//             composer.closest("form") ||
//             composer.closest(".input-area") ||
//             composer.closest(".chat-input-container") ||
//             composer.closest("rich-textarea") ||
//             composer.parentElement
//         );
//     }

//     function getComposerText(composer) {
//         if (!composer) return "";

//         if ("value" in composer) {
//             return String(composer.value || "").trim();
//         }

//         return (composer.innerText || composer.textContent || "").trim();
//     }

//     // =====================================================
//     // 20. COMPOSER INPUT MANAGEMENT
//     // =====================================================

//     function writeComposer(composer, text) {
//         if (!composer || !composer.isConnected) return false;

//         composer.focus();

//         if (composer.tagName === "TEXTAREA" || composer.tagName === "INPUT") {
//             const prototype =
//                 composer.tagName === "TEXTAREA"
//                     ? HTMLTextAreaElement.prototype
//                     : HTMLInputElement.prototype;

//             const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;

//             if (setter) {
//                 setter.call(composer, text);
//             } else {
//                 composer.value = text;
//             }
//         } else {
//             let inserted = false;

//             try {
//                 const selection = window.getSelection();
//                 const range = document.createRange();

//                 range.selectNodeContents(composer);
//                 selection.removeAllRanges();
//                 selection.addRange(range);

//                 inserted = document.execCommand("insertText", false, text);
//             } catch (error) {
//                 log("Composer insertText fallback:", error);
//             }

//             if (!inserted) {
//                 composer.textContent = text;
//             }
//         }

//         composer.dispatchEvent(
//             new InputEvent("input", {
//                 bubbles: true,
//                 inputType: "insertText",
//                 data: text
//             })
//         );

//         composer.dispatchEvent(new Event("change", { bubbles: true }));
//         return true;
//     }

//     // =====================================================
//     // 21. GEMINI SEND BUTTON
//     // =====================================================

//     function getSendButton() {
//         const selectors = [
//             "button[aria-label*='Send' i]",
//             "button[data-tooltip*='Send' i]",
//             "button[aria-label*='send message' i]",
//             "button[mattooltip*='Send' i]",
//             "button.send-button"
//         ];

//         for (const selector of selectors) {
//             const buttons = document.querySelectorAll(selector);

//             for (const button of buttons) {
//                 if (button.closest("#uac-panel") || button.closest("#uac-quiz-root")) continue;
//                 if (!isVisible(button)) continue;

//                 if (button.disabled || button.getAttribute("aria-disabled") === "true") {
//                     continue;
//                 }

//                 return button;
//             }
//         }

//         return null;
//     }

//     // =====================================================
//     // 22. PROMPT CONFIGURATION
//     // =====================================================

//     function getPromptConfig() {
//         return {
//             ...config,
//             subject: config.subject,
//             language: config.language,
//             classLevel: config.classLevel,
//             learningMode: config.learningMode,
//             domain: config.domain,
//             submode: config.submode,
//             practiceMode: config.practiceMode,
//             difficulty: config.difficulty,
//             quantity: Number(config.quantity),
//             count: Number(config.quantity),
//             yearRange: Number(config.yearRange),
//             category: config.category
//         };
//     }

//     // =====================================================
//     // 23. PROMPT GENERATION
//     // =====================================================

//     function buildPrompt(userMessage) {
//         if (!Engine) {
//             throw new Error("Prompt Engine उपलब्ध नहीं है।");
//         }

//         if (typeof userMessage !== "string" || !userMessage.trim()) {
//             throw new Error("Topic या प्रश्न खाली है।");
//         }

//         if (userMessage.trim() === TEST_INPUT) {
//             if (typeof Engine.buildVerificationPrompt !== "function") {
//                 throw new Error("Verification function उपलब्ध नहीं है।");
//             }
//             return Engine.buildVerificationPrompt();
//         }

//         const promptConfig = getPromptConfig();

//         if (typeof Engine.validate === "function") {
//             Engine.validate(promptConfig);
//         }

//         if (isQuestionPractice()) {
//             if (!config.practiceMode) {
//                 throw new Error("पहले Question Practice Engine चुनिए।");
//             }

//             if (typeof Engine.buildQuizPrompt !== "function") {
//                 throw new Error("Practice Prompt function उपलब्ध नहीं है।");
//             }

//             return Engine.buildQuizPrompt(promptConfig, userMessage.trim());
//         }

//         if (!config.learningMode || !config.submode) {
//             throw new Error("पहले Learning Mode और Submode चुनिए।");
//         }

//         if (typeof Engine.buildPrompt !== "function") {
//             throw new Error("Prompt Builder उपलब्ध नहीं है।");
//         }

//         return Engine.buildPrompt(promptConfig, userMessage.trim());
//     }

//     // =====================================================
//     // 24. GEMINI RESPONSE CAPTURE
//     // =====================================================

//     function getModelResponseElements() {
//         const selectors = [
//             "message-content",
//             "model-response",
//             "[data-message-author-role='model']",
//             ".model-response",
//             ".response-container",
//             ".markdown"
//         ];

//         const found = new Set();

//         selectors.forEach(selector => {
//             try {
//                 document.querySelectorAll(selector).forEach(element => {
//                     if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) return;
//                     if (!isVisible(element)) return;

//                     const text = (element.innerText || element.textContent || "").trim();
//                     if (!text || text.length < 10) return;

//                     found.add(element);
//                 });
//             } catch (error) {
//                 log("Response selector error:", selector, error);
//             }
//         });

//         return Array.from(found).sort((a, b) => {
//             const position = a.compareDocumentPosition(b);
//             if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
//             if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
//             return 0;
//         });
//     }

//     function getLatestModelResponse() {
//         const elements = getModelResponseElements();
//         if (!elements.length) return null;
//         return elements[elements.length - 1];
//     }

//     function getResponseText(element) {
//         if (!element) return "";
//         return String(element.innerText || element.textContent || "").trim();
//     }

//     function isGeminiGenerating() {
//         const selectors = [
//             "button[aria-label*='Stop' i]",
//             "button[data-tooltip*='Stop' i]",
//             "button[data-testid*='stop' i]",
//             "[aria-label*='Stop generating' i]"
//         ];

//         for (const selector of selectors) {
//             const elements = document.querySelectorAll(selector);
//             for (const element of elements) {
//                 if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) continue;
//                 if (isVisible(element)) return true;
//             }
//         }

//         return false;
//     }

//     function clearResponseTimers() {
//         if (responseCaptureTimer) {
//             clearTimeout(responseCaptureTimer);
//             responseCaptureTimer = null;
//         }

//         if (responseTimeoutTimer) {
//             clearTimeout(responseTimeoutTimer);
//             responseTimeoutTimer = null;
//         }
//     }

//     function clearPendingPractice(reason = "") {
//         clearResponseTimers();
//         if (pendingPractice && reason) {
//             log("Pending Practice cleared:", reason);
//         }
//         pendingPractice = null;
//         responseCheckAttempts = 0;
//     }

//     function createPracticeRequest(topic) {
//         const latestResponse = getLatestModelResponse();

//         return {
//             id: "uac-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
//             topic,
//             config: getPromptConfig(),
//             baselineText: getResponseText(latestResponse),
//             startedAt: Date.now()
//         };
//     }

//     function scheduleResponseCapture() {
//         if (!pendingPractice) return;

//         if (responseCaptureTimer) {
//             clearTimeout(responseCaptureTimer);
//         }

//         responseCaptureTimer = window.setTimeout(() => {
//             responseCaptureTimer = null;
//             inspectPracticeResponse();
//         }, RESPONSE_STABLE_DELAY);
//     }

//     function inspectPracticeResponse() {
//         if (!pendingPractice) return;

//         const elapsed = Date.now() - pendingPractice.startedAt;
//         if (elapsed > RESPONSE_MAX_WAIT) {
//             setStatus("Gemini Response समय पर प्राप्त नहीं हुआ।", "error");
//             clearPendingPractice("response timeout");
//             return;
//         }

//         if (isGeminiGenerating()) {
//             responseCheckAttempts++;
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_RECHECK_DELAY);
//             return;
//         }

//         const responseElement = getLatestModelResponse();
//         if (!responseElement) {
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_RECHECK_DELAY);
//             return;
//         }

//         const responseText = getResponseText(responseElement);

//         if (!responseText || responseText.length < 10 || responseText === pendingPractice.baselineText) {
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_RECHECK_DELAY);
//             return;
//         }

//         if (responseText.length > RESPONSE_MAX_LENGTH) {
//             setStatus("Gemini का उत्तर निर्धारित सीमा से बड़ा है।", "error");
//             clearPendingPractice("response too large");
//             return;
//         }

//         // Response stability check
//         if (responseText !== pendingPractice.lastObservedText) {
//             pendingPractice.lastObservedText = responseText;
//             responseCaptureTimer = window.setTimeout(() => {
//                 responseCaptureTimer = null;
//                 inspectPracticeResponse();
//             }, RESPONSE_STABLE_DELAY);
//             return;
//         }

//         if (responseText === lastCapturedResponseText) {
//             clearPendingPractice("duplicate response");
//             return;
//         }

//         capturePracticeResponse(responseText, responseElement, pendingPractice);
//     }

//     function capturePracticeResponse(responseText, responseElement, request) {
//         if (!request || !pendingPractice) return;
//         if (request.id !== pendingPractice.id) return;
//         if (lastCapturedRequestId === request.id) return;

//         lastCapturedRequestId = request.id;
//         lastCapturedResponseText = responseText;

//         const captureData = {
//             requestId: request.id,
//             topic: request.topic,
//             config: { ...request.config },
//             capturedAt: new Date().toISOString(),
//             responseText,
//             responseElementTag: responseElement.tagName
//         };

//         window.__UAC_GEMINI_LAST_CAPTURE__ = captureData;
//         log("PRACTICE RESPONSE CAPTURED", captureData);

//         setStatus("Gemini Response Capture हो गया। JSON जाँचा जा रहा है...", "info");
//         validateCapturedPracticeResponse(responseText, request);
//         clearPendingPractice("response captured");
//     }

//     // =====================================================
//     // 25. VALIDATOR & QUIZ RENDERER INTEGRATION
//     // =====================================================

//     function validateCapturedPracticeResponse(responseText, request) {
//         if (!Validator || typeof Validator.validateQuizResponse !== "function") {
//             window.__UAC_GEMINI_LAST_VALIDATION__ = {
//                 passed: false,
//                 status: "VALIDATOR_UNAVAILABLE",
//                 errors: ["validator.js में validateQuizResponse() उपलब्ध नहीं है।"]
//             };
//             setStatus("Response Capture सफल, लेकिन Validator उपलब्ध नहीं है।", "error");
//             return;
//         }

//         try {
//             const result = Validator.validateQuizResponse(responseText, {
//                 ...request.config,
//                 count: Number(request.config.quantity),
//                 quantity: Number(request.config.quantity)
//             });

//             window.__UAC_GEMINI_LAST_VALIDATION__ = result;
//             log("Practice Validation Result:", result);

//             if (!result || result.passed !== true) {
//                 const errors =
//                     result && Array.isArray(result.errors)
//                         ? result.errors
//                         : ["Unknown validation error."];

//                 logError("Practice JSON Validation Failed:", errors);
//                 setStatus("Response Capture सफल, लेकिन JSON Validation असफल।", "error");
//                 return;
//             }

//             window.__UAC_GEMINI_LAST_QUIZ__ = {
//                 requestId: request.id,
//                 topic: request.topic,
//                 config: { ...request.config },
//                 questions: result.data,
//                 questionCount: result.data.length,
//                 validatedAt: new Date().toISOString()
//             };

//             log("PRACTICE JSON VALIDATION SUCCESS", result.data);

//             setStatus(
//                 `Response Capture और JSON Validation सफल। ${result.data.length} प्रश्न प्राप्त हुए।`,
//                 "success"
//             );

//             // =============================================
//             // SEAMLESS QUIZ RENDERER LAUNCH (HARMONIC FLOW)
//             // =============================================
//             if (globalThis.UACQuizRenderer && typeof globalThis.UACQuizRenderer.render === "function") {
//                 log("Launching Interactive Quiz via UACQuizRenderer...");
//                 globalThis.UACQuizRenderer.render({
//                     questions: result.data,
//                     config: request.config,
//                     validation: result
//                 });
//             }

//         } catch (error) {
//             logError("Practice Validation Exception:", error);

//             window.__UAC_GEMINI_LAST_VALIDATION__ = {
//                 passed: false,
//                 status: "VALIDATION_EXCEPTION",
//                 errors: [error.message || String(error)]
//             };

//             setStatus("JSON Validation के दौरान त्रुटि हुई।", "error");
//         }
//     }

//     // =====================================================
//     // 26. SEND PROCESSING
//     // =====================================================

//     function processSend() {
//         if (isProcessingSend) return;
//         isProcessingSend = true;

//         let delayedSendScheduled = false;

//         try {
//             const composer = getComposer();
//             if (!composer) {
//                 setStatus("Gemini Composer नहीं मिला।", "error");
//                 return;
//             }

//             const userMessage = getComposerText(composer);
//             if (!userMessage) {
//                 setStatus("पहले अपना प्रश्न या Topic लिखिए।", "error");
//                 return;
//             }

//             const sendButton = getSendButton();
//             if (!sendButton) {
//                 setStatus("Gemini का Send Button नहीं मिला।", "error");
//                 return;
//             }

//             setStatus("Prompt तैयार किया जा रहा है...", "info");
//             const generatedPrompt = buildPrompt(userMessage);

//             if (typeof generatedPrompt !== "string" || !generatedPrompt.trim()) {
//                 throw new Error("Generated Prompt खाली है।");
//             }

//             if (!composer.isConnected) {
//                 throw new Error("Gemini Composer बदल गया है।");
//             }

//             const practiceRequest = isQuestionPractice()
//                 ? createPracticeRequest(userMessage.trim())
//                 : null;

//             const written = writeComposer(composer, generatedPrompt);
//             if (!written) {
//                 throw new Error("Prompt Composer में नहीं डाला जा सका।");
//             }

//             setStatus("Prompt तैयार है। Gemini को भेजा जा रहा है...", "success");
//             delayedSendScheduled = true;

//             window.setTimeout(() => {
//                 try {
//                     const currentSendButton = getSendButton();
//                     if (!currentSendButton) {
//                         setStatus("Gemini का Send Button उपलब्ध नहीं है।", "error");
//                         return;
//                     }

//                     clearPendingPractice("new request started");

//                     if (practiceRequest) {
//                         pendingPractice = practiceRequest;
//                         responseCheckAttempts = 0;

//                         responseTimeoutTimer = window.setTimeout(() => {
//                             if (pendingPractice && pendingPractice.id === practiceRequest.id) {
//                                 setStatus("Gemini Response Timeout।", "error");
//                                 clearPendingPractice("maximum wait time reached");
//                             }
//                         }, RESPONSE_MAX_WAIT);
//                     }

//                     bypassNextSend = true;
//                     currentSendButton.click();

//                     window.setTimeout(() => {
//                         bypassNextSend = false;
//                     }, 1500);

//                     if (practiceRequest) {
//                         setStatus("Practice Prompt भेज दिया गया। Gemini के उत्तर की प्रतीक्षा है...", "info");
//                         window.setTimeout(scheduleResponseCapture, 900);
//                     }
//                 } catch (error) {
//                     bypassNextSend = false;
//                     clearPendingPractice("send failed");
//                     logError("Programmatic send error:", error);
//                     setStatus("Gemini को Prompt भेजने में समस्या हुई।", "error");
//                 } finally {
//                     isProcessingSend = false;
//                 }
//             }, 180);

//         } catch (error) {
//             logError("Send error:", error);
//             setStatus(error.message || "Prompt बनाने में त्रुटि।", "error");
//         } finally {
//             if (!delayedSendScheduled) {
//                 isProcessingSend = false;
//             }
//         }
//     }

//     // =====================================================
//     // 27. SEND BUTTON INTERCEPTION
//     // =====================================================

//     document.addEventListener(
//         "click",
//         event => {
//             const target = event.target;
//             const button = target && target.closest ? target.closest("button") : null;

//             if (!button) return;
//             if (button.closest("#uac-panel") || button.closest("#uac-quiz-root")) return;
//             if (button !== getSendButton()) return;

//             if (bypassNextSend) {
//                 bypassNextSend = false;
//                 return;
//             }

//             event.preventDefault();
//             event.stopImmediatePropagation();
//             processSend();
//         },
//         true
//     );

//     // =====================================================
//     // 28. ENTER KEY INTERCEPTION
//     // =====================================================

//     document.addEventListener(
//         "keydown",
//         event => {
//             if (event.key !== "Enter") return;
//             if (event.shiftKey) return;
//             if (event.isComposing) return;
//             if (event.repeat) return;

//             const composer = getComposer();
//             if (!composer) return;

//             if (event.target !== composer && !composer.contains(event.target)) {
//                 return;
//             }

//             event.preventDefault();
//             event.stopImmediatePropagation();
//             processSend();
//         },
//         true
//     );

//     // =====================================================
//     // 29. FLOATING ICON POSITIONING (STABILIZED & ANCHORED)
//     // FIX: Always stays anchored right beside Gemini's Chat Bar
//     // Never jumps to the center or top: 50%
//     // =====================================================

//     function positionToggle(toggleElement) {
//         const toggle = toggleElement || document.getElementById("uac-toggle");
//         if (!toggle) return;

//         const composer = getComposer();
//         const iconSize = 30;
//         const gap = 12;

//         let left, top;

//         if (composer) {
//             const container = getComposerContainer(composer);
//             const targetElement = container || composer;
//             const rect = targetElement.getBoundingClientRect();

//             // Right side of chat input container
//             left = rect.right + gap;

//             // Screen boundary check
//             if (left + iconSize > window.innerWidth - 10) {
//                 left = window.innerWidth - iconSize - 12;
//             }

//             // Vertically center-aligned with the composer input box
//             top = rect.top + (rect.height - iconSize) / 2;

//             // Clamping
//             top = Math.max(10, Math.min(top, window.innerHeight - iconSize - 10));
//             left = Math.max(10, Math.min(left, window.innerWidth - iconSize - 10));

//             // Cache valid anchor
//             lastValidAnchor = { left, top };

//         } else if (lastValidAnchor) {
//             // Retain last known position if composer is momentarily re-rendering
//             left = lastValidAnchor.left;
//             top = lastValidAnchor.top;

//         } else {
//             // Clean bottom-right anchor fallback (NEVER middle/center)
//             left = window.innerWidth - iconSize - 24;
//             top = window.innerHeight - iconSize - 32;
//         }

//         toggle.style.position = "fixed";
//         toggle.style.left = Math.round(left) + "px";
//         toggle.style.top = Math.round(top) + "px";
//         toggle.style.right = "auto";
//         toggle.style.bottom = "auto";
//         toggle.style.transform = "none";
//     }

//     // =====================================================
//     // 30. PANEL POSITIONING
//     // =====================================================

//     function positionPanel() {
//         const panel = document.getElementById("uac-panel");
//         const toggle = document.getElementById("uac-toggle");
//         if (!panel || !toggle) return;

//         const viewportWidth = window.innerWidth;
//         const viewportHeight = window.innerHeight;
//         const iconRect = toggle.getBoundingClientRect();

//         let panelWidth;
//         if (viewportWidth <= 420) {
//             panelWidth = viewportWidth - 16;
//         } else if (viewportWidth <= 760) {
//             panelWidth = Math.min(620, viewportWidth - 20);
//         } else {
//             panelWidth = Math.min(900, viewportWidth - 24);
//         }

//         const maxHeight = Math.min(
//             viewportWidth <= 420 ? viewportHeight * 0.78 : viewportHeight * 0.82,
//             650
//         );

//         panel.style.width = Math.max(0, panelWidth) + "px";
//         panel.style.maxWidth = panelWidth + "px";
//         panel.style.maxHeight = maxHeight + "px";

//         const panelRect = panel.getBoundingClientRect();
//         const actualWidth = panelRect.width || panelWidth;
//         const actualHeight = panelRect.height || maxHeight;

//         let left = iconRect.right + 10;
//         if (left + actualWidth > viewportWidth - 8) {
//             left = iconRect.left - actualWidth - 10;
//         }
//         if (left < 8) {
//             left = viewportWidth - actualWidth - 8;
//         }
//         left = Math.max(8, Math.min(left, viewportWidth - actualWidth - 8));

//         let top = iconRect.bottom - actualHeight;
//         top = Math.max(8, Math.min(top, viewportHeight - actualHeight - 8));

//         panel.style.position = "fixed";
//         panel.style.left = Math.round(left) + "px";
//         panel.style.top = Math.round(top) + "px";
//         panel.style.right = "auto";
//         panel.style.bottom = "auto";
//     }

//     // =====================================================
//     // 31. POSITION UPDATE SCHEDULER
//     // =====================================================

//     function schedulePositionUpdate() {
//         if (positionFrame) {
//             cancelAnimationFrame(positionFrame);
//         }

//         positionFrame = requestAnimationFrame(() => {
//             positionFrame = 0;
//             positionToggle();

//             const panel = document.getElementById("uac-panel");
//             if (panel && !panel.classList.contains("uac-hidden")) {
//                 positionPanel();
//             }
//         });
//     }

//     // =====================================================
//     // 32. BACKGROUND CONNECTION
//     // =====================================================

//     function connectBackground() {
//         if (
//             typeof chrome === "undefined" ||
//             !chrome.runtime ||
//             typeof chrome.runtime.sendMessage !== "function"
//         ) {
//             log("Background connection उपलब्ध नहीं है।");
//             return;
//         }

//         try {
//             chrome.runtime.sendMessage({ action: "UAC_PING" }, response => {
//                 const error = chrome.runtime.lastError;
//                 if (error) {
//                     log("Background connection error:", error.message);
//                     return;
//                 }
//                 log("Background connection:", response);
//             });
//         } catch (error) {
//             logError("Background connection failed:", error);
//         }
//     }

//     // =====================================================
//     // 33. DEPENDENCY CHECK
//     // =====================================================

//     function checkDependencies() {
//         if (!Engine) {
//             logError("ERROR: prompt_engine.js नहीं मिला।");
//             return false;
//         }

//         if (!Engine.DOMAINS) {
//             logError("ERROR: Prompt Engine में DOMAINS उपलब्ध नहीं हैं।");
//             return false;
//         }

//         if (!Validator) {
//             logError("WARNING: validator.js नहीं मिला।");
//         } else if (typeof Validator.validateQuizResponse !== "function") {
//             logError("WARNING: Validator में validateQuizResponse() नहीं मिला।");
//         }

//         if (!QuizRenderer) {
//             log("INFO: quiz_renderer.js लोड हो रहा है...");
//         }

//         if (!QuestionPractice) {
//             log("INFO: question_cues_practice.js लोड हो रहा है...");
//         }

//         ["quick", "deep", "image", "revision", "conceptual", "standard"].forEach(key => {
//             if (!getDomain(key)) {
//                 log("WARNING: Prompt Engine Domain उपलब्ध नहीं:", key);
//             }
//         });

//         return true;
//     }

//     // =====================================================
//     // 34. INITIALIZATION
//     // =====================================================

//     async function initialize() {
//         if (!document.body) {
//             document.addEventListener("DOMContentLoaded", initialize, { once: true });
//             return;
//         }

//         log("Gemini Content Script Loaded - UAC UI v3.0");

//         if (!checkDependencies()) return;

//         try {
//             await loadConfig();
//         } catch (error) {
//             logError("Configuration load error:", error);
//             config = { ...DEFAULT_CONFIG };
//         }

//         createPanel();
//         renderAll();
//         positionToggle();
//         connectBackground();

//         window.addEventListener("resize", schedulePositionUpdate, { passive: true });
//         window.addEventListener("scroll", schedulePositionUpdate, { passive: true, capture: true });

//         mutationObserver = new MutationObserver(() => {
//             schedulePositionUpdate();
//             if (pendingPractice) {
//                 scheduleResponseCapture();
//             }
//         });

//         mutationObserver.observe(document.body, {
//             childList: true,
//             subtree: true,
//             characterData: true,
//             attributes: true,
//             attributeFilter: ["class", "aria-label", "disabled", "aria-disabled"]
//         });

//         log("UAC UI v3.0 initialized.");
//         log("Configuration Persistence initialized.");
//         log("Practice Response Capture & Quiz Renderer integration active.");
//     }

//     // =====================================================
//     // 35. START
//     // =====================================================

//     initialize();

// })();







































(() => {
    "use strict";

    // =====================================================
    // UNIVERSAL AI CONTROL SYSTEM
    // PLATFORM: GOOGLE GEMINI
    // FILE: content.js
    // VERSION: 3.1 (MODE-SYNCHRONIZED & CONFIG-SAFE)
    // UI: SYNCHRONIZED 4-COLUMN CONTROL PANEL
    // =====================================================

    if (window.__UAC_GEMINI_INITIALIZED__) return;
    window.__UAC_GEMINI_INITIALIZED__ = true;

    // =====================================================
    // 1. DEPENDENCIES & CONSTANTS
    // =====================================================

    const Engine = globalThis.UACPromptEngine;
    const QuestionIntelligence = globalThis.UACQuestionIntelligence;
    const Validator = globalThis.UACValidator;
    const QuizRenderer = globalThis.UACQuizRenderer;
    const QuestionPractice = globalThis.UACQuestionPractice;

    const TEST_INPUT = "UAC-VERIFY-7319";
    const STORAGE_KEY = "uacGeminiConfig";

    const SUBJECTS = Object.freeze([
        "Physics",
        "Chemistry",
        "Mathematics"
    ]);

    const LANGUAGES = Object.freeze([
        "Hindi",
        "English",
        "Hinglish"
    ]);

    const CLASSES = Object.freeze([
        "Class 11",
        "Class 12"
    ]);

    const DEFAULT_CONFIG = Object.freeze({
        subject: "Physics",
        language: "Hinglish",
        domain: "",
        learningMode: "",
        submode: "",
        practiceMode: "",
        classLevel: "Class 11",
        difficulty: "Easy",
        quantity: 10,
        yearRange: 10,
        category: "Core Concept & Reasoning"
    });

    const VALID_DIFFICULTIES = Object.freeze([
        "Easy",
        "Intermediate",
        "Difficult"
    ]);

    const VALID_QUANTITIES = Object.freeze({
        min: 1,
        max: 20
    });

    const VALID_YEAR_RANGE = Object.freeze({
        min: 1,
        max: 50
    });

    const FALLBACK_CATEGORIES = Object.freeze([
        "Information-Based",
        "Core Concept & Reasoning",
        "NCERT & Board Pattern"
    ]);

    const LEARNING_MODES = Object.freeze([
        {
            value: "quick",
            label: "Quick Doubt Solver Engine",
            submodes: [
                "Dictionary",
                "Yes and No",
                "Confusion",
                "what tell us",
                "What?",
                "How?",
                "Why?",
                "When use?",
                "Formula",
                "Where use?"
            ]
        },
        {
            value: "deep",
            label: "Deep Learning",
            submodes: [
                "Information",
                "First Principles",
                "Condition or Range",
                "Failure Point & Limitation",
                "Mechanism / Working",
                "Where Usage Concept",
                "Process",
                "Method",
                "Example"
            ]
        },
        {
            value: "image",
            label: "Image Problem Solver",
            submodes: [
                "First Principles",
                "Approachment",
                "First Think",
                "Calculation",
                "Analogy Mapping",
                "What Ask",
                "Solver",
                "Application"
            ]
        },
        {
            value: "revision",
            label: "Revision Engine",
            submodes: [
                "Quick Revision",
                "Short Notes",
                "Important Formulas",
                "Key Concepts",
                "Full Revision"
            ]
        },
        {
            value: "creator",
            label: "Image Creator",
            submodes: [
                "Image",
                "Diagram"
            ]
        },
        {
            value: "question-practice",
            label: "Question Practice",
            submodes: [
                "NCERT Text",
                "NCERT PYQs",
                "NCERT Conceptual Practice",
                "JEE Conceptual Practice",
                "JEE Level Question"
            ]
        }
    ]);

    const PRACTICE_MODES = Object.freeze({
        "NCERT Text": {
            domain: "standard",
            key: "ncert-text"
        },
        "NCERT PYQs": {
            domain: "standard",
            key: "ncert-pyq"
        },
        "NCERT Conceptual Practice": {
            domain: "conceptual",
            key: "ncert-conceptual"
        },
        "JEE Conceptual Practice": {
            domain: "conceptual",
            key: "jee-conceptual"
        },
        "JEE Level Question": {
            domain: "standard",
            key: "jee-standard"
        }
    });

    const RESPONSE_STABLE_DELAY = 1400;
    const RESPONSE_RECHECK_DELAY = 700;
    const RESPONSE_MAX_WAIT = 120000;
    const RESPONSE_MAX_LENGTH = 100000;

    // =====================================================
    // 2. RUNTIME STATE
    // =====================================================

    let config = { ...DEFAULT_CONFIG };

    let panelCreated = false;
    let bypassNextSend = false;
    let isProcessingSend = false;

    let positionFrame = 0;
    let mutationObserver = null;

    let saveQueue = Promise.resolve();
    let configSaveTimer = null;

    let pendingPractice = null;
    let responseCaptureTimer = null;
    let responseTimeoutTimer = null;
    let responseCheckAttempts = 0;

    let lastCapturedRequestId = null;

    // Persistent Anchor for Toggle Icon (Prevents jumping to screen center)
    let lastValidAnchor = null;

    // =====================================================
    // 3. COMMON HELPERS
    // =====================================================

    function log(...args) {
        console.log("[UAC Gemini]", ...args);
    }

    function logError(...args) {
        console.error("[UAC Gemini]", ...args);
    }

    function getDomains() {
        return (Engine && Engine.DOMAINS) || {};
    }

    function getDomain(key) {
        return getDomains()[key] || null;
    }

    function getLearningMode(value) {
        return LEARNING_MODES.find(item => item.value === value) || null;
    }

    function isQuestionPractice() {
        return config.learningMode === "question-practice";
    }

    // Keep saved settings compatible when a mode is renamed or moved.
    function migrateLegacyConfig(next) {
        if (
            next.learningMode === "image" &&
            next.submode === "Image create"
        ) {
            next.learningMode = "creator";
            next.domain = "creator";
            next.submode = "Image";
        }

        if (
            !next.learningMode &&
            next.domain === "image" &&
            next.submode === "Image create"
        ) {
            next.learningMode = "creator";
            next.domain = "creator";
            next.submode = "Image";
        }

        return next;
    }

    function isEngineSubmodeAvailable(domainKey, submode) {
        const domain = getDomain(domainKey);
        return Boolean(
            domain &&
            !domain.practice &&
            Array.isArray(domain.submodes) &&
            domain.submodes.includes(submode) &&
            QuestionIntelligence &&
            typeof QuestionIntelligence.hasProfile === "function" &&
            QuestionIntelligence.hasProfile(domainKey, submode)
        );
    }

        function getPracticeCategories() {
        const categories =
            (Engine && Array.isArray(Engine.PRACTICE_SETTINGS?.conceptualCategories)
                ? Engine.PRACTICE_SETTINGS.conceptualCategories
                : null) ||
            (QuestionPractice && Array.isArray(QuestionPractice.CONCEPTUAL_CATEGORIES)
                ? QuestionPractice.CONCEPTUAL_CATEGORIES
                : null) ||
            FALLBACK_CATEGORIES;

        return categories.filter(item => typeof item === "string" && item.trim());
    }

    function isVisible(element) {
        if (!element || !element.isConnected) return false;

        const style = window.getComputedStyle(element);

        return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            element.getClientRects().length > 0
        );
    }

    function clampInteger(value, min, max, fallback) {
        const number = Number(value);

        if (!Number.isFinite(number)) return fallback;

        return Math.min(max, Math.max(min, Math.trunc(number)));
    }

    // =====================================================
    // 4. STATUS MANAGEMENT
    // =====================================================

    function setStatus(message, type = "info") {
        const status = document.getElementById("uac-status");
        if (!status) return;

        status.textContent = String(message || "");
        status.className = "uac-status " + type;
    }

    // =====================================================
    // 5. CONFIGURATION SANITIZATION
    // =====================================================

    function sanitizeConfig(source) {
        const stored = source && typeof source === "object" ? source : {};

        const next = migrateLegacyConfig({
            ...DEFAULT_CONFIG,
            ...stored
        });

        if (!SUBJECTS.includes(next.subject)) {
            next.subject = DEFAULT_CONFIG.subject;
        }

        if (!LANGUAGES.includes(next.language)) {
            next.language = DEFAULT_CONFIG.language;
        }

        if (!CLASSES.includes(next.classLevel)) {
            next.classLevel = DEFAULT_CONFIG.classLevel;
        }

        const learningMode = getLearningMode(next.learningMode);

        if (!learningMode) {
            const legacyDomain = getDomain(next.domain);

            if (legacyDomain && ["quick", "deep", "image", "revision", "creator"].includes(next.domain)) {
                next.learningMode = next.domain;
            } else if (legacyDomain && legacyDomain.practice) {
                next.learningMode = "question-practice";
                next.practiceMode = "JEE Level Question";
            } else {
                next.learningMode = "quick";
                next.submode = "Dictionary";
            }
        }

        let activeMode = getLearningMode(next.learningMode);

        if (!activeMode) {
            next.learningMode = "quick";
            next.domain = "quick";
            next.submode = "Dictionary";
            next.practiceMode = "";
            activeMode = getLearningMode(next.learningMode);
        }

        if (activeMode) {
            if (next.learningMode === "question-practice") {
                if (!activeMode.submodes.includes(next.practiceMode)) {
                    next.practiceMode = "NCERT Text";
                }

                const practiceConfig = PRACTICE_MODES[next.practiceMode];
                const enginePracticeConfig = Engine?.PRACTICE_MODES?.[next.practiceMode];
                const intelligencePracticeAvailable =
                    QuestionIntelligence?.hasProfile("question-practice", next.practiceMode);

                if (
                    !practiceConfig ||
                    !intelligencePracticeAvailable ||
                    (enginePracticeConfig && enginePracticeConfig.domain !== practiceConfig.domain)
                ) {
                    next.practiceMode = "NCERT Text";
                }

                next.domain = PRACTICE_MODES[next.practiceMode]?.domain || "standard";
                next.submode = "";
            } else {
                next.domain = next.learningMode;
                next.practiceMode = "";

                const candidate = activeMode.submodes.includes(next.submode)
                    ? next.submode
                    : (activeMode.submodes[0] || "");

                next.submode = isEngineSubmodeAvailable(next.domain, candidate)
                    ? candidate
                    : (activeMode.submodes.find(item => isEngineSubmodeAvailable(next.domain, item)) || "");

                if (!next.submode) {
                    next.learningMode = "quick";
                    next.domain = "quick";
                    next.submode = "Dictionary";
                }
            }
        }

        if (!VALID_DIFFICULTIES.includes(next.difficulty)) {
            next.difficulty = DEFAULT_CONFIG.difficulty;
        }

        next.quantity = clampInteger(
            next.quantity,
            VALID_QUANTITIES.min,
            VALID_QUANTITIES.max,
            DEFAULT_CONFIG.quantity
        );

        next.yearRange = clampInteger(
            next.yearRange,
            VALID_YEAR_RANGE.min,
            VALID_YEAR_RANGE.max,
            DEFAULT_CONFIG.yearRange
        );

        if (!getPracticeCategories().includes(next.category)) {
            next.category = DEFAULT_CONFIG.category;
        }

        return next;
    }

    // =====================================================
    // 6. CONFIGURATION PERSISTENCE
    // =====================================================

    function saveConfig() {
        const snapshot = { ...config };

        if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) {
            return Promise.reject(new Error("Chrome Storage उपलब्ध नहीं है।"));
        }

        saveQueue = saveQueue
            .catch(() => { })
            .then(() => new Promise((resolve, reject) => {
                chrome.storage.local.set({ [STORAGE_KEY]: snapshot }, () => {
                    const error = chrome.runtime && chrome.runtime.lastError;
                    if (error) {
                        reject(new Error(error.message));
                        return;
                    }
                    resolve(true);
                });
            }));

        return saveQueue;
    }

    async function autoSave(message = "Configuration saved.") {
        try {
            await saveConfig();
            setStatus(message, "success");
            log("Configuration saved:", { ...config });
        } catch (error) {
            logError("Auto-save error:", error);
            setStatus("Auto-save नहीं हो सका: " + error.message, "error");
        }
    }

    function loadConfig() {
        return new Promise((resolve, reject) => {
            if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) {
                reject(new Error("Chrome Storage उपलब्ध नहीं है।"));
                return;
            }

            chrome.storage.local.get([STORAGE_KEY], result => {
                const error = chrome.runtime && chrome.runtime.lastError;
                if (error) {
                    reject(new Error(error.message));
                    return;
                }

                config = sanitizeConfig(result && result[STORAGE_KEY]);
                resolve(config);
            });
        });
    }

    // =====================================================
    // 7. DOM COMPONENT HELPERS
    // =====================================================

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function makeRadioChoice(group, value, label, selected) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "uac-choice";
        button.dataset.group = group;
        button.dataset.value = value;
        button.setAttribute("role", "radio");
        button.setAttribute("aria-checked", selected ? "true" : "false");

        const radio = createElement("span", "uac-radio");
        radio.setAttribute("aria-hidden", "true");

        const text = createElement("span", "uac-choice-label", label);
        button.append(radio, text);
        return button;
    }

    function makeOptionButton(group, value, label, selected) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "uac-choice uac-option";
        button.dataset.group = group;
        button.dataset.value = value;
        button.setAttribute("aria-pressed", selected ? "true" : "false");
        button.classList.toggle("is-selected", selected);
        button.textContent = label;
        return button;
    }

    function renderRadioGroup(container, group, options, selectedValue) {
        if (!container) return;
        container.replaceChildren();

        options.forEach(option => {
            container.appendChild(
                makeRadioChoice(
                    group,
                    option.value,
                    option.label,
                    selectedValue === option.value
                )
            );
        });
    }

    function renderOptionGroup(container, group, options, selectedValue) {
        if (!container) return;
        container.replaceChildren();

        options.forEach(value => {
            container.appendChild(
                makeOptionButton(
                    group,
                    value,
                    value,
                    selectedValue === value
                )
            );
        });
    }

    // =====================================================
    // 8. SUBJECT & LANGUAGE
    // =====================================================

    function renderSubject() {
        const container = document.getElementById("uac-subject-options");
        renderRadioGroup(
            container,
            "subject",
            SUBJECTS.map(value => ({ value, label: value })),
            config.subject
        );
    }

    function renderLanguage() {
        const container = document.getElementById("uac-language-options");
        renderRadioGroup(
            container,
            "language",
            LANGUAGES.map(value => ({ value, label: value })),
            config.language
        );
    }

    // =====================================================
    // 9. LEARNING MODE
    // =====================================================

    function renderLearningModes() {
        const container = document.getElementById("uac-learning-options");
        if (!container) return;

        container.replaceChildren();

        LEARNING_MODES.forEach(mode => {
            container.appendChild(
                makeOptionButton(
                    "learningMode",
                    mode.value,
                    mode.label,
                    config.learningMode === mode.value
                )
            );
        });
    }

    // =====================================================
    // 10. SUBMODE / QUESTION PRACTICE ENGINES
    // =====================================================

    function renderSubmodes() {
        const container = document.getElementById("uac-submode-options");
        const heading = document.getElementById("uac-submode-heading");
        if (!container || !heading) return;

        container.replaceChildren();

        const mode = getLearningMode(config.learningMode);
        if (!mode) {
            heading.textContent = "Select Submode";
            return;
        }

        const practice = isQuestionPractice();
        heading.textContent = practice ? "Question Practice Engines" : "Select Submode";

        const selectedValue = practice ? config.practiceMode : config.submode;

        mode.submodes.forEach(value => {
            container.appendChild(
                makeOptionButton(
                    practice ? "practiceMode" : "submode",
                    value,
                    value,
                    selectedValue === value
                )
            );
        });
    }

    // =====================================================
    // 11. QUANTITY SLIDER
    // =====================================================

    function renderQuantity() {
        const area = document.getElementById("uac-quantity-area");
        const slider = document.getElementById("uac-quantity");
        const value = document.getElementById("uac-quantity-value");
        if (!area || !slider || !value) return;

        area.classList.toggle("uac-hidden-section", !isQuestionPractice());
        slider.value = String(config.quantity);
        value.textContent = config.quantity + " Questions";
        slider.setAttribute("aria-valuenow", String(config.quantity));
    }

    // =====================================================
    // 12. LABELS / DIFFICULTY / YEAR RANGE
    // =====================================================

    function renderLabels() {
        const area = document.getElementById("uac-labels-area");
        const difficulty = document.getElementById("uac-difficulty-options");
        const yearArea = document.getElementById("uac-year-area");
        const yearInput = document.getElementById("uac-year-range");
        const categoryArea = document.getElementById("uac-category-area");
        const categoryOptions = document.getElementById("uac-category-options");

        if (!area || !difficulty || !yearArea || !yearInput) return;

        const practice = isQuestionPractice();
        area.classList.toggle("uac-labels-locked", !practice);
        difficulty.replaceChildren();

        if (practice) {
            renderOptionGroup(
                difficulty,
                "difficulty",
                VALID_DIFFICULTIES,
                config.difficulty
            );
        } else {
            difficulty.appendChild(
                createElement(
                    "div",
                    "uac-locked-note",
                    "🔒 Question Practice चुनें।"
                )
            );
        }

        const showYearRange = practice && config.practiceMode === "NCERT PYQs";
        yearArea.classList.toggle("uac-hidden-section", !showYearRange);
        yearInput.value = String(config.yearRange);

        const showCategory = practice && ["NCERT Conceptual Practice", "JEE Conceptual Practice"].includes(config.practiceMode);
        if (categoryArea && categoryOptions) {
            categoryArea.classList.toggle("uac-hidden-section", !showCategory);
            if (showCategory) {
                renderOptionGroup(categoryOptions, "category", getPracticeCategories(), config.category);
            } else {
                categoryOptions.replaceChildren();
            }
        }

        renderClassControl();
    }

    // =====================================================
    // 13. CLASS SELECTION
    // =====================================================

    function renderClassControl() {
        const area = document.getElementById("uac-class-control");
        const button = document.getElementById("uac-class-toggle");
        const label = document.getElementById("uac-class-current");
        const menu = document.getElementById("uac-class-menu");

        if (!area || !button || !label || !menu) return;

        label.textContent = config.classLevel;
        button.setAttribute(
            "aria-expanded",
            menu.classList.contains("uac-class-menu-open") ? "true" : "false"
        );

        menu.replaceChildren();

        CLASSES.forEach(className => {
            const option = document.createElement("button");
            option.type = "button";
            option.className = "uac-class-option";
            option.dataset.classLevel = className;

            const isSelected = config.classLevel === className;
            option.classList.toggle("uac-selected", isSelected);
            option.classList.toggle("is-selected", isSelected);
            option.setAttribute("aria-pressed", isSelected ? "true" : "false");
            option.textContent = className;

            menu.appendChild(option);
        });
    }

    function toggleClassMenu(force) {
        const menu = document.getElementById("uac-class-menu");
        const button = document.getElementById("uac-class-toggle");
        if (!menu || !button) return;

        const shouldOpen =
            typeof force === "boolean"
                ? force
                : !menu.classList.contains("uac-class-menu-open");

        menu.classList.toggle("uac-class-menu-open", shouldOpen);
        button.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
    }

    function selectClass(className) {
        if (!CLASSES.includes(className)) return;

        config.classLevel = className;
        toggleClassMenu(false);
        renderClassControl();
        autoSave(className + " पूरे Control Panel के लिए सक्रिय है।");
    }

    // =====================================================
    // 14. RENDER ALL
    // =====================================================

    function renderAll() {
        renderSubject();
        renderLanguage();
        renderLearningModes();
        renderSubmodes();
        renderQuantity();
        renderLabels();
    }

    // =====================================================
    // 15. PANEL HTML
    // =====================================================

    function createPanel() {
        if (panelCreated || document.getElementById("uac-panel")) return;

        const toggle = document.createElement("button");
        toggle.id = "uac-toggle";
        toggle.type = "button";
        toggle.textContent = "AI";
        toggle.setAttribute("aria-label", "Open UAC Control Panel");
        toggle.setAttribute("aria-expanded", "false");
        toggle.title = "Universal AI Control System";

        const panel = document.createElement("div");
        panel.id = "uac-panel";
        panel.className = "uac-hidden";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-modal", "false");
        panel.setAttribute("aria-label", "Universal AI Control Panel");

        panel.innerHTML = `
            <div class="uac-header">
                <div class="uac-heading">
                    <span class="uac-title">Universal AI Control System</span>
                    <span class="uac-subtitle">Gemini Control Panel</span>
                </div>
                <button id="uac-close" type="button" aria-label="Close UAC Panel">×</button>
            </div>

            <div class="uac-body">
                <div class="uac-layout">
                    <section class="uac-column uac-subject-column">
                        <div class="uac-section">
                            <div class="uac-section-title">Subject</div>
                            <div id="uac-subject-options" class="uac-radio-list" role="radiogroup" aria-label="Subject"></div>
                        </div>
                        <div class="uac-section">
                            <div class="uac-section-title">Language</div>
                            <div id="uac-language-options" class="uac-radio-list uac-language-options" role="radiogroup" aria-label="Language"></div>
                        </div>
                    </section>

                    <section class="uac-column uac-learning-column">
                        <div class="uac-section-title">Learning Mode</div>
                        <div id="uac-learning-options" class="uac-option-list" role="group" aria-label="Learning Mode"></div>
                        <div id="uac-quantity-area" class="uac-quantity-area uac-hidden-section">
                            <div class="uac-quantity-control">
                                <div class="uac-quantity-value-row">
                                    <span id="uac-quantity-value">10 Questions</span>
                                </div>
                                <input
                                    id="uac-quantity"
                                    type="range"
                                    min="1"
                                    max="20"
                                    step="1"
                                    value="10"
                                    aria-label="Number of Questions"
                                >
                                <div class="uac-range-limits">
                                    <span>1</span>
                                    <span>20</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section class="uac-column uac-submode-column">
                        <div id="uac-submode-heading" class="uac-section-title">Select Submode</div>
                        <div id="uac-submode-options" class="uac-option-list" role="group" aria-label="Submode"></div>
                    </section>

                    <section id="uac-labels-area" class="uac-column uac-labels-column">
                        <div class="uac-section-title">Labels</div>
                        <div id="uac-difficulty-options" class="uac-option-list uac-difficulty-list"></div>
                        <div id="uac-category-area" class="uac-category-area uac-hidden-section">
                            <div class="uac-section-title">Question Category</div>
                            <div id="uac-category-options" class="uac-option-list uac-category-options"></div>
                        </div>
                        <div id="uac-year-area" class="uac-year-area uac-hidden-section">
                            <label for="uac-year-range">Year Range</label>
                            <input
                                id="uac-year-range"
                                type="number"
                                min="1"
                                max="50"
                                step="1"
                                value="10"
                                placeholder="Years"
                            >
                        </div>
                        <div id="uac-class-control" class="uac-class-control">
                            <div class="uac-class-row">
                                <span id="uac-class-current">Class 11</span>
                                <button
                                    id="uac-class-toggle"
                                    type="button"
                                    class="uac-class-icon"
                                    aria-label="Select Class"
                                    aria-expanded="false"
                                    title="Select Class"
                                >⚙</button>
                            </div>
                            <div id="uac-class-menu" class="uac-class-menu"></div>
                        </div>
                    </section>
                </div>

                <div class="uac-topic-note">
                    अपना Topic Gemini Chat Box में लिखें।
                </div>

                <div id="uac-status" class="uac-status">
                    Select your configuration.
                </div>

                <div class="uac-footer">
                    UAC System · Changes save automatically
                </div>
            </div>
        `;

        document.body.append(toggle, panel);
        panelCreated = true;

        // Position icon directly locked beside Gemini's composer
        positionToggle(toggle);

        // -------------------------------------------------
        // Floating Icon Click
        // -------------------------------------------------
        toggle.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();

            if (panel.classList.contains("uac-hidden")) {
                openPanel();
            } else {
                closePanel();
            }
        });

        panel.querySelector("#uac-close").addEventListener("click", event => {
            event.stopPropagation();
            closePanel();
        });

        // -------------------------------------------------
        // Delegated Panel Selection
        // -------------------------------------------------
        panel.addEventListener("click", event => {
            const choice = event.target.closest(
                ".uac-choice, .uac-option, .uac-class-option"
            );
            if (!choice || !panel.contains(choice)) return;

            if (choice.classList.contains("uac-class-option")) {
                selectClass(choice.dataset.classLevel);
                return;
            }

            handleChoice(choice.dataset.group, choice.dataset.value);
        });

        // -------------------------------------------------
        // Class Menu Toggle
        // -------------------------------------------------
        panel.querySelector("#uac-class-toggle").addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            toggleClassMenu();
        });

        // -------------------------------------------------
        // Quantity Slider
        // -------------------------------------------------
        panel.querySelector("#uac-quantity").addEventListener("input", event => {
            const value = clampInteger(
                event.target.value,
                VALID_QUANTITIES.min,
                VALID_QUANTITIES.max,
                config.quantity
            );
            config.quantity = value;
            renderQuantity();
            scheduleConfigSave("Question quantity automatically saved.");
        });

        // -------------------------------------------------
        // Year Range (Bugfix: Fixed VALID_RANGE_YEAR to VALID_YEAR_RANGE.min)
        // -------------------------------------------------
        panel.querySelector("#uac-year-range").addEventListener("change", event => {
            const value = Number(event.target.value);
            if (
                !Number.isInteger(value) ||
                value < VALID_YEAR_RANGE.min ||
                value > VALID_YEAR_RANGE.max
            ) {
                event.target.value = String(config.yearRange);
                setStatus(
                    `Year Range ${VALID_YEAR_RANGE.min} से ${VALID_YEAR_RANGE.max} के बीच होना चाहिए।`,
                    "error"
                );
                return;
            }

            config.yearRange = value;
            autoSave("Year Range automatically saved.");
        });

        // -------------------------------------------------
        // Outside Click
        // -------------------------------------------------
        document.addEventListener(
            "click",
            event => {
                if (panel.classList.contains("uac-hidden")) return;
                if (panel.contains(event.target) || toggle.contains(event.target)) return;
                closePanel();
            },
            true
        );

        renderAll();
        log("UAC Control Panel created.");
    }

    // =====================================================
    // 16. CONFIGURATION CHANGE HANDLER
    // =====================================================

    function handleChoice(group, value) {
        if (typeof group !== "string" || typeof value !== "string") return;

        if (group === "subject") {
            if (!SUBJECTS.includes(value)) return;
            config.subject = value;
        } else if (group === "language") {
            if (!LANGUAGES.includes(value)) return;
            config.language = value;
        } else if (group === "learningMode") {
            const mode = getLearningMode(value);
            if (!mode) return;

            config.learningMode = value;
            if (value === "question-practice") {
                config.domain = "standard";
                config.submode = "";
                config.practiceMode = "NCERT Text";
            } else {
                config.domain = value;
                config.submode = mode.submodes[0] || "";
                config.practiceMode = "";
            }
        } else if (group === "submode") {
            const mode = getLearningMode(config.learningMode);
            if (!mode || isQuestionPractice() || !mode.submodes.includes(value)) return;
            config.submode = value;
        } else if (group === "practiceMode") {
            const mode = getLearningMode(config.learningMode);
            if (!mode || !isQuestionPractice() || !mode.submodes.includes(value) || !PRACTICE_MODES[value] ||
                !QuestionIntelligence?.hasProfile("question-practice", value)) return;

            config.practiceMode = value;
            config.domain = PRACTICE_MODES[value].domain;
            config.submode = "";
        } else if (group === "difficulty") {
            if (!VALID_DIFFICULTIES.includes(value)) return;
            config.difficulty = value;
        } else if (group === "category") {
            if (!getPracticeCategories().includes(value)) return;
            if (!isQuestionPractice() || !["NCERT Conceptual Practice", "JEE Conceptual Practice"].includes(config.practiceMode)) return;
            config.category = value;
        } else {
            return;
        }

        renderAll();

        const labels = {
            subject: "Subject",
            language: "Language",
            learningMode: "Learning Mode",
            submode: "Submode",
            practiceMode: "Question Practice Engine",
            difficulty: "Difficulty",
            category: "Question Category"
        };

        autoSave((labels[group] || "Configuration") + " automatically saved.");
    }

    // =====================================================
    // 17. CONFIGURATION SAVE SCHEDULER
    // =====================================================

    function scheduleConfigSave(message) {
        if (configSaveTimer) {
            clearTimeout(configSaveTimer);
        }

        configSaveTimer = window.setTimeout(() => {
            configSaveTimer = null;
            autoSave(message);
        }, 350);
    }

    // =====================================================
    // 18. PANEL OPEN / CLOSE
    // =====================================================

    function openPanel() {
        const panel = document.getElementById("uac-panel");
        const toggle = document.getElementById("uac-toggle");
        if (!panel || !toggle) return;

        positionToggle();
        panel.classList.remove("uac-hidden");
        toggle.setAttribute("aria-expanded", "true");
        positionPanel();

        setStatus("Choose your configuration. Changes save automatically.", "info");
    }

    function closePanel() {
        const panel = document.getElementById("uac-panel");
        const toggle = document.getElementById("uac-toggle");
        if (!panel || !toggle) return;

        toggleClassMenu(false);
        panel.classList.add("uac-hidden");
        toggle.setAttribute("aria-expanded", "false");
    }

    // =====================================================
    // 19. GEMINI COMPOSER DETECTION (ROBUST)
    // =====================================================

    function getComposer() {
        const selectors = [
            "rich-textarea [contenteditable='true']",
            "div[contenteditable='true'][role='textbox']",
            ".ql-editor[contenteditable='true']",
            "textarea[aria-label*='prompt' i]",
            "div[contenteditable='true']",
            "textarea"
        ];

        for (const selector of selectors) {
            const elements = document.querySelectorAll(selector);

            for (const element of elements) {
                if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) continue;
                if (!isVisible(element)) continue;

                if (element.getAttribute("aria-disabled") === "true" || element.disabled) {
                    continue;
                }

                return element;
            }
        }

        return null;
    }

    function getComposerContainer(composer) {
        if (!composer) return null;
        return (
            composer.closest("form") ||
            composer.closest(".input-area") ||
            composer.closest(".chat-input-container") ||
            composer.closest("rich-textarea") ||
            composer.parentElement
        );
    }

    function getComposerText(composer) {
        if (!composer) return "";

        if ("value" in composer) {
            return String(composer.value || "").trim();
        }

        return (composer.innerText || composer.textContent || "").trim();
    }

    // =====================================================
    // 20. COMPOSER INPUT MANAGEMENT
    // =====================================================

    function writeComposer(composer, text) {
        if (!composer || !composer.isConnected) return false;

        composer.focus();

        if (composer.tagName === "TEXTAREA" || composer.tagName === "INPUT") {
            const prototype =
                composer.tagName === "TEXTAREA"
                    ? HTMLTextAreaElement.prototype
                    : HTMLInputElement.prototype;

            const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;

            if (setter) {
                setter.call(composer, text);
            } else {
                composer.value = text;
            }
        } else {
            let inserted = false;

            try {
                const selection = window.getSelection();
                const range = document.createRange();

                range.selectNodeContents(composer);
                selection.removeAllRanges();
                selection.addRange(range);

                inserted = document.execCommand("insertText", false, text);
            } catch (error) {
                log("Composer insertText fallback:", error);
            }

            if (!inserted) {
                composer.textContent = text;
            }
        }

        composer.dispatchEvent(
            new InputEvent("input", {
                bubbles: true,
                inputType: "insertText",
                data: text
            })
        );

        composer.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
    }

    // =====================================================
    // 21. GEMINI SEND BUTTON
    // =====================================================

    function getSendButton() {
        const selectors = [
            "button[aria-label*='Send' i]",
            "button[data-tooltip*='Send' i]",
            "button[aria-label*='send message' i]",
            "button[mattooltip*='Send' i]",
            "button.send-button"
        ];

        for (const selector of selectors) {
            const buttons = document.querySelectorAll(selector);

            for (const button of buttons) {
                if (button.closest("#uac-panel") || button.closest("#uac-quiz-root")) continue;
                if (!isVisible(button)) continue;

                if (button.disabled || button.getAttribute("aria-disabled") === "true") {
                    continue;
                }

                return button;
            }
        }

        return null;
    }

    // =====================================================
    // 22. PROMPT CONFIGURATION
    // =====================================================

    function getPromptConfig() {
        return {
            ...config,
            subject: config.subject,
            language: config.language,
            classLevel: config.classLevel,
            learningMode: config.learningMode,
            domain: config.domain,
            submode: config.submode,
            practiceMode: config.practiceMode,
            difficulty: config.difficulty,
            quantity: Number(config.quantity),
            count: Number(config.quantity),
            yearRange: Number(config.yearRange),
            category: config.category
        };
    }

    // =====================================================
    // 23. PROMPT GENERATION
    // =====================================================

    function buildPrompt(userMessage) {
        if (!Engine) {
            throw new Error("Prompt Engine उपलब्ध नहीं है।");
        }

        if (!QuestionIntelligence || typeof QuestionIntelligence.createContext !== "function") {
            throw new Error("Question Intelligence Engine उपलब्ध नहीं है।");
        }

        if (typeof userMessage !== "string" || !userMessage.trim()) {
            throw new Error("Topic या प्रश्न खाली है।");
        }

        if (userMessage.trim() === TEST_INPUT) {
            if (typeof Engine.buildVerificationPrompt !== "function") {
                throw new Error("Verification function उपलब्ध नहीं है।");
            }
            return Engine.buildVerificationPrompt();
        }

        const promptConfig = getPromptConfig();

        if (typeof Engine.validate === "function") {
            Engine.validate(promptConfig);
        }

        const intelligenceContext = QuestionIntelligence.createContext({
            config: promptConfig,
            question: userMessage.trim(),
            promptEngine: Engine
        });

        if (isQuestionPractice()) {
            if (!config.practiceMode) {
                throw new Error("पहले Question Practice Engine चुनिए।");
            }

            if (typeof Engine.buildQuizPrompt !== "function") {
                throw new Error("Practice Prompt function उपलब्ध नहीं है।");
            }

            return Engine.buildQuizPrompt(
                promptConfig,
                userMessage.trim(),
                intelligenceContext.directive
            );
        }

        if (!config.learningMode || !config.submode) {
            throw new Error("पहले Learning Mode और Submode चुनिए।");
        }

        if (typeof Engine.buildPrompt !== "function") {
            throw new Error("Prompt Builder उपलब्ध नहीं है।");
        }

        return Engine.buildPrompt(
            promptConfig,
            userMessage.trim(),
            intelligenceContext.directive
        );
    }

        function getModelResponseElements() {
        const selectors = [
            "message-content",
            "model-response",
            "[data-message-author-role='model']",
            ".model-response",
            ".response-container",
            ".markdown"
        ];

        const found = new Set();

        selectors.forEach(selector => {
            try {
                document.querySelectorAll(selector).forEach(element => {
                    if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) return;
                    if (!isVisible(element)) return;

                    const text = (element.innerText || element.textContent || "").trim();
                    if (!text || text.length < 10) return;

                    found.add(element);
                });
            } catch (error) {
                log("Response selector error:", selector, error);
            }
        });

        return Array.from(found).sort((a, b) => {
            const position = a.compareDocumentPosition(b);
            if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
            if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
            return 0;
        });
    }

    function getLatestModelResponse() {
        const elements = getModelResponseElements();
        if (!elements.length) return null;
        return elements[elements.length - 1];
    }

    function getResponseText(element) {
        if (!element) return "";
        return String(element.innerText || element.textContent || "").trim();
    }

    function isGeminiGenerating() {
        const selectors = [
            "button[aria-label*='Stop' i]",
            "button[data-tooltip*='Stop' i]",
            "button[data-testid*='stop' i]",
            "[aria-label*='Stop generating' i]"
        ];

        for (const selector of selectors) {
            const elements = document.querySelectorAll(selector);
            for (const element of elements) {
                if (element.closest("#uac-panel") || element.closest("#uac-quiz-root")) continue;
                if (isVisible(element)) return true;
            }
        }

        return false;
    }

    function clearResponseTimers() {
        if (responseCaptureTimer) {
            clearTimeout(responseCaptureTimer);
            responseCaptureTimer = null;
        }

        if (responseTimeoutTimer) {
            clearTimeout(responseTimeoutTimer);
            responseTimeoutTimer = null;
        }
    }

    function clearPendingPractice(reason = "") {
        clearResponseTimers();
        if (pendingPractice && reason) {
            log("Pending Practice cleared:", reason);
        }
        pendingPractice = null;
        responseCheckAttempts = 0;
    }

    function createPracticeRequest(topic) {
        const latestResponse = getLatestModelResponse();

        return {
            id: "uac-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
            topic,
            config: getPromptConfig(),
            baselineElement: latestResponse,
            baselineText: getResponseText(latestResponse),
            generationObserved: false,
            startedAt: Date.now()
        };
    }

    function scheduleResponseCapture() {
        if (!pendingPractice) return;

        if (responseCaptureTimer) {
            clearTimeout(responseCaptureTimer);
        }

        responseCaptureTimer = window.setTimeout(() => {
            responseCaptureTimer = null;
            inspectPracticeResponse();
        }, RESPONSE_STABLE_DELAY);
    }

    function inspectPracticeResponse() {
        if (!pendingPractice) return;

        const elapsed = Date.now() - pendingPractice.startedAt;
        if (elapsed > RESPONSE_MAX_WAIT) {
            setStatus("Gemini Response समय पर प्राप्त नहीं हुआ।", "error");
            clearPendingPractice("response timeout");
            return;
        }

        if (isGeminiGenerating()) {
            pendingPractice.generationObserved = true;
            responseCheckAttempts++;
            responseCaptureTimer = window.setTimeout(() => {
                responseCaptureTimer = null;
                inspectPracticeResponse();
            }, RESPONSE_RECHECK_DELAY);
            return;
        }

        const responseElement = getLatestModelResponse();
        if (!responseElement) {
            responseCaptureTimer = window.setTimeout(() => {
                responseCaptureTimer = null;
                inspectPracticeResponse();
            }, RESPONSE_RECHECK_DELAY);
            return;
        }

        const responseText = getResponseText(responseElement);

        const unchangedBaseline =
            responseElement === pendingPractice.baselineElement &&
            responseText === pendingPractice.baselineText;

        if (
            !responseText ||
            responseText.length < 10 ||
            (!pendingPractice.generationObserved && unchangedBaseline)
        ) {
            responseCaptureTimer = window.setTimeout(() => {
                responseCaptureTimer = null;
                inspectPracticeResponse();
            }, RESPONSE_RECHECK_DELAY);
            return;
        }

        if (responseText.length > RESPONSE_MAX_LENGTH) {
            setStatus("Gemini का उत्तर निर्धारित सीमा से बड़ा है।", "error");
            clearPendingPractice("response too large");
            return;
        }

        // Response stability check
        if (responseText !== pendingPractice.lastObservedText) {
            pendingPractice.lastObservedText = responseText;
            responseCaptureTimer = window.setTimeout(() => {
                responseCaptureTimer = null;
                inspectPracticeResponse();
            }, RESPONSE_STABLE_DELAY);
            return;
        }

        capturePracticeResponse(responseText, responseElement, pendingPractice);
    }

    function capturePracticeResponse(responseText, responseElement, request) {
        if (!request || !pendingPractice) return;
        if (request.id !== pendingPractice.id) return;
        if (lastCapturedRequestId === request.id) return;

        lastCapturedRequestId = request.id;

        const captureData = {
            requestId: request.id,
            topic: request.topic,
            config: { ...request.config },
            capturedAt: new Date().toISOString(),
            responseText,
            responseElementTag: responseElement.tagName
        };

        window.__UAC_GEMINI_LAST_CAPTURE__ = captureData;
        log("PRACTICE RESPONSE CAPTURED", captureData);

        setStatus("Gemini Response Capture हो गया। JSON जाँचा जा रहा है...", "info");
        validateCapturedPracticeResponse(responseText, request);
        clearPendingPractice("response captured");
    }

    // =====================================================
    // 25. VALIDATOR & QUIZ RENDERER INTEGRATION
    // =====================================================

    function validateCapturedPracticeResponse(responseText, request) {
        if (!Validator || typeof Validator.validateQuizResponse !== "function") {
            window.__UAC_GEMINI_LAST_VALIDATION__ = {
                passed: false,
                status: "VALIDATOR_UNAVAILABLE",
                errors: ["validator.js में validateQuizResponse() उपलब्ध नहीं है।"]
            };
            setStatus("Response Capture सफल, लेकिन Validator उपलब्ध नहीं है।", "error");
            return;
        }

        try {
            const result = Validator.validateQuizResponse(responseText, {
                ...request.config,
                count: Number(request.config.quantity),
                quantity: Number(request.config.quantity)
            });

            window.__UAC_GEMINI_LAST_VALIDATION__ = result;
            log("Practice Validation Result:", result);

            if (!result || result.passed !== true) {
                const errors =
                    result && Array.isArray(result.errors)
                        ? result.errors
                        : ["Unknown validation error."];

                logError("Practice JSON Validation Failed:", errors);
                setStatus("Response Capture सफल, लेकिन JSON Validation असफल।", "error");
                return;
            }

            window.__UAC_GEMINI_LAST_QUIZ__ = {
                requestId: request.id,
                topic: request.topic,
                config: { ...request.config },
                questions: result.data,
                questionCount: result.data.length,
                validatedAt: new Date().toISOString()
            };

            log("PRACTICE JSON VALIDATION SUCCESS", result.data);

            setStatus(
                `Response Capture और JSON Validation सफल। ${result.data.length} प्रश्न प्राप्त हुए।`,
                "success"
            );

            // =============================================
            // SEAMLESS QUIZ RENDERER LAUNCH (HARMONIC FLOW)
            // =============================================
            if (globalThis.UACQuizRenderer && typeof globalThis.UACQuizRenderer.render === "function") {
                log("Launching Interactive Quiz via UACQuizRenderer...");
                globalThis.UACQuizRenderer.render({
                    questions: result.data,
                    config: request.config,
                    validation: result
                });
            }

        } catch (error) {
            logError("Practice Validation Exception:", error);

            window.__UAC_GEMINI_LAST_VALIDATION__ = {
                passed: false,
                status: "VALIDATION_EXCEPTION",
                errors: [error.message || String(error)]
            };

            setStatus("JSON Validation के दौरान त्रुटि हुई।", "error");
        }
    }

    // =====================================================
    // 26. SEND PROCESSING
    // =====================================================

    function processSend() {
        if (isProcessingSend) return;
        isProcessingSend = true;

        let delayedSendScheduled = false;

        try {
            const composer = getComposer();
            if (!composer) {
                setStatus("Gemini Composer नहीं मिला।", "error");
                return;
            }

            const userMessage = getComposerText(composer);
            if (!userMessage) {
                setStatus("पहले अपना प्रश्न या Topic लिखिए।", "error");
                return;
            }

            const sendButton = getSendButton();
            if (!sendButton) {
                setStatus("Gemini का Send Button नहीं मिला।", "error");
                return;
            }

            setStatus("Prompt तैयार किया जा रहा है...", "info");
            const generatedPrompt = buildPrompt(userMessage);

            if (typeof generatedPrompt !== "string" || !generatedPrompt.trim()) {
                throw new Error("Generated Prompt खाली है।");
            }

            if (!composer.isConnected) {
                throw new Error("Gemini Composer बदल गया है।");
            }

            const practiceRequest = isQuestionPractice()
                ? createPracticeRequest(userMessage.trim())
                : null;

            const written = writeComposer(composer, generatedPrompt);
            if (!written) {
                throw new Error("Prompt Composer में नहीं डाला जा सका।");
            }

            setStatus("Prompt तैयार है। Gemini को भेजा जा रहा है...", "success");
            delayedSendScheduled = true;

            window.setTimeout(() => {
                try {
                    const currentSendButton = getSendButton();
                    if (!currentSendButton) {
                        setStatus("Gemini का Send Button उपलब्ध नहीं है।", "error");
                        return;
                    }

                    clearPendingPractice("new request started");

                    if (practiceRequest) {
                        pendingPractice = practiceRequest;
                        responseCheckAttempts = 0;

                        responseTimeoutTimer = window.setTimeout(() => {
                            if (pendingPractice && pendingPractice.id === practiceRequest.id) {
                                setStatus("Gemini Response Timeout।", "error");
                                clearPendingPractice("maximum wait time reached");
                            }
                        }, RESPONSE_MAX_WAIT);
                    }

                    bypassNextSend = true;
                    currentSendButton.click();

                    window.setTimeout(() => {
                        bypassNextSend = false;
                    }, 1500);

                    if (practiceRequest) {
                        setStatus("Practice Prompt भेज दिया गया। Gemini के उत्तर की प्रतीक्षा है...", "info");
                        window.setTimeout(scheduleResponseCapture, 900);
                    }
                } catch (error) {
                    bypassNextSend = false;
                    clearPendingPractice("send failed");
                    logError("Programmatic send error:", error);
                    setStatus("Gemini को Prompt भेजने में समस्या हुई।", "error");
                } finally {
                    isProcessingSend = false;
                }
            }, 180);

        } catch (error) {
            logError("Send error:", error);
            setStatus(error.message || "Prompt बनाने में त्रुटि।", "error");
        } finally {
            if (!delayedSendScheduled) {
                isProcessingSend = false;
            }
        }
    }

    // =====================================================
    // 27. SEND BUTTON INTERCEPTION
    // =====================================================

    document.addEventListener(
        "click",
        event => {
            const target = event.target;
            const button = target && target.closest ? target.closest("button") : null;

            if (!button) return;
            if (button.closest("#uac-panel") || button.closest("#uac-quiz-root")) return;
            if (button !== getSendButton()) return;

            if (bypassNextSend) {
                bypassNextSend = false;
                return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();
            processSend();
        },
        true
    );

    // =====================================================
    // 28. ENTER KEY INTERCEPTION
    // =====================================================

    document.addEventListener(
        "keydown",
        event => {
            if (event.key !== "Enter") return;
            if (event.shiftKey) return;
            if (event.isComposing) return;
            if (event.repeat) return;

            const composer = getComposer();
            if (!composer) return;

            if (event.target !== composer && !composer.contains(event.target)) {
                return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();
            processSend();
        },
        true
    );

    // =====================================================
    // 29. FLOATING ICON POSITIONING (STABILIZED & ANCHORED)
    // FIX: Always stays anchored right beside Gemini's Chat Bar
    // Never jumps to the center or top: 50%
    // =====================================================

    function positionToggle(toggleElement) {
        const toggle = toggleElement || document.getElementById("uac-toggle");
        if (!toggle) return;

        const composer = getComposer();
        const iconSize = 30;
        const gap = 12;

        let left, top;

        if (composer) {
            const container = getComposerContainer(composer);
            const targetElement = container || composer;
            const rect = targetElement.getBoundingClientRect();

            // Right side of chat input container
            left = rect.right + gap;

            // Screen boundary check
            if (left + iconSize > window.innerWidth - 10) {
                left = window.innerWidth - iconSize - 12;
            }

            // Vertically center-aligned with the composer input box
            top = rect.top + (rect.height - iconSize) / 2;

            // Clamping
            top = Math.max(10, Math.min(top, window.innerHeight - iconSize - 10));
            left = Math.max(10, Math.min(left, window.innerWidth - iconSize - 10));

            // Cache valid anchor
            lastValidAnchor = { left, top };

        } else if (lastValidAnchor) {
            // Retain last known position if composer is momentarily re-rendering
            left = lastValidAnchor.left;
            top = lastValidAnchor.top;

        } else {
            // Clean bottom-right anchor fallback (NEVER middle/center)
            left = window.innerWidth - iconSize - 24;
            top = window.innerHeight - iconSize - 32;
        }

        toggle.style.position = "fixed";
        toggle.style.left = Math.round(left) + "px";
        toggle.style.top = Math.round(top) + "px";
        toggle.style.right = "auto";
        toggle.style.bottom = "auto";
        toggle.style.transform = "none";
    }

    // =====================================================
    // 30. PANEL POSITIONING
    // =====================================================

    function positionPanel() {
        const panel = document.getElementById("uac-panel");
        const toggle = document.getElementById("uac-toggle");
        if (!panel || !toggle) return;

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const iconRect = toggle.getBoundingClientRect();

        let panelWidth;
        if (viewportWidth <= 420) {
            panelWidth = viewportWidth - 16;
        } else if (viewportWidth <= 760) {
            panelWidth = Math.min(620, viewportWidth - 20);
        } else {
            panelWidth = Math.min(900, viewportWidth - 24);
        }

        const maxHeight = Math.min(
            viewportWidth <= 420 ? viewportHeight * 0.78 : viewportHeight * 0.82,
            650
        );

        panel.style.width = Math.max(0, panelWidth) + "px";
        panel.style.maxWidth = panelWidth + "px";
        panel.style.maxHeight = maxHeight + "px";

        const panelRect = panel.getBoundingClientRect();
        const actualWidth = panelRect.width || panelWidth;
        const actualHeight = panelRect.height || maxHeight;

        let left = iconRect.right + 10;
        if (left + actualWidth > viewportWidth - 8) {
            left = iconRect.left - actualWidth - 10;
        }
        if (left < 8) {
            left = viewportWidth - actualWidth - 8;
        }
        left = Math.max(8, Math.min(left, viewportWidth - actualWidth - 8));

        let top = iconRect.bottom - actualHeight;
        top = Math.max(8, Math.min(top, viewportHeight - actualHeight - 8));

        panel.style.position = "fixed";
        panel.style.left = Math.round(left) + "px";
        panel.style.top = Math.round(top) + "px";
        panel.style.right = "auto";
        panel.style.bottom = "auto";
    }

    // =====================================================
    // 31. POSITION UPDATE SCHEDULER
    // =====================================================

    function schedulePositionUpdate() {
        if (positionFrame) {
            cancelAnimationFrame(positionFrame);
        }

        positionFrame = requestAnimationFrame(() => {
            positionFrame = 0;
            positionToggle();

            const panel = document.getElementById("uac-panel");
            if (panel && !panel.classList.contains("uac-hidden")) {
                positionPanel();
            }
        });
    }

    // =====================================================
    // 32. BACKGROUND CONNECTION
    // =====================================================

    function connectBackground() {
        if (
            typeof chrome === "undefined" ||
            !chrome.runtime ||
            typeof chrome.runtime.sendMessage !== "function"
        ) {
            log("Background connection उपलब्ध नहीं है।");
            return;
        }

        try {
            chrome.runtime.sendMessage({ action: "UAC_PING" }, response => {
                const error = chrome.runtime.lastError;
                if (error) {
                    log("Background connection error:", error.message);
                    return;
                }
                log("Background connection:", response);
            });
        } catch (error) {
            logError("Background connection failed:", error);
        }
    }

    // =====================================================
    // 33. DEPENDENCY CHECK
    // =====================================================

    function checkModeSynchronization() {
        if (!Engine || !Engine.DOMAINS) return false;

        let synchronized = true;

        LEARNING_MODES.forEach(mode => {
            if (mode.value === "question-practice") return;

            const engineDomain = getDomain(mode.value);
            if (!engineDomain || engineDomain.practice) {
                synchronized = false;
                logError("MODE SYNC ERROR: Prompt Engine domain missing:", mode.value);
                return;
            }

            mode.submodes.forEach(submode => {
                if (!isEngineSubmodeAvailable(mode.value, submode)) {
                    synchronized = false;
                    logError("MODE SYNC ERROR: Prompt Engine submode or Question Intelligence profile missing:", mode.value, submode);
                }
            });
        });

        Object.entries(PRACTICE_MODES).forEach(([name, mapping]) => {
            const engineMapping = Engine.PRACTICE_MODES?.[name];
            if (
                !QuestionIntelligence?.hasProfile("question-practice", name) ||
                (engineMapping && engineMapping.domain !== mapping.domain)
            ) {
                synchronized = false;
                logError("PRACTICE / INTELLIGENCE SYNC ERROR:", name, mapping.domain, engineMapping?.domain || "missing");
            }
        });

        if (synchronized) {
            log("Learning Mode, Submode और Practice mapping synchronization verified.");
        }

        return synchronized;
    }

    function checkDependencies() {
        if (!QuestionIntelligence || typeof QuestionIntelligence.createContext !== "function") {
            logError("ERROR: question_intelligence_engine.js नहीं मिला या initialize नहीं हुआ।");
            return false;
        }

        if (!Engine) {
            logError("ERROR: prompt_engine.js नहीं मिला।");
            return false;
        }

        if (!Engine.DOMAINS) {
            logError("ERROR: Prompt Engine में DOMAINS उपलब्ध नहीं हैं।");
            return false;
        }

        if (!Validator) {
            logError("WARNING: validator.js नहीं मिला।");
        } else if (typeof Validator.validateQuizResponse !== "function") {
            logError("WARNING: Validator में validateQuizResponse() नहीं मिला।");
        }

        if (!QuizRenderer) {
            log("INFO: quiz_renderer.js लोड हो रहा है...");
        }

        if (!QuestionPractice) {
            log("INFO: question_cues_practice.js लोड हो रहा है...");
        }

        ["quick", "deep", "image", "revision", "creator", "conceptual", "standard"].forEach(key => {
            if (!getDomain(key)) {
                log("WARNING: Prompt Engine Domain उपलब्ध नहीं:", key);
            }
        });

        checkModeSynchronization();
        return true;
    }

    // =====================================================
    // 34. INITIALIZATION
    // =====================================================

    async function initialize() {
        if (!document.body) {
            document.addEventListener("DOMContentLoaded", initialize, { once: true });
            return;
        }

        log("Gemini Content Script Loaded - UAC UI v3.1");

        if (!checkDependencies()) return;

        try {
            await loadConfig();
        } catch (error) {
            logError("Configuration load error:", error);
            config = { ...DEFAULT_CONFIG };
        }

        createPanel();
        renderAll();
        positionToggle();
        connectBackground();

        window.addEventListener("resize", schedulePositionUpdate, { passive: true });
        window.addEventListener("scroll", schedulePositionUpdate, { passive: true, capture: true });

        mutationObserver = new MutationObserver(() => {
            schedulePositionUpdate();
            if (pendingPractice) {
                scheduleResponseCapture();
            }
        });

        mutationObserver.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ["class", "aria-label", "disabled", "aria-disabled"]
        });

        log("UAC UI v3.1 initialized.");
        log("Configuration Persistence initialized.");
        log("Practice Response Capture & Quiz Renderer integration active.");
    }

    // =====================================================
    // 35. START
    // =====================================================

    initialize();

})();


























































