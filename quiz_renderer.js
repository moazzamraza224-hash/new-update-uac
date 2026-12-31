(() => {
"use strict";
if(globalThis.UACQuizRenderer)return;
// 🔧 UAC PRACTICE RENDERER PATCH v4.1 — navigation + lifecycle fixes.
const VERSION="4.1.0",ROOT_ID="uac-quiz-root",STYLE_ID="uac-quiz-renderer-styles";
const S={questions:[],config:{},index:0,answers:[],skipped:new Set(),started:false,submitted:false,score:0,overflow:"",persistenceKey:""};
const L={
Hindi:{title:"UAC इंटरैक्टिव अभ्यास",start:"अभ्यास शुरू करें",prev:"← पिछला",next:"अगला →",skip:"छोड़ें",submit:"टेस्ट जमा करें",review:"गलतियों की समीक्षा",retry:"दोबारा अभ्यास",more:"और अभ्यास",close:"बंद करें",hint:"संकेत",done:"टेस्ट पूरा हुआ"},
English:{title:"UAC Interactive Practice",start:"Start Practice",prev:"← Previous",next:"Next →",skip:"Skip",submit:"Submit Test",review:"Review Mistakes",retry:"Retry Practice",more:"More Practice",close:"Close",hint:"Show Hint",done:"Test Completed"},
Hinglish:{title:"UAC Interactive Practice",start:"Start Practice",prev:"← Previous",next:"Next →",skip:"Skip",submit:"Submit Test",review:"Review Mistakes",retry:"Retry Practice",more:"More Practice",close:"Close",hint:"Hint Dekhein",done:"Test Complete"}};
const t=k=>(L[S.config.language]||L.English)[k]||k;
const el=(tag,cls,val)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(val!==undefined&&val!==null)n.textContent=String(val);return n;};
const btn=(label,cls,fn)=>{const n=el("button",cls,label);n.type="button";n.addEventListener("click",fn);return n;};
const announce=v=>{const n=document.getElementById("uac-quiz-live");if(n)n.textContent=v;};
function validQuestions(qs){return Array.isArray(qs)&&qs.length>0&&qs.length<=20&&qs.every(q=>q&&typeof q==="object"&&!Array.isArray(q)&&typeof q.question==="string"&&q.question.trim()&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>typeof x==="string"&&x.trim())&&Number.isInteger(q.correct_index)&&q.correct_index>=0&&q.correct_index<4&&typeof q.hint==="string"&&(typeof q.explanation==="string"||typeof q.no_pen_logic==="string"));}
function validGate(v){return v===true||!!(v&&(v.passed===true||v.valid===true||v.structuralValidation===true));}
function injectStyles(){
 if(document.getElementById(STYLE_ID))return;
 const s=document.createElement("style");s.id=STYLE_ID;
 s.textContent='#uac-quiz-root{position:fixed;inset:0;z-index:2147483647;background:#0b1210;color:#eaf4ef;font:15px/1.6 Arial,sans-serif;overflow:auto}#uac-quiz-root *{box-sizing:border-box}#uac-quiz-root .shell{min-height:100%;display:flex;flex-direction:column;background:radial-gradient(circle at 15% 0%,#18372b 0,transparent 34%),#0b1210}#uac-quiz-root .head{height:68px;flex:0 0 68px;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(16px,4vw,54px);border-bottom:1px solid #29443a;background:#101c17}#uac-quiz-root .brand{font-weight:800;letter-spacing:.08em;color:#8ce6c5}#uac-quiz-root .main{width:min(1050px,100%);margin:0 auto;padding:clamp(18px,4vw,48px);flex:1}#uac-quiz-root .start{max-width:760px;margin:6vh auto;text-align:center}#uac-quiz-root .kicker{font-size:11px;font-weight:800;letter-spacing:.16em;color:#8ce6c5}#uac-quiz-root h1{font-size:clamp(30px,5vw,54px);line-height:1.12;color:#f0f8f4;margin:16px 0}#uac-quiz-root .muted{color:#b4c9bf;line-height:1.7}#uac-quiz-root .stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:30px 0}#uac-quiz-root .stat{background:#172720;border:1px solid #355448;border-radius:12px;padding:16px;display:grid;gap:5px;overflow-wrap:anywhere}#uac-quiz-root .stat strong{color:#8ce6c5}#uac-quiz-root .stat span{color:#a9c0b5;font-size:12px}#uac-quiz-root button{border:1px solid transparent;border-radius:9px;background:#16865f;color:#fff;padding:11px 17px;font-weight:700;cursor:pointer}#uac-quiz-root button:focus-visible{outline:3px solid #8ce6c5;outline-offset:3px}#uac-quiz-root .secondary{background:#243b31;color:#dcebe3;border-color:#3b594b}#uac-quiz-root .start-btn{min-width:220px;padding:15px 24px;font-size:16px}#uac-quiz-root .topline{display:flex;justify-content:space-between;gap:12px;color:#9be7c7;font-size:12px;font-weight:800;letter-spacing:.08em}#uac-quiz-root .progress{height:8px;background:#253a30;border-radius:20px;overflow:hidden;margin:14px 0 34px}#uac-quiz-root .progress span{display:block;height:100%;background:linear-gradient(90deg,#16865f,#8ce6c5)}#uac-quiz-root .question{font-size:clamp(20px,2.4vw,29px);font-weight:700;line-height:1.5;color:#f1f7f4;margin:26px 0}#uac-quiz-root .options{display:grid;gap:12px}#uac-quiz-root .option{width:100%;display:flex;align-items:flex-start;gap:14px;text-align:left;background:#172720;border:1px solid #355448;border-radius:12px;color:#edf6f1;padding:16px;font-size:15px;line-height:1.6}#uac-quiz-root .option.selected{background:#1d4435;border:2px solid #6cddb1;padding:15px}#uac-quiz-root .letter{width:28px;height:28px;flex:0 0 28px;display:grid;place-items:center;border-radius:50%;background:#29483b;color:#b7f3d8;font-weight:800}#uac-quiz-root .actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:30px}#uac-quiz-root .submit{margin-left:auto;background:#b88a37;color:#17130b}#uac-quiz-root .hint{margin-top:18px;padding:14px;border-radius:10px;background:#302a1b;border:1px solid #8f7437;color:#ffedbd}#uac-quiz-root .result{text-align:center;padding:20px 0}#uac-quiz-root .score{font-size:clamp(42px,7vw,68px);font-weight:900;color:#8ce6c5;margin:14px}#uac-quiz-root .review{margin-top:30px;text-align:left}#uac-quiz-root .review-card{background:#172720;border:1px solid #3a5448;border-radius:12px;padding:16px;margin:12px 0}#uac-quiz-root .review-card p{color:#c3d4cc}#uac-quiz-root .correct{color:#8ce6c5!important;font-weight:800}#uac-quiz-root .live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}@media(max-width:620px){#uac-quiz-root .stats{grid-template-columns:1fr}#uac-quiz-root .actions{display:grid;grid-template-columns:1fr 1fr}#uac-quiz-root .actions button{width:100%}#uac-quiz-root .actions .submit{margin:0;grid-column:1/-1}}';
 document.head.appendChild(s);
}
function mount(){
 const old=document.getElementById(ROOT_ID);if(old)old.remove();else S.overflow=document.body.style.overflow;injectStyles();document.body.style.overflow="hidden";
 const root=el("section","");root.id=ROOT_ID;root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");
 const shell=el("div","shell"),head=el("header","head");head.append(el("div","brand","UAC / SCIENTIFIC PRACTICE"),btn(t("close"),"secondary",close));
 const main=el("main","main");main.id="uac-quiz-main";const live=el("div","live","");live.id="uac-quiz-live";live.setAttribute("aria-live","polite");
 shell.append(head,main,live);root.appendChild(shell);document.body.appendChild(root);
}
function saveProgress(){if(!S.persistenceKey)return;try{localStorage.setItem(S.persistenceKey,JSON.stringify({index:S.index,answers:S.answers,skipped:[...S.skipped],started:S.started,submitted:S.submitted,score:S.score}));}catch(e){console.warn("[UAC] Progress save failed.",e);}}
function restoreProgress(){if(!S.persistenceKey)return false;try{const v=JSON.parse(localStorage.getItem(S.persistenceKey)||"null");if(!v||typeof v!=="object")return false;S.index=Math.max(0,Math.min(S.questions.length-1,Number(v.index)||0));S.answers=Array.isArray(v.answers)?v.answers.slice(0,S.questions.length).map(x=>Number.isInteger(x)&&x>=0&&x<4?x:null):[];S.skipped=new Set(Array.isArray(v.skipped)?v.skipped.filter(x=>Number.isInteger(x)&&x>=0&&x<S.questions.length):[]);S.started=v.started===true;S.submitted=v.submitted===true;S.score=Math.max(0,Number(v.score)||0);return true;}catch(e){return false;}}
function close(){saveProgress();const root=document.getElementById(ROOT_ID);if(root)root.remove();document.body.style.overflow=S.overflow||"";S.started=false;saveProgress();}
function startMenu(){
 const main=document.getElementById("uac-quiz-main");if(!main)return;main.replaceChildren();
 const box=el("section","start");box.append(el("p","kicker","UAC • PERSONALIZED QUESTION PRACTICE"),el("h1","",t("title")),
 el("p","muted","Questions and options appear only in this full-screen practice window—not in the Gemini chat. Navigate freely, skip questions, and submit the complete test when ready."));
 const stats=el("div","stats");[[String(S.questions.length),"Questions"],[String(S.config.difficulty||"Selected"),"Difficulty"],[String(S.config.practiceMode||"Practice"),"Practice mode"]].forEach(([v,l])=>{const c=el("div","stat");c.append(el("strong","",v),el("span","",l));stats.appendChild(c);});
 box.append(stats,btn(t("start"),"start-btn",()=>{S.started=true;renderQuestion();}));main.appendChild(box);
}
function renderQuestion(){
 if(!S.started||S.submitted)return;const main=document.getElementById("uac-quiz-main");if(!main)return;main.replaceChildren();
 const q=S.questions[S.index],top=el("div","topline");top.append(el("span","","QUESTION "+(S.index+1)+" / "+S.questions.length),el("span","",Math.round((S.index+1)/S.questions.length*100)+"%"));
 const bar=el("div","progress"),fill=el("span","");fill.style.width=((S.index+1)/S.questions.length*100)+"%";bar.appendChild(fill);
 main.append(top,bar,el("div","question",(S.index+1)+". "+q.question));
 const opts=el("div","options");["A","B","C","D"].forEach((letter,i)=>{const b=btn("", "option"+(S.answers[S.index]===i?" selected":""),()=>{S.answers[S.index]=i;S.skipped.delete(S.index);saveProgress();renderQuestion();});b.setAttribute("aria-pressed",String(S.answers[S.index]===i));b.append(el("span","letter",letter),el("span","",q.options[i]));opts.appendChild(b);});main.appendChild(opts);
 const actions=el("div","actions"),prev=btn(t("prev"),"secondary",()=>{if(S.index>0){S.index--;saveProgress();renderQuestion();}});prev.disabled=S.index===0;
 const skip=btn(t("skip"),"secondary",()=>{delete S.answers[S.index];S.skipped.add(S.index);saveProgress();if(S.index<S.questions.length-1){S.index++;saveProgress();renderQuestion();}else renderQuestion();});
 const next=btn(t("next"),"",()=>{if(S.index<S.questions.length-1){S.index++;renderQuestion();}});next.disabled=S.index===S.questions.length-1;
 const hint=btn(t("hint"),"secondary",()=>{const old=main.querySelector(".hint");if(old)old.remove();else main.appendChild(el("div","hint",q.hint));});
 const submit=btn(t("submit"),"submit",()=>{const missing=S.questions.length-S.answers.filter(Number.isInteger).length;if(window.confirm(missing?"There are "+missing+" unanswered/skipped questions. Submit anyway?":"Submit the complete test?"))submitTest();});
 actions.append(prev,skip,next,hint,submit);main.appendChild(actions);announce("Question "+(S.index+1)+" of "+S.questions.length);
}
function submitTest(){if(S.submitted)return;S.submitted=true;S.score=S.questions.reduce((n,q,i)=>n+(S.answers[i]===q.correct_index?1:0),0);saveProgress();renderResults();}
function reviewMistakes(main){
 const old=main.querySelector(".review");if(old){old.remove();return;}const section=el("section","review");section.appendChild(el("h2","","Mistake Review"));
 const items=S.questions.map((q,i)=>({q,i,selected:S.answers[i],skipped:S.skipped.has(i)})).filter(x=>x.selected!==x.q.correct_index);
 if(!items.length)section.appendChild(el("p","","Excellent. No incorrect or skipped questions."));
 items.forEach(x=>{const card=el("article","review-card");card.append(el("strong","","Q"+(x.i+1)+". "+x.q.question),el("p","",x.skipped?"Status: Skipped (not counted as incorrect).":"Your answer: "+(x.q.options[x.selected]||"Not answered")),el("p","correct","Correct answer: "+x.q.options[x.q.correct_index]),el("p","",x.q.explanation||x.q.no_pen_logic||"No explanation supplied."));section.appendChild(card);});
 main.appendChild(section);
}
function renderResults(){
 const main=document.getElementById("uac-quiz-main");if(!main)return;main.replaceChildren();
 const attempted=S.answers.filter(Number.isInteger).length,skipped=S.questions.length-attempted,wrong=attempted-S.score;
 const result=el("section","result");result.append(el("p","kicker","TEST ANALYSIS"),el("h1","",t("done")),el("div","score",S.score+" / "+S.questions.length),
 el("p","muted","Correct: "+S.score+" • Incorrect: "+wrong+" • Skipped: "+skipped),el("p","muted","Attempted: "+attempted+" / "+S.questions.length),el("p","muted","Accuracy: "+(attempted?Math.round(S.score/attempted*100):0)+"% of attempted questions"));
 const actions=el("div","actions");actions.append(btn(t("review"),"secondary",()=>reviewMistakes(main)),btn(t("retry"),"",restart),
 btn(t("more"),"secondary",()=>{const callback=S.config.onMorePractice;close();if(typeof callback==="function")callback();}),btn(t("close"),"secondary",close));
 result.appendChild(actions);main.appendChild(result);announce(t("done"));
}
function restart(){S.index=0;S.answers=[];S.skipped=new Set();S.submitted=false;S.score=0;S.started=true;saveProgress();renderQuestion();}
function render(options={}){
 if(!options||typeof options!=="object"||Array.isArray(options))return {ok:false,error:"Invalid render options."};
 if(!validGate(options.validation))return {ok:false,error:"Successful structural validation is required."};
 if(!validQuestions(options.questions))return {ok:false,error:"Question data failed structural validation."};
 const config=options.config&&typeof options.config==="object"?options.config:{};
 if(Number.isInteger(config.quantity)&&config.quantity!==options.questions.length)return {ok:false,error:"Question count does not match configured quantity."};
 S.questions=options.questions.map(q=>({question:q.question,options:q.options.slice(),correct_index:q.correct_index,hint:q.hint,explanation:q.explanation,no_pen_logic:q.no_pen_logic}));
 S.config={...config};S.persistenceKey=String(options.quizId||"");S.index=0;S.answers=[];S.skipped=new Set();S.started=false;S.submitted=false;S.score=0;const resumed=restoreProgress();mount();
 if(options.autoStart===true){if(resumed&&S.submitted)renderResults();else{S.started=true;renderQuestion();}}else startMenu();
 saveProgress();
 return {ok:true,status:options.autoStart===true?"started":"start-menu",resumed,questionCount:S.questions.length,version:VERSION};
}
globalThis.UACQuizRenderer=Object.freeze({VERSION,render,close,restart,submitTest,validateQuestionData:validQuestions,isValidationSuccessful:validGate});
console.log("[UAC] 🔧 Quiz Renderer v"+VERSION+" initialized — practice navigation/lifecycle patch active.");
})();