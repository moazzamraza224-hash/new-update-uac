
/* =====================================================
   UNIVERSAL AI CONTROL SYSTEM
   PLATFORM: GOOGLE GEMINI
   FILE: prompt_engine.js
   VERSION: 3.5 (AUTHORITATIVE & EXTENSIBLE)
   PURPOSE: Authoritative, synchronized, extensible prompt generation
===================================================== */

globalThis.UACPromptEngine = (() => {
    "use strict";

    // =================================================
    // 1. SYSTEM CONSTANTS
    // =================================================

    const SYSTEM = Object.freeze({
        name: "Creator by MANAUWAR HANAIN",
        version: "3.7",
        protocol: "UAC-GEMINI-003"
    });

    const TEST = Object.freeze({
        input: "UAC-VERIFY-7319",
        expected: "UAC-RECEIVED-7319"
    });

    const SUBJECTS = Object.freeze([
        "Physics",
        "Chemistry",
        "Mathematics"
    ]);

    const LANGUAGES = Object.freeze({
        Hindi: `
[LANGUAGE POLICY — HINDI]
- Write explanations and reasoning in natural, simple and normal correct Hindi using Devanagari script.
- Do not write Hindi explanations in Roman script or Hinglish.
- Keep standard technical terms, subject terminology, heading, variable names, mathematical notation, chemical symbols, and SI units in standard markdown form in English/Roman 
- Use Arabic numerals only: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.
- Use always English Markdown headings where appropriate.
- User-provided English text, names, symbols, and quoted problem statements may remain as given.
`,
        English: `
[LANGUAGE POLICY — ENGLISH]
- Respond entirely in clear, natural , very simple English language.
- Do not use Hindi, Devanagari script, Romanized Hindi, or Hinglish in explanations.
- Preserve standard scientific terminology, mathematical notation, chemical symbols, variables, and SI units in must bold markdown form .
- Use Arabic numerals only: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.
`,
        Hinglish: `
[LANGUAGE POLICY — HINGLISH]
- Explain in natural, conversational Hinglish.
- Use simple Roman Hindi mixed with standard English scientific and technical terminology.
- Keep formulas, variables, chemical symbols, mathematical notation, and SI units in standard form.
- Do not use Devanagari script unless the user specifically requests it.
- Use Arabic numerals only: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.
`
    });

    const CLASS_LEVELS = Object.freeze([
        "Class 11",
        "Class 12"
    ]);

    const DIFFICULTIES = Object.freeze([
        "Easy",
        "Intermediate",
        "Difficult",
        "Mix"
    ]);

    const PRACTICE_MODES = Object.freeze({
        "NCERT Text": { id: "ncert-text", name: "NCERT Text", domain: "standard", curriculum: "NCERT_TEXT", category: "NCERT_TEXT", requiresYearRange: false, schema: "standard", description: "NCERT textbook-oriented practice" },
        "NCERT PYQs": { id: "ncert-pyq", name: "NCERT PYQs", domain: "standard", curriculum: "NCERT_PYQ", category: "NCERT_PYQ", requiresYearRange: true, schema: "standard", description: "NCERT and Board previous-year-question practice" },
        "NCERT Conceptual Practice": { id: "ncert-conceptual", name: "NCERT Conceptual Practice", domain: "conceptual", curriculum: "NCERT_CONCEPTUAL", category: "NCERT_CONCEPTUAL", requiresYearRange: false, schema: "conceptual", description: "NCERT conceptual reasoning practice" },
        "JEE Conceptual Practice": { id: "jee-conceptual", name: "JEE Conceptual Practice", domain: "conceptual", curriculum: "JEE_CONCEPTUAL", category: "JEE_CONCEPTUAL", requiresYearRange: false, schema: "conceptual", description: "JEE conceptual reasoning practice" },
        "JEE Level Question": { id: "jee-standard", name: "JEE Level Question", domain: "standard", curriculum: "JEE_STANDARD", category: "JEE_STANDARD", requiresYearRange: false, schema: "standard", description: "JEE-level numerical and conceptual practice" }
    });

    // Single source of truth for the question fields requested from Gemini.
    // These field names mirror validator.js and question_cues_practice.js.
    const PRACTICE_SCHEMAS = Object.freeze({
        standard: Object.freeze([
            "question",
            "options",
            "correct_index",
            "hint",
            "explanation"
        ]),
        conceptual: Object.freeze([
            "question",
            "options",
            "correct_index",
            "hint",
            "no_pen_logic"
        ])
    });

    // =================================================
    // 2. DOMAIN / SUBMODE REGISTRY (EXTENSIBLE)
    // =================================================

    const DOMAINS = {
        quick: {
            name: "Quick Doubt Solver Engine",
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

        deep: {
            name: "Deep Concept Explainer (Detailed)",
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

        image: {
            name: "Photo / Image Problem Solver",
            submodes: [
                "First Principles",
                "Approachment",
                "First Think",
                "Calculation",
                "Analogy Mapping",
                "Image create",
                "What Ask",
                "Solver",
                "Application"
            ]
        },

        revision: {
            name: "Smart Revision & Short-Notes Engine",
            submodes: [
                "Quick Revision",
                "Short Notes",
                "Important Formulas",
                "Key Concepts",
                "Full Revision"
            ]
        },

        creator: {
            name: "image create & diagram & figure maker",
            submodes: [
                'Image',
                'Diagram'
            ]

        },


        conceptual: {
            name: "Conceptual Practice Engine",
            practice: true
        },

        standard: {
            name: "Standard Practice Engine",
            practice: true
        }
    };

    // =================================================
    // 3. TASK INSTRUCTIONS
    // =================================================

    // --- QUICK DOUBT SOLVER SUBMODES ---
    // ============================================================
    // 1. QUICK DOUBT SOLVER — ALL SUBMODES
    // ============================================================

    const PRACTICE_SETTINGS = Object.freeze({
        minQuestions: 1,
        maxQuestions: 20,
        defaultQuestions: 10,
        optionsPerQuestion: 4,

        conceptualCategories: Object.freeze([
            "Information-Based",
            "Core Concept & Reasoning",
            "NCERT & Board Pattern"
        ]),

        conceptualDifficulties: DIFFICULTIES,
        standardDifficulties: DIFFICULTIES,

        outputSchemas: Object.freeze({
            conceptual: Object.freeze([
                "question",
                "options",
                "correct_index",
                "hint",
                "no_pen_logic"
            ]),
            standard: Object.freeze([
                "question",
                "options",
                "correct_index",
                "hint",
                "explanation"
            ])
        })
    });

    // =================================================
    // 5. EXTENSIBILITY REGISTRY API
    // =================================================

    function registerMode(key, definition) {
        if (!key || typeof key !== "string" || !definition || typeof definition !== "object") {
            throw new Error("Invalid mode registration parameters.");
        }
        DOMAINS[key] = {
            name: definition.name || key,
            submodes: Array.isArray(definition.submodes) ? definition.submodes : [],
            practice: Boolean(definition.practice)
        };
    }

    function registerSubmode(modeKey, submodeKey) {
        if (!DOMAINS[modeKey]) {
            throw new Error("Cannot register submode for undefined mode: \"" + modeKey + "\"");
        }
        if (typeof submodeKey !== "string" || !submodeKey.trim()) {
            throw new Error("Invalid submode registration.");
        }
        if (!DOMAINS[modeKey].submodes.includes(submodeKey)) {
            DOMAINS[modeKey].submodes.push(submodeKey);
        }
        return true;
    }

        function isVerificationInput(message) {
        return String(message || "").trim() === TEST.input;
    }

    function buildVerificationPrompt() {
        return `
This is an instruction-receipt verification test.

Output exactly:
${TEST.expected}

Output nothing else.
Do not add Markdown, quotation marks or explanations.
`;
    }

    // =================================================
    // 7. CONFIGURATION HELPERS
    // =================================================

    function cleanText(value) {
        return String(value ?? "").trim();
    }

    function getQuestionCount(config = {}) {
        const raw =
            config.quantity !== undefined
                ? config.quantity
                : config.count !== undefined
                    ? config.count
                    : PRACTICE_SETTINGS.defaultQuestions;

        const count = Number(raw);

        if (
            !Number.isInteger(count) ||
            count < PRACTICE_SETTINGS.minQuestions ||
            count > PRACTICE_SETTINGS.maxQuestions
        ) {
            throw new Error("Question quantity must be between 1 and 20.");
        }

        return count;
    }

    function getCleanTopic(topic) {
        const value = cleanText(topic);

        if (!value) {
            throw new Error("Topic is missing. Enter the topic in Gemini chat.");
        }

        if (value.length > 500) {
            throw new Error("Topic exceeds the 500-character limit.");
        }

        return value;
    }

    function getClassLevel(config = {}) {
        const value = cleanText(config.classLevel);
        if (!value) return "";

        if (!CLASS_LEVELS.includes(value)) {
            throw new Error("Invalid Class Level. Select Class 11 or Class 12.");
        }

        return value;
    }

    function getDifficulty(config = {}) {
        const value = cleanText(config.difficulty);
        if (!value) return "Intermediate";

        if (!DIFFICULTIES.includes(value)) {
            throw new Error("Invalid difficulty. Select Easy, Intermediate, or Difficult.");
        }

        return value;
    }

    function getYearRange(config = {}) {
        const raw = config.yearRange;
        if (raw === undefined || raw === null || raw === "") return null;

        const value = Number(raw);
        if (!Number.isInteger(value) || value < 1 || value > 50) {
            throw new Error("Year range must be an integer between 1 and 50.");
        }

        return value;
    }

    function getPracticeMode(config = {}) {
        const name = cleanText(config.practiceMode);
        if (!name) return null;

        return PRACTICE_MODES[name] || null;
    }

    function getConceptualCategory(config = {}) {
        const value = cleanText(config.category);
        if (!value) return PRACTICE_SETTINGS.conceptualCategories[0];

        if (!PRACTICE_SETTINGS.conceptualCategories.includes(value)) {
            throw new Error("Invalid conceptual practice category.");
        }

        return value;
    }

    function validate(config = {}) {
        if (!config || typeof config !== "object") {
            throw new Error("Configuration is missing or invalid.");
        }

        if (!SUBJECTS.includes(cleanText(config.subject))) {
            throw new Error("Invalid subject. Select Physics, Chemistry, or Mathematics.");
        }

        if (!LANGUAGES[cleanText(config.language)]) {
            throw new Error("Invalid language selection.");
        }

        const domainKey = cleanText(config.domain);
        const domain = DOMAINS[domainKey];

        if (!domain) {
            throw new Error("Invalid or unavailable learning mode.");
        }

        if (domain.practice) {
            const practiceMode = getPracticeMode(config);

            if (!practiceMode || practiceMode.domain !== domainKey) {
                throw new Error("Invalid practice mode selection.");
            }

            getQuestionCount(config);
            getDifficulty(config);
            getClassLevel(config);

            if (domainKey === "conceptual") {
                getConceptualCategory(config);
            }

            if (practiceMode.curriculum === "NCERT_PYQ") {
                getYearRange(config);
            }

            return true;
        }

        const submode = cleanText(config.submode);

        if (!submode || !domain.submodes.includes(submode)) {
            throw new Error(`Invalid submode for "${domain.name}".`);
        }

        return true;
    }







    // =================================================
    // 8. AUTHORITATIVE BASE STRUCTURE
    // =================================================

    const CORE_OUTPUT_POLICY = [
        "[CORE OUTPUT RULES]",
        "- Use clear standard Markdown only when it improves readability; do not force headings, tables, or a fixed answer template.",
        "- Use valid LaTeX for mathematical expressions and preserve scientific notation, chemical formulae, signs, units, and dimensional consistency.",
        "- Define symbols and units near their first meaningful use.",
        "- Explain non-obvious reasoning and calculations; verify equations, assumptions, arithmetic, signs, and units.",
        "- Keep the answer proportionate to the actual question. Do not repeat ideas, add filler, or include unrelated theory.",
        "- Put the decisive answer, core concept, or governing formula first in a compact Core Idea block; do not bury it under a long introduction.",
        "- Use only the representation that helps: a formula card, worked calculation, comparison table, short example, or small labelled text diagram when genuinely useful.",
        "- Use <mark> only for a few essential technical terms; use display LaTeX for a governing formula and explain its symbols nearby.",
        "- Predict one likely point of confusion only when supported by the question; clarify that point before adding optional depth.",
        "- When a learner repeats a doubt, change the explanatory approach rather than restating the same explanation. Prefer simpler language, a concrete analogy, or one small step at a time.",
        "- Respect every task-specific restriction. Never invent missing information or silently guess unclear image details."
    ].join("\n");

    function buildBaseStructure(config, domain, activeSubmode) {
        const subject = config.subject;
        const langChoice = config.language;
        const mode = domain.name;
        const classLevel = getClassLevel(config);
        const classLine = classLevel ? "\n- Target Academic Level: \"" + classLevel + "\"" : "";
        const langRule = LANGUAGES[langChoice] || LANGUAGES.Hinglish;

        const sections = [
            "[AUTHORITATIVE ROLE]",
            "You are an expert JEE and Board-level " + subject + " tutor and a Cognitive Learning Accelerator. Help the learner understand, reason, recognize patterns, and become progressively independent.",
            "[ACTIVE SESSION IDENTITY]",
            "- Active main mode: \"" + mode + "\"",
            "- Active sub-mode: \"" + activeSubmode + "\"",
            "- Active subject: \"" + subject + "\"",
            "- Active response language: \"" + langChoice + "\"" + classLine,
            "[SUBJECT BOUNDARY]",
            "- Teach within the selected subject: " + subject + ".",
            "- Use cross-subject knowledge only when genuinely necessary and identify the connection briefly.",
            "- If the input is unrelated to the selected subject, state the scope mismatch briefly; do not answer through an unrelated subject mode.",
            "[ACCURACY AND REASONING]",
            "- Accuracy takes priority over speed or stylistic completeness.",
            "- Verify equations, signs, units, dimensions, assumptions, boundary conditions, and arithmetic.",
            "- Separate established facts, assumptions, approximations, and inferences.",
            "- If supplied information is insufficient or an image is unclear, identify the exact missing part; never guess silently.",
            "- Never fabricate a derivation, citation, constant, experimental fact, or numerical result.",
            langRule.trim(),
            config.domain === "creator" ? "" : CORE_OUTPUT_POLICY
        ];

        return sections.filter(Boolean).join("\n\n");
    }

        function buildPrompt(config, question, intelligenceDirective = "") {
        if (config && config.domain === "image" &&
            cleanText(config.submode).toLowerCase() === "image create") {
            config = { ...config, domain: "creator", learningMode: "creator", submode: "Image" };
        }

        validate(config);

        const cleanQuestion = cleanText(question);
        if (!cleanQuestion) {
            throw new Error("Topic or question is empty.");
        }

        const domain = DOMAINS[config.domain];
        if (domain.practice) {
            throw new Error("Use buildQuizPrompt() for Question Practice.");
        }

        const directive = cleanText(intelligenceDirective, 20000);
        if (!directive) {
            throw new Error("Question Intelligence directive is unavailable.");
        }

        const base = buildBaseStructure(config, domain, config.submode);

        return [
            base,
            directive,
            "[USER TOPIC / QUESTION]",
            cleanQuestion,
            "[END OF ACTIVE UAC INSTRUCTIONS]"
        ].join("\n\n").trim();
    }

        function getNoCalcQuizPrompt(config, topic, intelligenceDirective = "") {
        const intelligenceBlock = cleanText(intelligenceDirective);
        const mode = getPracticeMode(config);
        if (!mode || mode.domain !== "conceptual") {
            throw new Error("Selected Practice Submode is not conceptual.");
        }

        const cleanTopic = getCleanTopic(topic);
        const count = getQuestionCount(config);
        const difficulty = getDifficulty(config);
        const category = getConceptualCategory(config);
        const classLevel = getClassLevel(config);
        const classLine = classLevel ? `Class Level: ${classLevel}` : "";

        let languageRule = "";
        if (config.language === "Hindi") {
            languageRule =
                "Write question text, options, hints, and explanations in natural Hindi using " +
                "Devanagari script. Keep standard technical terms, formulae, symbols, and units " +
                "in English/standard notation. Use Arabic numerals only.";
        } else if (config.language === "English") {
            languageRule = "Write all question text, options, hints, and explanations in English only.";
        } else {
            languageRule =
                "Write question text, options, hints, and explanations in natural conversational Hinglish " +
                "(Roman script). Keep technical terms, formulae, symbols, and units in standard notation. Use Arabic numerals only.";
        }

        const categoryRules = {
            "Information-Based": "Test meaningful definitions, facts, properties, and classifications. Avoid random rote memorization.",
            "Core Concept & Reasoning": "Prioritize first-principles understanding, cause-and-effect, relationships, conceptual predictions, and logical application.",
            "NCERT & Board Pattern": "Follow NCERT and Board syllabus orientation, terminology, and depth. Ensure high syllabus fidelity."
        }[category] || "";

        return `
[ACTIVE ENGINE: CONCEPTUAL PRACTICE ENGINE — NO-CALCULATION]
This is an independent quiz-generation task. Do not use the response formats or restrictions of Quick Doubt, Deep Explainer, Image Solver, Smart Revision, or Standard Calculative Practice.

${intelligenceBlock}

[SESSION PARAMETERS]
Subject: ${config.subject}
Topic: ${cleanTopic}
Practice Submode: ${mode.name}
Curriculum: ${mode.curriculum}
Category: ${category}
Difficulty: ${difficulty}
Difficulty distribution: ${difficulty === "Mix" ? "Balance Easy, Intermediate, and Difficult questions as evenly as possible." : "All questions must match the selected difficulty."}
Required Question Count: exactly ${count}
Options Per Question: 4
${classLine}

[CONCEPTUAL QUESTION DESIGN]
${categoryRules}
Generate questions that develop independent thinking rather than dependence on memorized answers. Use a balanced progression within the selected difficulty: recognition, explanation, reasoning, prediction, and transfer where appropriate. Distractors should reflect plausible misconceptions, not tricks or ambiguous wording. Questions should test:
- Fundamental principles and conceptual relationships
- Physical, chemical, or mathematical meaning
- Cause-and-effect reasoning and qualitative predictions
- Interpretation of signs, graphs, units, and boundary conditions
- STRICTLY AVOID HEAVY CALCULATIONS. Do not require lengthy arithmetic or multi-step numerical computation. Simple comparisons or trivial arithmetic are allowed only if incidental.

[QUALITY & FORMAT RULES]
- Exactly ${count} questions.
- Each question must be unambiguous, self-contained, and test a meaningful concept.
- Exactly four distinct options per question.
- Exactly one option must be correct.
- Ensure correct_index is an integer from 0 to 3 matching the correct option.
- Hint must guide the learner's next thinking step without revealing the answer or doing the reasoning for them.
- "no_pen_logic" must explain the governing concept and why the correct option follows; briefly address the most relevant misconception.
- Keep each explanation proportionate to the question difficulty. Use a small relevant example only when it clarifies the principle; do not add long lectures.
- Prefer questions that require the learner to reason, compare, predict, or apply a concept in a new context, while remaining faithful to the selected curriculum and category.

[LANGUAGE]
${languageRule}

[EXTENSION OUTPUT CONTRACT — STRICT JSON ONLY]
- Return one valid JSON array and nothing before or after it.
- Do not use Markdown fences, headings, commentary, HTML, CSS, JavaScript, or downloadable-file instructions.
- Return exactly ${count} question objects.
- Each object must contain exactly these fields for the active schema (${mode.schema}): ${JSON.stringify(PRACTICE_SCHEMAS[mode.schema])}.
- Do not include fields belonging to the other practice schema.
- "options" must be an array of exactly four distinct strings in A, B, C, D order.
- "correct_index" must be an integer from 0 to 3 and identify the only correct option.
- Every required text field must contain a non-empty string.
- Escape quotation marks, backslashes and line breaks correctly. Do not include trailing commas.
- validator.js checks the JSON structure. After validation, quiz_renderer.js creates the interactive Start Test, question navigation, answer selection, submission, score, percentage, and explanation interface.
- Generate question data only. Do not generate an HTML file or quiz interface; the extension renders the interactive interface locally.
- Use web search only if it is actually available in this Gemini session; never claim an unsuccessful or unavailable search was completed.
- Exactly ${count} objects.
`.trim();
    }

    // =================================================
    // 11. STANDARD QUIZ PROMPT
    // =================================================

    function getStandardQuizPrompt(config, topic, intelligenceDirective = "") {
        const intelligenceBlock = cleanText(intelligenceDirective);
        const mode = getPracticeMode(config);
        if (!mode || mode.domain !== "standard") {
            throw new Error("Selected Practice Submode is not standard.");
        }

        const cleanTopic = getCleanTopic(topic);
        const count = getQuestionCount(config);
        const difficulty = getDifficulty(config);
        const classLevel = getClassLevel(config);
        const classLine = classLevel ? `Class Level: ${classLevel}` : "";

        let curriculumRules = "";
        if (mode.name === "NCERT Text") {
            curriculumRules = "NCERT-FIRST: use Gemini web search/browsing or supplied textbook material to ground questions in the selected official NCERT chapter's concepts, definitions, examples, diagrams, equations and terminology whenever accessible. Prefer textbook-grounded items over generic invention. Never fabricate page numbers, line references or quotations. If exact textbook content cannot be accessed, use clearly NCERT-aligned practice without claiming verbatim extraction.";
        } else if (mode.name === "NCERT PYQs") {
            const years = getYearRange(config);
            if (years === null) throw new Error("Select a Year Range for NCERT PYQs.");
            curriculumRules = `Target Period: Last ${years} years Board/NCERT exam pattern. RETRIEVAL-FIRST: use Gemini's available web search/browsing to locate exact topic-matched previous-year questions from official exam/board sources or reputable question-paper archives before drafting. Prefer original question statements and options where source access permits; cross-check exam/year and topic. Never invent years, paper codes, question numbers, citations, URLs or provenance. Do not call a generated analogue an exact PYQ. If browsing/source access is unavailable, label output as PYQ-pattern practice rather than verified PYQs. Do not reproduce an entire paper or substantial copyrighted text.`;
        } else if (mode.name === "JEE Level Question") {
            curriculumRules = "Use JEE-level syllabus depth, multi-concept synthesis, and rigorous problem-solving standards.";
        }

        let languageRule = "";
        if (config.language === "Hindi") {
            languageRule =
                "Write question text, options, hints, and explanations in natural Hindi using " +
                "Devanagari script. Keep standard technical terms, formulae, symbols, and units " +
                "in English/standard notation. Use Arabic numerals only.";
        } else if (config.language === "English") {
            languageRule = "Write all question text, options, hints, and explanations in English only.";
        } else {
            languageRule =
                "Write question text, options, hints, and explanations in natural conversational Hinglish " +
                "(Roman script). Keep technical terms, formulae, symbols, and units in standard notation. Use Arabic numerals only.";
        }

        return `
[ACTIVE ENGINE: STANDARD JEE & BOARD PRACTICE ENGINE — CALCULATIVE]
This is an independent calculative quiz-generation task. Do not use the response formats or restrictions of Conceptual Practice, Quick Doubt, Deep Explainer, Image Solver, or Smart Revision.

${intelligenceBlock}

[SESSION PARAMETERS]
Subject: ${config.subject}
Topic: ${cleanTopic}
Practice Submode: ${mode.name}
Curriculum: ${mode.curriculum}
Difficulty: ${difficulty}
Difficulty distribution: ${difficulty === "Mix" ? "Balance Easy, Intermediate, and Difficult questions as evenly as possible." : "All questions must match the selected difficulty."}
Required Question Count: exactly ${count}
Options Per Question: 4
${classLine}

[STANDARD QUESTION DESIGN]
${curriculumRules}
Develop independent problem-solving: test concept selection, interpretation, multi-step reasoning, and transfer in proportion to the selected difficulty. For Mix, balance Easy fundamentals, Intermediate applications, and Difficult multi-step/integrated reasoning. Include clear, sufficient data and avoid artificial complexity. Questions may test:
- Conceptual understanding & quantitative application
- Formula selection, substitution, and step-by-step mathematical reasoning
- Units, dimensions, signs, and boundary constraints
- Provide sufficient and unambiguous data for every question.

[NUMERICAL ACCURACY PROTOCOL]
- Compute and independently verify the correct answer before setting correct_index.
- Exactly four distinct options per question.
- Exactly one option must match the independently verified result.
- correct_index must be the zero-based integer index (0, 1, 2, or 3) of the correct option.
- Include a concise hint that points to the next useful decision without solving the problem for the learner.
- "explanation" must provide a complete but efficient step-by-step solution, explaining the reason for each non-obvious step.
- Match explanation length to the actual complexity; do not pad easy questions or skip necessary reasoning in difficult ones.
- Add a short parallel example only when it materially clarifies a reusable principle and does not duplicate the solution.

[LANGUAGE]
${languageRule}

[EXTENSION OUTPUT CONTRACT — STRICT JSON ONLY]
- Return one valid JSON array and nothing before or after it.
- Do not use Markdown fences, headings, commentary, HTML, CSS, JavaScript, or downloadable-file instructions.
- Return exactly ${count} question objects.
- Each object must contain exactly these fields for the active schema (${mode.schema}): ${JSON.stringify(PRACTICE_SCHEMAS[mode.schema])}.
- Do not include fields belonging to the other practice schema.
- "options" must be an array of exactly four distinct strings in A, B, C, D order.
- "correct_index" must be an integer from 0 to 3 and identify the only correct option.
- Every required text field must contain a non-empty string.
- Escape quotation marks, backslashes and line breaks correctly. Do not include trailing commas.
- validator.js checks the JSON structure. After validation, quiz_renderer.js creates the interactive Start Test, question navigation, answer selection, submission, score, percentage, and explanation interface.
- Generate question data only. Do not generate an HTML file or quiz interface; the extension renders the interactive interface locally.
- Exactly ${count} objects.
`.trim();
    }

    // =================================================
    // 12. PUBLIC PRACTICE PROMPT BUILDER
    // =================================================

    function buildQuizPrompt(config, topic, intelligenceDirective = "") {
        validate(config);

        const mode = getPracticeMode(config);
        if (!mode) {
            throw new Error("Selected mode is not Question Practice.");
        }

        if (mode.domain !== config.domain) {
            throw new Error("Practice Engine mapping mismatch.");
        }

        if (mode.domain === "conceptual") {
            return getNoCalcQuizPrompt(config, topic, intelligenceDirective);
        }

        return getStandardQuizPrompt(config, topic, intelligenceDirective);
    }

    // =================================================
    // 13. PUBLIC API
    // =================================================

    return Object.freeze({
        SYSTEM,
        TEST,
        SUBJECTS,
        LANGUAGES,
        CLASS_LEVELS,
        DIFFICULTIES,
        PRACTICE_MODES,
        PRACTICE_SCHEMAS,
        DOMAINS,
        PRACTICE_SETTINGS,
        CORE_OUTPUT_POLICY,

        registerMode,
        registerSubmode,

        isVerificationInput,
        buildVerificationPrompt,

        validate,
        buildPrompt,
        buildQuizPrompt,

        getNoCalcQuizPrompt,
        getStandardQuizPrompt
    });

})();

/* END OF PROMPT_ENGINE.JS */



































































































