






"use strict";

/* =====================================================
   UNIVERSAL AI CONTROL SYSTEM
   PLATFORM: GOOGLE GEMINI
   FILE: question_cues_practice.js
   VERSION: 3.5.0 (SYNCHRONIZED CONTRACT & NORMALIZER)

   RESPONSIBILITY:
   - Question Practice configuration contract
   - Practice mode normalization
   - Question schema definitions
   - Shared practice constants & boundaries

   DOES NOT:
   - Generate prompts (handled by prompt_engine.js)
   - Parse Gemini responses (handled by validator.js)
   - Render quiz UI (handled by quiz_renderer.js)
===================================================== */

(() => {
    if (globalThis.UACQuestionPractice) {
        console.warn("[UAC] Question Practice module already initialized.");
        return;
    }

    const VERSION = "3.5.0";

    const LIMITS = Object.freeze({
        MIN_QUESTIONS: 1,
        MAX_QUESTIONS: 20,
        DEFAULT_QUESTIONS: 10,
        MIN_YEAR_RANGE: 1,
        MAX_YEAR_RANGE: 50,
        MIN_TOPIC_LENGTH: 1,
        MAX_TOPIC_LENGTH: 500
    });

    const DOMAINS = Object.freeze({
        CONCEPTUAL: "conceptual",
        STANDARD: "standard"
    });

    const MODES = Object.freeze({
        NCERT_TEXT: "NCERT Text",
        NCERT_PYQS: "NCERT PYQs",
        NCERT_CONCEPTUAL: "NCERT Conceptual Practice",
        JEE_CONCEPTUAL: "JEE Conceptual Practice",
        JEE_STANDARD: "JEE Level Question",
        MIXED: "Mixed Questions"
    });

    const MODE_DEFINITIONS = Object.freeze({
        [MODES.NCERT_TEXT]: Object.freeze({
            id: "ncert-text",
            domain: DOMAINS.STANDARD,
            category: "NCERT_TEXT",
            requiresYearRange: false,
            schema: "standard"
        }),

        [MODES.NCERT_PYQS]: Object.freeze({
            id: "ncert-pyq",
            domain: DOMAINS.STANDARD,
            category: "NCERT_PYQ",
            requiresYearRange: true,
            schema: "standard"
        }),

        [MODES.NCERT_CONCEPTUAL]: Object.freeze({
            id: "ncert-conceptual",
            domain: DOMAINS.CONCEPTUAL,
            category: "NCERT_CONCEPTUAL",
            requiresYearRange: false,
            schema: "conceptual"
        }),

        [MODES.JEE_CONCEPTUAL]: Object.freeze({
            id: "jee-conceptual",
            domain: DOMAINS.CONCEPTUAL,
            category: "JEE_CONCEPTUAL",
            requiresYearRange: false,
            schema: "conceptual"
        }),

        [MODES.JEE_STANDARD]: Object.freeze({
            id: "jee-standard",
            domain: DOMAINS.STANDARD,
            category: "JEE_STANDARD",
            requiresYearRange: false,
            schema: "standard"
        }),

        [MODES.MIXED]: Object.freeze({
            id: "mixed-questions",
            domain: DOMAINS.STANDARD,
            category: "MIXED",
            requiresYearRange: false,
            schema: "standard"
        })
    });

    const CONCEPTUAL_CATEGORIES = Object.freeze([
        "Information-Based",
        "Core Concept & Reasoning",
        "NCERT & Board Pattern"
    ]);

    const QUESTION_SCHEMAS = Object.freeze({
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

    function isPlainObject(value) {
        if (value === null || typeof value !== "object" || Array.isArray(value)) {
            return false;
        }
        const prototype = Object.getPrototypeOf(value);
        return prototype === Object.prototype || prototype === null;
    }

    function clampInteger(value, min, max, fallback) {
        const number = Number(value);
        if (!Number.isFinite(number)) return fallback;
        return Math.min(max, Math.max(min, Math.trunc(number)));
    }

    function normalizeText(value, maxLength = LIMITS.MAX_TOPIC_LENGTH) {
        if (typeof value !== "string") return "";
        return value.trim().slice(0, maxLength);
    }

    function resolveMode(value) {
        if (typeof value !== "string") return null;

        const normalized = value
            .trim()
            .toLowerCase()
            .replace(/[_-]+/g, " ")
            .replace(/\s+/g, " ");

        for (const [label, definition] of Object.entries(MODE_DEFINITIONS)) {
            const candidates = [
                label,
                definition.id,
                definition.category
            ];

            if (
                candidates.some(candidate =>
                    candidate.toLowerCase()
                        .replace(/[_-]+/g, " ")
                        .replace(/\s+/g, " ") === normalized
                )
            ) {
                return {
                    label,
                    ...definition
                };
            }
        }

        return null;
    }

    function normalizeConfig(input = {}) {
        const config = isPlainObject(input) ? input : {};

        const mode = resolveMode(
            config.practiceMode ||
            config.submode ||
            config.mode
        );

        const domain = mode
            ? mode.domain
            : (
                config.domain === DOMAINS.CONCEPTUAL
                    ? DOMAINS.CONCEPTUAL
                    : DOMAINS.STANDARD
            );

        const normalized = {
            ...config,

            learningMode: "question-practice",

            practiceMode: mode
                ? mode.label
                : normalizeText(config.practiceMode || config.submode, 100),

            domain,

            quantity: clampInteger(
                config.quantity ?? config.count,
                LIMITS.MIN_QUESTIONS,
                LIMITS.MAX_QUESTIONS,
                LIMITS.DEFAULT_QUESTIONS
            ),

            yearRange: clampInteger(
                config.yearRange,
                LIMITS.MIN_YEAR_RANGE,
                LIMITS.MAX_YEAR_RANGE,
                10
            ),

            topic: normalizeText(config.topic),

            category: CONCEPTUAL_CATEGORIES.includes(config.category)
                ? config.category
                : "Core Concept & Reasoning"
        };

        return normalized;
    }

    function getModeDefinition(input) {
        return resolveMode(input);
    }

    function getExpectedDomain(input) {
        const mode = resolveMode(input);
        return mode ? mode.domain : null;
    }

    function getRequiredFields(input) {
        const mode = resolveMode(input);
        if (mode) {
            return QUESTION_SCHEMAS[mode.schema];
        }
        return null;
    }

    function validateConfig(input = {}) {
        const raw = isPlainObject(input) ? input : {};
        const config = normalizeConfig(raw);
        const errors = [];
        const mode = resolveMode(config.practiceMode);

        const rawQuantity = raw.quantity ?? raw.count;
        if (rawQuantity !== undefined && rawQuantity !== null && rawQuantity !== "") {
            const n = Number(rawQuantity);
            if (!Number.isInteger(n) || n < LIMITS.MIN_QUESTIONS || n > LIMITS.MAX_QUESTIONS)
                errors.push("Question quantity must be an integer between 1 and 20.");
        }
        if (raw.yearRange !== undefined && raw.yearRange !== null && raw.yearRange !== "") {
            const n = Number(raw.yearRange);
            if (!Number.isInteger(n) || n < LIMITS.MIN_YEAR_RANGE || n > LIMITS.MAX_YEAR_RANGE)
                errors.push("PYQ year range must be an integer between 1 and 50.");
        }
        if (typeof raw.topic === "string" && raw.topic.trim().length > LIMITS.MAX_TOPIC_LENGTH)
            errors.push("Topic exceeds the maximum length.");

        if (!mode) {
            errors.push("A valid practice mode is required.");
        }

        if (
            !Number.isInteger(config.quantity) ||
            config.quantity < LIMITS.MIN_QUESTIONS ||
            config.quantity > LIMITS.MAX_QUESTIONS
        ) {
            errors.push("Question quantity must be between 1 and 20.");
        }

        if (
            mode &&
            mode.requiresYearRange &&
            (
                config.yearRange < LIMITS.MIN_YEAR_RANGE ||
                config.yearRange > LIMITS.MAX_YEAR_RANGE
            )
        ) {
            errors.push("PYQ year range must be between 1 and 50.");
        }

        if (
            mode &&
            mode.domain === DOMAINS.CONCEPTUAL &&
            raw.category !== undefined &&
            !CONCEPTUAL_CATEGORIES.includes(raw.category)
        ) {
            errors.push("Invalid conceptual practice category.");
        }

        return {
            valid: errors.length === 0,
            errors,
            config,
            mode
        };
    }

    function getPublicContract() {
        return {
            version: VERSION,
            limits: LIMITS,
            domains: DOMAINS,
            modes: MODES,
            modeDefinitions: MODE_DEFINITIONS,
            conceptualCategories: CONCEPTUAL_CATEGORIES,
            questionSchemas: QUESTION_SCHEMAS
        };
    }

    globalThis.UACQuestionPractice = Object.freeze({
        VERSION,
        LIMITS,
        DOMAINS,
        MODES,
        MODE_DEFINITIONS,
        CONCEPTUAL_CATEGORIES,
        QUESTION_SCHEMAS,

        isPlainObject,
        resolveMode,
        normalizeConfig,
        getModeDefinition,
        getExpectedDomain,
        getRequiredFields,
        validateConfig,
        getPublicContract
    });

    console.log(
        `[UAC] Question Practice module v${VERSION} initialized.`
    );

})();









