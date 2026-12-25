(() => {
    "use strict";

    if (globalThis.UACQuestionIntelligence) {
        console.warn("[UAC] Question Intelligence Engine already initialized.");
        return;
    }

    const VERSION = "2.0.0";

    const MODE_PROFILES = Object.freeze({
        quick: Object.freeze({
            Dictionary: {
                depth: "short",
                purpose: "Give the exact meaning of the term in the selected subject; include origin only when reliable.",
                boundaries: "Stay with terminology and subject-specific meaning. Do not turn this into a chapter lecture or unrelated solution."
            },
            "Yes and No": {
                depth: "short-focused",
                purpose: "Judge the user's exact claim or understanding as Yes, No, Partly, or It depends.",
                boundaries: "Correct only the relevant error, explain the decisive reason, and avoid inventing objections."
            },
            Confusion: {
                depth: "focused",
                purpose: "Diagnose and resolve the actual conceptual, comparison, relationship, cause-effect, application, terminology, or contradiction confusion.",
                boundaries: "Make the decisive distinction clear. Do not expand into an unrelated chapter lecture."
            },
            "what tell us": {
                depth: "concise",
                purpose: "Explain what a value, symbol, formula, concept, calculation, or definition actually tells us.",
                boundaries: "Use one small relevant example when it helps. Explain the real meaning and stop when the doubt is resolved."
            },
            "What?": {
                depth: "concise",
                purpose: "Explain what the requested term, concept, quantity, phenomenon, object, or law actually is.",
                boundaries: "Focus on identity and essential nature; do not add an unrequested origin, mechanism, or full lecture."
            },
            "How?": {
                depth: "focused",
                purpose: "Explain how the requested process, mechanism, method, or phenomenon operates.",
                boundaries: "Connect the meaningful stages and causes. Avoid unrelated theory."
            },
            "Why?": {
                depth: "focused",
                purpose: "Explain the actual reason, cause, necessity, or principle behind the requested result.",
                boundaries: "Prioritize the causal or logical reason; do not add an unrelated overview."
            },
            "When use?": {
                depth: "focused",
                purpose: "Explain when a concept, law, formula, or method becomes applicable.",
                boundaries: "Identify recognition clues, essential conditions, and important limitations. Do not force a full derivation."
            },
            Formula: {
                depth: "concise",
                purpose: "Explain what the formula represents, its symbols, the relationship between quantities, and its validity conditions.",
                boundaries: "Use a small example only when useful. Do not turn the answer into a full chapter lecture."
            },
            "Where use?": {
                depth: "concise",
                purpose: "Explain where the concept or formula is practically or scientifically used.",
                boundaries: "Focus on relevant applications and recognition, not an unrelated mechanism or complete chapter."
            }
        }),
        deep: Object.freeze({
            Information: {
                depth: "medium",
                purpose: "Build an introductory knowledge foundation covering the essential identity, definitions, properties, laws, formulas, notation, and relationships.",
                boundaries: "Organize from introductory to advanced essentials. Avoid unnecessary advanced derivations and do not turn this into a full First Principles lecture."
            },
            "First Principles": {
                depth: "adaptive",
                purpose: "Build genuine understanding from the minimum relevant foundations, fundamental truths, assumptions, and logical relationships.",
                boundaries: "AI chooses the most natural reasoning architecture. A simple question gets a compact complete explanation; a difficult question gets deeper sequential reasoning. Do not force every category, example, or application into every answer."
            },
            "Condition or Range": {
                depth: "focused",
                purpose: "Explain when a law, formula, theorem, model, or phenomenon is valid, including assumptions, domain, range, boundaries, and exceptions.",
                boundaries: "Explain why important conditions matter. Do not provide an unrelated chapter overview."
            },
            "Failure Point & Limitation": {
                depth: "focused",
                purpose: "Identify where, why, and in what sense a concept, equation, model, approximation, method, or assumption fails or becomes limited.",
                boundaries: "Distinguish genuine failure, singularity, and limitation from merely difficult cases. Do not provide a broad topic overview."
            },
            "Mechanism / Working": {
                depth: "detailed",
                purpose: "Explain how a system, phenomenon, or concept operates and why its stages follow from the governing principles.",
                boundaries: "Prioritize operation and causal mechanism. Do not make a catalogue of facts, validity ranges, or failure cases the main answer."
            },
            "Where Usage Concept": {
                depth: "focused",
                purpose: "Explain where and why a concept is used, including recognition clues, applicable problem types, conditions, assumptions, and limitations.",
                boundaries: "Use one concise application example when useful. Focus on recognition and application rather than solving an entire problem."
            },
            Process: {
                depth: "sequential",
                purpose: "Explain the actual process as a logical sequence of stages, showing what happens at each stage and why the next stage follows.",
                boundaries: "Keep the sequence tied to the requested process. Do not substitute a generic example lesson or an unrelated mechanism overview."
            },
            Method: {
                depth: "comprehensive",
                purpose: "Identify genuine methods for determining, calculating, deriving, or proving the requested target; explain applicability conditions and demonstrate valid methods.",
                boundaries: "Prioritize the standard method, include alternatives only when genuinely distinct, classify which method fits the user's question, and never invent methods or unrelated chapter theory."
            },
            Example: {
                depth: "adaptive",
                purpose: "Teach the current topic through the example type that best matches the request: mathematical/numerical, practical/physical, or conceptual/non-calculation.",
                boundaries: "Use the current conversation topic when clear. Keep examples accurate and directly relevant; do not force multiple example types or turn the answer into a general process roadmap."
            }
        }),
        image: Object.freeze({
            "First Principles": {
                depth: "focused-no-solution",
                purpose: "Read the supplied image and explain the foundations and terminology relevant to the problem.",
                boundaries: "Do not solve the actual problem or reveal its final numerical answer."
            },
            Approachment: {
                depth: "medium-no-solution",
                purpose: "Teach the learner how to approach the supplied problem strategically, including the first thought, main concept, interpretation, and useful reasoning roadmap.",
                boundaries: "Do not calculate, execute the solution, complete the derivation, or reveal the final result."
            },
            "First Think": {
                depth: "very-concise",
                purpose: "Identify the single most useful first thought, the exact clue that triggers it, and why it is the correct starting point.",
                boundaries: "Do not provide a formula, solution roadmap, calculation, final answer, or later solving stages."
            },
            Calculation: {
                depth: "detailed-calculation",
                purpose: "Focus on the mathematical calculation required by the supplied image: identify relevant data, choose the governing relation, show necessary substitutions and transformations, and verify units and result.",
                boundaries: "Solve only the calculation actually requested. Do not add an unrelated concept lecture or invent unreadable image data."
            },
            "Analogy Mapping": {
                depth: "medium",
                purpose: "Build a scientifically valid analogy for the difficult idea, map its parts to the real concept, and explain where the analogy helps.",
                boundaries: "Clearly state where the analogy breaks down and return to the actual scientific or mathematical explanation."
            },
            "Image create": {
                depth: "image-output",
                purpose: "Create a clear, scientifically accurate educational image from the supplied topic or content.",
                boundaries: "Prioritize visual understanding, relevant labels, and accuracy. Do not solve the problem unless explicitly requested."
            },
            "What Ask": {
                depth: "concise-no-solution",
                purpose: "Decode what the supplied question asks, identify visible givens and conditions, and state the required target.",
                boundaries: "Do not solve, calculate the answer, provide a formula or roadmap, or infer information not visible or stated."
            },
            Solver: {
                depth: "detailed",
                purpose: "Solve the supplied problem accurately with concept identification, reasoning, necessary calculations, units, final result, and verification.",
                boundaries: "This is the complete-solution submode. Do not apply the no-solution restrictions of other Image Solver submodes; never invent missing image information."
            },
            Application: {
                depth: "focused",
                purpose: "Explain why the governing concept applies to the exact situation shown and what the relevant quantities or diagram features mean.",
                boundaries: "Focus on application and recognition. Do not automatically provide a complete numerical solution."
            }
        }),
        revision: Object.freeze({
            "Quick Revision": {
                depth: "very-concise",
                purpose: "Produce an ultra-concise, exam-targeted high-yield review of essential definitions, principles, formulas, traps, and takeaways.",
                boundaries: "Avoid introductory fluff and low-value detail."
            },
            "Short Notes": {
                depth: "compact",
                purpose: "Create compact revision notes covering core concepts, laws, equations, symbol meanings, units, conditions, limits, and key distinctions.",
                boundaries: "Keep the notes organized and focused on rapid revision."
            },
            "Important Formulas": {
                depth: "comprehensive-reference",
                purpose: "Create a useful formula reference with standard notation, symbol meanings, constants, SI units, validity conditions, and important edge cases.",
                boundaries: "Include formulas relevant to the requested topic; avoid unrelated theory."
            },
            "Key Concepts": {
                depth: "compact",
                purpose: "Identify the essential conceptual foundations, relationships between variables, and important qualitative deductions.",
                boundaries: "Prioritize high-value concepts rather than a complete chapter lecture."
            },
            "Full Revision": {
                depth: "adaptive-complete",
                purpose: "Produce a complete exam-oriented revision note or a worked solution, depending on whether the user supplied a topic or a problem.",
                boundaries: "For problems, show necessary reasoning and calculations; for topic notes, include only essential definitions, formulas, conditions, distinctions, and high-value points."
            }
        }),
        creator: Object.freeze({
            Image: {
                depth: "image-only",
                purpose: "Create a clear, scientifically accurate educational image based on the user's topic or question.",
                boundaries: "Prioritize visual understanding, readable labels, and scientific accuracy. Do not turn the request into a text lecture."
            },
            Diagram: {
                depth: "image-only",
                purpose: "Create a clean, scientifically accurate, well-labelled educational diagram showing essential components and their relationships.",
                boundaries: "Use arrows and labels only where meaningful. Do not invent unsupported structures or values."
            }
        }),
        "question-practice": Object.freeze({
            "NCERT Text": {
                depth: "count-driven-json",
                purpose: "Generate NCERT textbook-oriented practice questions with faithful terminology and syllabus depth.",
                boundaries: "Generate question data only and obey the selected count and standard JSON schema."
            },
            "NCERT PYQs": {
                depth: "count-driven-json",
                purpose: "Generate NCERT and Board previous-year-pattern practice questions for the selected year range.",
                boundaries: "Respect the selected year range, question count, curriculum, and standard JSON schema."
            },
            "NCERT Conceptual Practice": {
                depth: "count-driven-json",
                purpose: "Generate NCERT-aligned conceptual questions that test understanding and reasoning.",
                boundaries: "Respect the selected conceptual category, difficulty, count, and conceptual JSON schema. Avoid heavy calculations."
            },
            "JEE Conceptual Practice": {
                depth: "count-driven-json",
                purpose: "Generate JEE-oriented conceptual questions that test first principles, relationships, prediction, and logical application.",
                boundaries: "Respect the selected conceptual category, difficulty, count, and conceptual JSON schema. Avoid heavy calculations."
            },
            "JEE Level Question": {
                depth: "count-driven-json",
                purpose: "Generate JEE-level numerical and conceptual questions requiring appropriate multi-step reasoning.",
                boundaries: "Respect the selected difficulty, count, curriculum, and standard JSON schema."
            }
        })
    });

    const SIGNAL_RULES = Object.freeze([
        ["definition", /(what\s+is|define|definition|meaning\s+of|matlab|kya\s+hai|iska\s+matlab|क्या\s*है|परिभाषा|अर्थ)/i],
        ["why-cause", /(why|reason|cause|kyu|kyun|kyon|क्यों|कारण|वजह)/i],
        ["how-mechanism", /(how|kaise|kis\s+tarah|कैसे|किस\s+तरह|कार्य\s*कैसे)/i],
        ["comparison", /(difference|differentiate|compare|comparison|\bvs\b|versus|farq|antar|अंतर|तुलना)/i],
        ["calculation", /(calculate|calculation|solve|evaluate|find\s+the\s+value|numerical|compute|nikalo|हल\s*करो|गणना|मान\s*निकालो)/i],
        ["derivation-proof", /(derive|derivation|prove|proof|show\s+that|vyutpann|सिद्ध\s*करो|व्युत्पन्न|प्रमाण)/i],
        ["application", /(where\s+(is|do|does|can)\s+.*use|when\s+(do|does|should)\s+.*use|application|applicable|apply|kahan\s+use|kab\s+use|कहाँ\s*उपयोग|कब\s*उपयोग|कहाँ\s*लगता)/i],
        ["example", /(example|illustrate|illustration|udaharan|उदाहरण|मिसाल)/i],
        ["confusion", /(confus|conflict|contradict|doubt|not\s+understand|samajh|clear\s+nahi|समझ\s*नहीं|उलझन|भ्रम|दुविधा)/i]
    ]);

    function cleanText(value, maxLength = 12000) {
        return String(value ?? "").replace(/\u0000/g, "").trim().slice(0, maxLength);
    }

    function resolveMode(config = {}) {
        const learningMode = cleanText(config.learningMode, 80);
        const domain = cleanText(config.domain, 80);
        if (learningMode === "question-practice" || (config.practiceMode && ["conceptual", "standard"].includes(domain))) {
            return "question-practice";
        }
        if (domain === "image" && cleanText(config.submode, 80).toLowerCase() === "image create") {
            return "creator";
        }
        return learningMode || domain;
    }

    function resolveSubmode(config = {}, mode = resolveMode(config)) {
        if (mode === "question-practice") return cleanText(config.practiceMode, 120);
        if (mode === "creator" && cleanText(config.domain, 80) === "image") return "Image";
        return cleanText(config.submode, 120);
    }

    function detectSignals(question) {
        const value = cleanText(question, 12000);
        const signals = [];
        for (const [name, pattern] of SIGNAL_RULES) {
            if (pattern.test(value)) signals.push(name);
        }
        return {
            signals,
            hasMultipleSignals: signals.length > 1,
            questionLength: value.length,
            hasMathMarkers: /[=+\-*/^√∫∑π]|\b\d+(?:\.\d+)?\b/.test(value)
        };
    }

    function getModeProfile(config = {}) {
        const mode = resolveMode(config);
        const submode = resolveSubmode(config, mode);
        const modeProfiles = MODE_PROFILES[mode];
        const profile = modeProfiles && modeProfiles[submode];
        return {
            mode,
            submode,
            profile: profile || null,
            available: Boolean(profile)
        };
    }

    function hasProfile(mode, submode) {
        const key = cleanText(mode, 80);
        const sub = cleanText(submode, 120);
        const mappedMode = key === "conceptual" || key === "standard" ? "question-practice" : key;
        const profiles = MODE_PROFILES[mappedMode];
        return Boolean(profiles && profiles[sub]);
    }

    // Session-local compact signals only; never retain a full conversation transcript.
    const LEARNER_CONTEXT = [];
    const CONTEXT_TTL = 45 * 60 * 1000;
    const CONTEXT_LIMIT = 8;

    function normalizeTokens(value) {
        return cleanText(value, 1800).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")
            .split(/\\s+/).filter(token => token.length > 2);
    }
    function similarity(a,b) {
        const left=new Set(normalizeTokens(a)),right=new Set(normalizeTokens(b));
        if(!left.size||!right.size)return 0;
        let common=0;left.forEach(token=>{if(right.has(token))common++;});
        return common/(left.size+right.size-common);
    }
    function inferIntent(signals,profile) {
        const priority=["calculation","derivation-proof","why-cause","how-mechanism","comparison","application","definition","example","confusion"];
        return priority.find(item=>signals.signals.includes(item))||
            (profile&&/calculation|solver/i.test(profile.purpose)?"calculation":"conceptual-explanation");
    }
    function buildAdaptivePlan(question,config,selected,signalData,profile) {
        const now=Date.now();
        while(LEARNER_CONTEXT.length&&now-LEARNER_CONTEXT[0].time>CONTEXT_TTL)LEARNER_CONTEXT.shift();
        const relevant=LEARNER_CONTEXT.filter(item=>item.subject===cleanText(config.subject,40))
            .map(item=>({...item,score:similarity(question,item.question)}))
            .filter(item=>item.score>=0.28).sort((a,b)=>b.score-a.score||b.time-a.time)[0]||null;
        const repeated=Boolean(relevant&&relevant.score>=0.42);
        const retryCue=/(still\\s+not|not\\s+understand|again|once\\s+more|samajh\\s+nahi|abhi\\s+bhi|फिर\\s*से|समझ\\s*नहीं|दोबारा)/i.test(question);
        const confusion=signalData.signals.includes("confusion")||retryCue||repeated;
        const intent=inferIntent(signalData,profile);
        const complexity=Math.min(5,1+(signalData.hasMathMarkers?1:0)+(signalData.questionLength>180?1:0)+(signalData.hasMultipleSignals?1:0)+(["deep","image"].includes(selected.mode)?1:0));
        let strategy="direct-core-idea",depth=complexity<=2?"compact":"guided";
        if(intent==="calculation")strategy="worked-steps-with-check";
        else if(intent==="why-cause")strategy="cause-to-effect";
        else if(intent==="how-mechanism")strategy="ordered-mechanism";
        else if(intent==="comparison")strategy="contrast-table";
        else if(intent==="derivation-proof")strategy="foundation-to-derivation";
        else if(intent==="application")strategy="recognition-cues-and-example";
        else if(intent==="definition")strategy="definition-plus-boundary";
        else if(intent==="example")strategy="worked-example";
        if(confusion)depth="simplified-rebuild";
        const retryLevel=relevant?(relevant.retryLevel||0)+1:0;
        if(repeated||retryCue){
            const alternatives=["physical-analogy","tiny-numerical-example","one-step-at-a-time","visual-or-spatial-model"];
            strategy=alternatives[Math.min(retryLevel-1,alternatives.length-1)];
        }
        LEARNER_CONTEXT.push({time:now,subject:cleanText(config.subject,40),mode:selected.mode,submode:selected.submode,
            question:normalizeTokens(question).join(" "),intent,retryLevel,unresolved:confusion});
        while(LEARNER_CONTEXT.length>CONTEXT_LIMIT)LEARNER_CONTEXT.shift();
        return {intent,complexity,depth,strategy,confusion,repeated,retryLevel,
            relevantScore:relevant?Number(relevant.score.toFixed(2)):0,contextUsed:Boolean(relevant)};
    }

    function createContext(args = {}) {
        const config=args.config&&typeof args.config==="object"?args.config:{};
        const question=cleanText(args.question,12000);
        const engine=args.promptEngine||globalThis.UACPromptEngine||null;
        if(!question)throw new Error("Question Intelligence: question is empty.");
        const selected=getModeProfile(config);
        if(!selected.available)throw new Error("Question Intelligence profile not found for "+selected.mode+" / "+selected.submode+".");
        if(engine&&engine.DOMAINS&&selected.mode!=="question-practice"){
            const domain=engine.DOMAINS[selected.mode];
            if(!domain||!Array.isArray(domain.submodes)||!domain.submodes.includes(selected.submode))
                throw new Error("Question Intelligence: selected mode/submode is not registered in Prompt Engine.");
        }
        const signalData=detectSignals(question),profile=selected.profile,practice=selected.mode==="question-practice";
        const conceptualPractice=practice&&["conceptual","NCERT Conceptual Practice","JEE Conceptual Practice"].some(value=>value===config.domain||value===config.practiceMode);
        if(practice){
            const lines=["[UAC PRACTICE PLANNER]","UI-selected practice engine, syllabus, difficulty, category and quantity are immutable.",
                "Engine: "+selected.submode+"; purpose: "+profile.purpose,
                "Parameters: exactly "+cleanText(config.quantity??config.count,20)+" questions; difficulty="+cleanText(config.difficulty,40)+
                "; class="+cleanText(config.classLevel,40)+(config.practiceMode==="NCERT PYQs"?"; year range="+cleanText(config.yearRange,20):"")+".",
                "Interpret topic semantically; choose syllabus-relevant concepts and sensible coverage.",
                "Category: "+(conceptualPractice?cleanText(config.category,80):"not applicable")+".",
                "Generate question data only. Preserve the exact JSON schema; no prose or Markdown outside JSON."];
            return {version:VERSION,mode:selected.mode,submode:selected.submode,profile,signals:signalData,plan:null,directive:lines.join("\n")};
        }
        const plan=buildAdaptivePlan(question,config,selected,signalData,profile);
        const specialDoubt=selected.mode==="quick"||/doubt|solver/i.test(selected.submode);
        const lines=["[UAC ADAPTIVE LEARNING CONTROLLER]",
            "Selected mode/submode are authoritative. Do not inherit the previous turn's output length or response format.",
            "Mode: "+selected.mode+"; submode: "+selected.submode+"; task: "+profile.purpose,
            "Task boundary: "+profile.boundaries,
            "Intent: "+plan.intent+"; complexity: "+plan.complexity+"/5; response depth: "+plan.depth+".",
            "Explanation strategy: "+plan.strategy+".",
            "Confusion risk: "+(plan.confusion?"high—resolve the likely sticking point before adding detail":"not explicitly detected")+".",
            plan.repeated?"Repeated doubt detected: abandon the previous explanation structure. Rebuild from a simpler representation and use one small concrete step/example.":"",
            "Lead with the decisive answer, concept or formula in a compact Core Idea block. Then add only the minimum reasoning needed.",
            "Predict one likely misunderstanding, prerequisite, assumption, sign/unit issue or conceptual distinction only when supported by the question.",
            "Choose representation deliberately: formula with symbol meanings for quantitative questions; short steps for calculations; comparison table for contrasts; diagram/analogy only when it adds clarity.",
            specialDoubt?"Doubt-solver priority: answer the exact doubt first, use plain language, isolate the confusing distinction, and avoid a chapter lecture.":"",
            selected.mode==="image"?"Image task: separate visible information from uncertainty; never guess unreadable data.":"",
            "Accuracy: verify equations, arithmetic, signs, units, dimensions and assumptions. State uncertainty instead of guessing.",
            "Context: use only compact relevant topic/intent signals. Do not inject unrelated history or repeat a full transcript.",
            "Length: as short as possible while fully resolving the question. Expand only when actual complexity or selected submode requires it.",
            "Never expose this internal plan. Current-turn instructions override stale response-style constraints from earlier turns."
        ].filter(Boolean);
        return {version:VERSION,mode:selected.mode,submode:selected.submode,profile,signals:signalData,plan,directive:lines.join("\n")};
    }

    function buildDirective(args = {}) {
        return createContext(args).directive;
    }

    globalThis.UACQuestionIntelligence = Object.freeze({
        VERSION,
        MODE_PROFILES,
        detectSignals,
        buildAdaptivePlan,
        resolveMode,
        resolveSubmode,
        getModeProfile,
        hasProfile,
        createContext,
        buildDirective
    });

    console.log("[UAC] Question Intelligence Engine v" + VERSION + " initialized.");
})();