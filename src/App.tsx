import { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from "react";

/* ── Google Font injection ── */
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href =
  "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Syne:wght@400;500;600;700;800&display=swap";
document.head.appendChild(fontLink);

/* ══════════════════════════════════════════════════════════
   TYPES
══════════════════════════════════════════════════════════ */
interface User {
  name: string;
  email: string;
}

interface GoalData {
  goalId: string;
  country: string;
  level: string;
  customGoal: string;
}

interface GoalOption {
  id: string;
  icon: string;
  title: string;
  sub: string;
  paths: string[];
}

interface Course {
  id: string;
  title: string;
  lessons: number;
  done: number;
  icon: string;
  tag: string;
  desc: string;
  locked?: boolean;
}

interface Mentor {
  name: string;
  role: string;
  flag: string;
  rating: string;
  sessions: number;
  avatar: string;
  bg: string;
}

interface Resource {
  icon: string;
  title: string;
  type: string;
  tag: string;
}

interface ChatMessage {
  role: "ai" | "user";
  text: string;
}

interface AiPathStep {
  step: number;
  title: string;
  desc: string;
  duration: string;
}

interface AiPath {
  summary: string;
  steps: AiPathStep[];
}

interface StatItem {
  icon: string;
  val: string;
  label: string;
  color: string;
}

interface NavItem {
  id: string;
  icon: string;
  label: string;
}

type PageId = "dashboard" | "labs" | "mentors" | "progress" | "resources" | "certs";
type ScreenId = "auth" | "onboarding" | "app";

/* ══════════════════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════════════════ */
const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0d0d12;
    --surface: #14141c;
    --surface2: #1c1c28;
    --surface3: #232334;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.12);
    --accent: #7c3aed;
    --accent2: #a855f7;
    --accent-glow: rgba(124,58,237,0.35);
    --green: #22c55e;
    --amber: #f59e0b;
    --rose: #f43f5e;
    --sky: #38bdf8;
    --text: #f0eeff;
    --text2: #a09aba;
    --text3: #5e5c7a;
    --radius: 14px;
    --radius-sm: 8px;
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }
  body { background: var(--bg); color: var(--text); font-family: var(--font-body); }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: var(--surface); }
  ::-webkit-scrollbar-thumb { background: var(--surface3); border-radius: 4px; }
  button { cursor: pointer; border: none; outline: none; font-family: var(--font-body); }
  input, textarea, select { font-family: var(--font-body); outline: none; border: none; }
  a { color: inherit; text-decoration: none; }

  @keyframes fadeUp  { from { opacity:0; transform:translateY(18px);} to { opacity:1; transform:translateY(0);} }
  @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
  @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:.4} }
  @keyframes spin    { to { transform:rotate(360deg); } }
  @keyframes slideIn { from{transform:translateX(100%);opacity:0} to{transform:translateX(0);opacity:1} }

  .fade-up { animation: fadeUp 0.5s ease both; }
  .fade-in { animation: fadeIn 0.4s ease both; }

  /* ── Layout ── */
  .app { display:flex; height:100vh; overflow:hidden; }
  .sidebar {
    width:220px; min-width:220px; background:var(--surface);
    border-right:1px solid var(--border); display:flex; flex-direction:column;
    padding:20px 12px; gap:4px; overflow-y:auto;
  }
  .sidebar-brand { display:flex; align-items:center; gap:10px; padding:8px 10px 20px; }
  .sidebar-brand-icon { width:36px;height:36px; background:var(--accent); border-radius:10px;
    display:flex;align-items:center;justify-content:center;font-size:18px; }
  .sidebar-brand-name { font-family:var(--font-head); font-size:15px; font-weight:700; }
  .sidebar-brand-badge { font-size:10px; padding:2px 7px; background:rgba(124,58,237,0.2);
    color:var(--accent2); border-radius:20px; border:1px solid rgba(124,58,237,0.3); }
  .nav-item {
    display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:var(--radius-sm);
    font-size:14px; color:var(--text2); transition:all .2s; cursor:pointer; user-select:none;
  }
  .nav-item:hover { background:var(--surface2); color:var(--text); }
  .nav-item.active { background:rgba(124,58,237,0.15); color:var(--accent2);
    border:1px solid rgba(124,58,237,0.2); }
  .nav-item .nav-icon { width:18px; text-align:center; font-size:16px; }
  .main { flex:1; overflow-y:auto; background:var(--bg); }
  .topbar {
    display:flex; align-items:center; justify-content:space-between;
    padding:16px 28px; border-bottom:1px solid var(--border); position:sticky; top:0;
    background:rgba(13,13,18,0.85); backdrop-filter:blur(12px); z-index:10;
  }
  .topbar-title { font-family:var(--font-head); font-size:18px; font-weight:700; }
  .topbar-actions { display:flex; align-items:center; gap:12px; }
  .avatar { width:36px;height:36px; border-radius:50%; background:var(--accent);
    display:flex;align-items:center;justify-content:center; font-weight:700; font-size:14px; cursor:pointer; }
  .icon-btn { width:36px;height:36px; border-radius:var(--radius-sm); background:var(--surface2);
    display:flex;align-items:center;justify-content:center; font-size:16px; color:var(--text2);
    transition:all .2s; cursor:pointer; }
  .icon-btn:hover { background:var(--surface3); color:var(--text); }
  .page { padding:28px; animation:fadeIn .3s ease; }

  /* ── Cards ── */
  .card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:20px; }
  .card-sm { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:16px; }
  .stat-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:24px; }
  .stat-card {
    background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:18px;
    display:flex; flex-direction:column; gap:6px; transition:all .2s;
  }
  .stat-card:hover { border-color:var(--border2); transform:translateY(-1px); }
  .stat-icon { font-size:20px; margin-bottom:2px; }
  .stat-val { font-family:var(--font-head); font-size:22px; font-weight:700; }
  .stat-label { font-size:12px; color:var(--text3); }

  /* ── Progress bar ── */
  .prog-bar { height:4px; background:var(--surface3); border-radius:2px; overflow:hidden; }
  .prog-fill { height:100%; border-radius:2px; background:linear-gradient(90deg,var(--accent),var(--accent2));
    transition:width .6s cubic-bezier(.4,0,.2,1); }

  /* ── Course card ── */
  .course-card {
    background:var(--surface); border:1px solid var(--border); border-radius:var(--radius);
    padding:18px; display:flex; align-items:center; gap:16px; transition:all .25s; cursor:pointer;
  }
  .course-card:hover { border-color:rgba(124,58,237,0.4); background:var(--surface2); }
  .course-card.locked { opacity:.55; cursor:default; }
  .course-icon { width:42px;height:42px; border-radius:10px; background:rgba(124,58,237,0.15);
    display:flex;align-items:center;justify-content:center; font-size:20px; flex-shrink:0; }
  .play-btn { width:34px;height:34px; background:var(--accent); border-radius:50%;
    display:flex;align-items:center;justify-content:center; font-size:14px; margin-left:auto;
    transition:transform .2s; flex-shrink:0; }
  .play-btn:hover { transform:scale(1.1); }

  /* ── Badges ── */
  .badge { display:inline-flex;align-items:center;gap:4px; padding:3px 9px; border-radius:20px;
    font-size:11px; font-weight:500; }
  .badge-purple { background:rgba(124,58,237,0.15); color:var(--accent2); border:1px solid rgba(124,58,237,0.25); }
  .badge-green  { background:rgba(34,197,94,0.12);  color:#4ade80; border:1px solid rgba(34,197,94,0.2); }
  .badge-amber  { background:rgba(245,158,11,0.12); color:#fbbf24; border:1px solid rgba(245,158,11,0.2); }
  .badge-sky    { background:rgba(56,189,248,0.12); color:#7dd3fc; border:1px solid rgba(56,189,248,0.2); }
  .badge-rose   { background:rgba(244,63,94,0.12);  color:#fb7185; border:1px solid rgba(244,63,94,0.2); }

  /* ── Buttons ── */
  .btn { display:inline-flex;align-items:center;gap:8px; padding:10px 20px; border-radius:var(--radius-sm);
    font-size:14px; font-weight:500; transition:all .2s; cursor:pointer; }
  .btn-primary { background:var(--accent); color:#fff; }
  .btn-primary:hover { background:#6d28d9; }
  .btn-ghost { background:transparent; color:var(--text2); border:1px solid var(--border2); }
  .btn-ghost:hover { background:var(--surface2); color:var(--text); }
  .btn-sm { padding:7px 14px; font-size:13px; }

  /* ── Auth ── */
  .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center;
    background:var(--bg); padding:20px; }
  .auth-card { width:420px; background:var(--surface); border:1px solid var(--border);
    border-radius:20px; padding:36px; animation:fadeUp .5s ease; }
  .auth-logo { text-align:center; margin-bottom:28px; }
  .auth-logo-icon { width:52px;height:52px; background:var(--accent); border-radius:14px;
    display:flex;align-items:center;justify-content:center; font-size:26px; margin:0 auto 10px; }
  .input-group { margin-bottom:16px; }
  .input-label { font-size:13px; color:var(--text2); margin-bottom:6px; display:block; }
  .input-field {
    width:100%; padding:11px 14px; background:var(--surface2); border:1px solid var(--border2);
    border-radius:var(--radius-sm); color:var(--text); font-size:14px; transition:border .2s;
  }
  .input-field:focus { border-color:var(--accent); }
  .input-field::placeholder { color:var(--text3); }
  .auth-divider { display:flex;align-items:center;gap:12px;margin:16px 0;color:var(--text3);font-size:12px; }
  .auth-divider::before,.auth-divider::after { content:'';flex:1;height:1px;background:var(--border); }

  /* ── Onboarding ── */
  .onboard-wrap { min-height:100vh; background:var(--bg); display:flex; align-items:center;
    justify-content:center; padding:20px; }
  .onboard-card { width:580px; background:var(--surface); border:1px solid var(--border);
    border-radius:22px; padding:40px; animation:fadeUp .5s ease; }
  .step-dots { display:flex;gap:6px;margin-bottom:28px; }
  .step-dot { height:4px;border-radius:2px;background:var(--surface3);transition:all .3s;width:14px; }
  .step-dot.active { background:var(--accent); width:28px; }
  .step-dot.done   { background:var(--accent2); }
  .goal-grid { display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0; }
  .goal-card {
    padding:14px 16px; background:var(--surface2); border:2px solid var(--border);
    border-radius:var(--radius); cursor:pointer; transition:all .2s;
  }
  .goal-card:hover   { border-color:rgba(124,58,237,0.4); }
  .goal-card.selected{ border-color:var(--accent); background:rgba(124,58,237,0.1); }
  .goal-card-icon  { font-size:22px; margin-bottom:6px; }
  .goal-card-title { font-size:14px; font-weight:600; margin-bottom:2px; }
  .goal-card-sub   { font-size:12px; color:var(--text3); }

  /* ── AI Chat ── */
  .chat-panel {
    position:fixed; right:0; top:0; bottom:0; width:380px; background:var(--surface);
    border-left:1px solid var(--border); display:flex; flex-direction:column; z-index:50;
    animation:slideIn .3s ease;
  }
  .chat-header { padding:16px 18px; border-bottom:1px solid var(--border);
    display:flex;align-items:center;justify-content:space-between; }
  .chat-messages { flex:1; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:12px; }
  .chat-msg { max-width:85%; animation:fadeUp .3s ease; }
  .chat-msg.user { align-self:flex-end; }
  .chat-msg.ai   { align-self:flex-start; }
  .chat-bubble { padding:10px 14px; border-radius:14px; font-size:13.5px; line-height:1.55; }
  .chat-msg.user .chat-bubble { background:var(--accent); color:#fff; border-bottom-right-radius:4px; }
  .chat-msg.ai   .chat-bubble { background:var(--surface2); color:var(--text); border-bottom-left-radius:4px;
    border:1px solid var(--border); }
  .chat-input-row { padding:14px; border-top:1px solid var(--border); display:flex; gap:8px; }
  .chat-input { flex:1; padding:10px 14px; background:var(--surface2); border:1px solid var(--border2);
    border-radius:10px; color:var(--text); font-size:13px; resize:none; max-height:80px; }
  .chat-input:focus { border-color:var(--accent); }
  .chat-send { width:38px;height:38px; background:var(--accent); border-radius:10px;
    display:flex;align-items:center;justify-content:center; font-size:16px; color:#fff;
    transition:all .2s; flex-shrink:0; align-self:flex-end; }
  .chat-send:hover { background:#6d28d9; }
  .ai-fab {
    position:fixed; bottom:24px; right:24px; width:54px;height:54px; background:var(--accent);
    border-radius:50%; display:flex;align-items:center;justify-content:center; font-size:22px;
    box-shadow:0 0 24px var(--accent-glow); cursor:pointer; z-index:40; transition:all .2s;
    animation:fadeUp .5s ease;
  }
  .ai-fab:hover { transform:scale(1.08); background:#6d28d9; }
  .typing { display:flex;gap:4px;padding:8px 12px; }
  .typing span { width:7px;height:7px;background:var(--text3);border-radius:50%;
    animation:pulse 1.2s ease infinite; }
  .typing span:nth-child(2){animation-delay:.2s}
  .typing span:nth-child(3){animation-delay:.4s}

  /* ── Path step ── */
  .path-step { display:flex;gap:14px;padding:14px;background:var(--surface2);
    border-radius:var(--radius);border:1px solid var(--border);margin-bottom:10px; }
  .path-step-num { width:28px;height:28px;border-radius:50%;background:var(--accent);
    display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0; }

  /* ── Mentor card ── */
  .mentor-card { display:flex;gap:14px;padding:16px;background:var(--surface);
    border:1px solid var(--border);border-radius:var(--radius);transition:all .2s;cursor:pointer; }
  .mentor-card:hover { border-color:rgba(124,58,237,0.4);background:var(--surface2); }
  .mentor-avatar { width:46px;height:46px;border-radius:50%;display:flex;align-items:center;
    justify-content:center;font-size:20px;flex-shrink:0; }

  /* ── Resource card ── */
  .resource-card { padding:16px;background:var(--surface);border:1px solid var(--border);
    border-radius:var(--radius);transition:all .2s;cursor:pointer; }
  .resource-card:hover { border-color:var(--border2);transform:translateY(-2px); }

  /* ── Certificate ── */
  .cert-card { background:linear-gradient(135deg,#1c1028,#14141c);
    border:1px solid rgba(124,58,237,0.3);border-radius:var(--radius);padding:24px;
    position:relative;overflow:hidden; }
  .cert-glow { position:absolute;top:-30px;right:-30px;width:120px;height:120px;
    background:radial-gradient(circle,rgba(124,58,237,0.3),transparent 70%); }

  /* ── Heatmap ── */
  .heatmap-grid { display:grid;grid-template-columns:repeat(26,1fr);gap:3px; }
  .hm-cell { width:12px;height:12px;border-radius:2px;background:var(--surface3); }
  .hm-cell.lv1{background:rgba(124,58,237,0.25)}
  .hm-cell.lv2{background:rgba(124,58,237,0.5)}
  .hm-cell.lv3{background:rgba(124,58,237,0.75)}
  .hm-cell.lv4{background:var(--accent)}

  /* ── Lesson row ── */
  .lesson-row { display:flex;align-items:center;gap:12px;padding:12px 14px;
    background:var(--surface2);border-radius:var(--radius-sm);cursor:pointer;
    border:1px solid var(--border);transition:all .2s;margin-bottom:6px; }
  .lesson-row:hover { border-color:rgba(124,58,237,0.3); }
  .lesson-row.done { opacity:.7; }

  /* ── Section labels ── */
  .section-label { font-size:11px;font-weight:600;color:var(--text3);
    text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px; }

  /* ── Utilities ── */
  .divider { height:1px;background:var(--border);margin:20px 0; }
  @media(max-width:900px){
    .stat-grid{grid-template-columns:repeat(2,1fr)}
    .chat-panel{width:100%}
    .sidebar{width:180px;min-width:180px}
  }
`;

/* ══════════════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════════════ */
const GOAL_OPTIONS: GoalOption[] = [
  { id:"medicine", icon:"", title:"Medicine / Healthcare",  sub:"MBBS, nursing, pharmacy…",   paths:["Pre-med foundation","Medical entrance prep","Clinical skills","Research methods"] },
  { id:"tech",     icon:"", title:"Tech & Engineering",      sub:"CS, software, data…",         paths:["Programming basics","Data structures","System design","Interview prep"] },
  { id:"cyber",    icon:"", title:"Cybersecurity",           sub:"SOC, VAPT, forensics…",       paths:["Networking fundamentals","Linux essentials","Ethical hacking","SOC operations"] },
  { id:"business", icon:"", title:"Business & Finance",      sub:"MBA, CFA, accounting…",       paths:["Finance basics","Business strategy","Leadership","Case prep"] },
  { id:"design",   icon:"", title:"Design & Creative",       sub:"UI/UX, product, brand…",      paths:["Design thinking","Figma mastery","Portfolio build","UX research"] },
  { id:"language", icon:"", title:"Language & Study Abroad", sub:"IELTS, Germany, USA…",        paths:["Language prep","Application guidance","Visa & docs","Cultural onboarding"] },
];

const COUNTRY_OPTIONS: string[] = ["Germany","USA","UK","Canada","Australia","India","Netherlands","Ireland","Other"];
const LEVEL_OPTIONS: string[]   = ["Complete beginner","Some background knowledge","Intermediate","Advanced"];

const COURSES_DB: Record<string, Course[]> = {
  medicine: [
    { id:"m1", title:"Pre-Med Biology Fundamentals", lessons:20, done:14, icon:"🧬", tag:"Foundation", desc:"Cell biology, genetics, physiology for medical aspirants." },
    { id:"m2", title:"Medical Entrance Exam Prep",   lessons:18, done:8,  icon:"📝", tag:"Exam Prep",  desc:"Strategy, mock tests, and topic-wise revision." },
    { id:"m3", title:"German Language for Medicine", lessons:24, done:0,  icon:"🇩🇪", tag:"Language",  desc:"Medical German: B2 to C1 for Approbation." },
    { id:"m4", title:"Clinical Skills Simulation",   lessons:15, done:0,  icon:"🩺", tag:"Skills",     desc:"History-taking, OSCE practice, clinical reasoning.", locked:true },
  ],
  tech: [
    { id:"t1", title:"Python Programming",         lessons:22, done:18, icon:"🐍", tag:"Core",     desc:"From syntax to OOP and automation." },
    { id:"t2", title:"Data Structures & Algos",    lessons:20, done:6,  icon:"🗂️", tag:"DSA",      desc:"Arrays, trees, graphs, and complexity." },
    { id:"t3", title:"System Design Fundamentals", lessons:16, done:0,  icon:"🏗️", tag:"Design",   desc:"Scalability, databases, microservices." },
    { id:"t4", title:"Interview Prep Bootcamp",    lessons:12, done:0,  icon:"💼", tag:"Career",   desc:"Mock interviews, resume, and negotiation.", locked:true },
  ],
  cyber: [
    { id:"c1", title:"Network Security Fundamentals", lessons:18, done:13, icon:"🌐", tag:"Foundation", desc:"TCP/IP, firewalls, VPNs, and network defense." },
    { id:"c2", title:"VAPT: Web Application Testing",  lessons:24, done:9,  icon:"🕷️", tag:"Offensive",  desc:"OWASP Top 10, Burp Suite, SQLi, XSS." },
    { id:"c3", title:"SOC Analyst Playbook",           lessons:20, done:0,  icon:"🛡️", tag:"Defensive",  desc:"SIEM, threat hunting, incident response.", locked:true },
    { id:"c4", title:"Linux for Security Ops",         lessons:16, done:0,  icon:"🐧", tag:"Tools",      desc:"Bash scripting, privilege escalation, hardening.", locked:true },
  ],
  business: [
    { id:"b1", title:"Finance Fundamentals", lessons:18, done:10, icon:"💰", tag:"Core",       desc:"Accounting, financial statements, valuation." },
    { id:"b2", title:"Business Strategy",    lessons:14, done:4,  icon:"♟️", tag:"Strategy",   desc:"Porter, Blue Ocean, competitive analysis." },
    { id:"b3", title:"MBA Case Prep",        lessons:16, done:0,  icon:"📚", tag:"Exam Prep",  desc:"Frameworks, cases, and mock interviews.", locked:true },
    { id:"b4", title:"Leadership Mastery",   lessons:12, done:0,  icon:"🏆", tag:"Soft Skills",desc:"Communication, team management, EQ.", locked:true },
  ],
  design: [
    { id:"d1", title:"Design Thinking",     lessons:14, done:12, icon:"💡", tag:"Foundation", desc:"Empathy, ideation, prototyping methodologies." },
    { id:"d2", title:"Figma Mastery",       lessons:20, done:7,  icon:"🎛️", tag:"Tools",      desc:"Components, auto-layout, and dev handoff." },
    { id:"d3", title:"UX Research Methods", lessons:16, done:0,  icon:"🔍", tag:"Research",   desc:"User interviews, usability testing, analysis." },
    { id:"d4", title:"Portfolio Build",     lessons:10, done:0,  icon:"🖼️", tag:"Career",     desc:"Case studies, presentation, and outreach.", locked:true },
  ],
  language: [
    { id:"l1", title:"IELTS / TestDaF Preparation", lessons:20, done:12, icon:"📖", tag:"Language",    desc:"All four skills: reading, writing, listening, speaking." },
    { id:"l2", title:"University Application Guide", lessons:12, done:5,  icon:"🎓", tag:"Admissions",  desc:"SOP, LOR, application portals, deadlines." },
    { id:"l3", title:"Visa & Documentation Process", lessons:10, done:0,  icon:"📂", tag:"Logistics",   desc:"Blocked account, health insurance, registration." },
    { id:"l4", title:"Cultural Onboarding Abroad",   lessons:8,  done:0,  icon:"🏙️", tag:"Life Abroad", desc:"Housing, banking, transport, social integration.", locked:true },
  ],
};

const MENTORS: Mentor[] = [
  { name:"Dr. Priya Menon",   role:"Medical Education",      flag:"🇩🇪", rating:"4.9", sessions:142, avatar:"👩‍⚕️", bg:"#1a1028" },
  { name:"Alex Hoffman",      role:"Cybersecurity Lead",     flag:"🇺🇸", rating:"4.8", sessions:98,  avatar:"👨‍💻", bg:"#0f1a1f" },
  { name:"Sarah Chen",        role:"UX & Product Design",    flag:"🇨🇦", rating:"5.0", sessions:76,  avatar:"👩‍🎨", bg:"#101a10" },
  { name:"Raj Krishnamurthy", role:"Full Stack Engineering", flag:"🇮🇳", rating:"4.7", sessions:113, avatar:"👨‍💼", bg:"#1a1510" },
];

const RESOURCES: Resource[] = [
  { icon:"", title:"DAAD Scholarship Guide 2026",  type:"PDF",      tag:"badge-sky"    },
  { icon:"", title:"Medical German Crash Course",   type:"Video",    tag:"badge-purple" },
  { icon:"", title:"OSCE Station Checklist",        type:"Template", tag:"badge-green"  },
  { icon:"", title:"IELTS Score Calculator",        type:"Tool",     tag:"badge-amber"  },
  { icon:"", title:"Germany Blocked Account Guide", type:"Article",  tag:"badge-rose"   },
  { icon:"", title:"Study Abroad Roadmap 2026",    type:"PDF",      tag:"badge-sky"    },
];

const LESSONS_DUMMY: string[] = [
  "Introduction & Overview","Core Concepts Part 1","Core Concepts Part 2","Practical Exercise",
  "Case Study Analysis","Deep Dive: Advanced Topics","Lab Session","Assessment & Quiz",
  "Revision & Summary","Final Project",
];

/* ══════════════════════════════════════════════════════════
   AI HELPER
══════════════════════════════════════════════════════════ */
async function callAI(
  messages: Array<{ role: string; content: string }>,
  systemPrompt: string
): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    }),
  });
  const data = await res.json();
  return (
    (data.content as Array<{ text?: string }>)
      ?.map((b) => b.text ?? "")
      .join("") ?? "Sorry, I couldn't respond right now."
  );
}

/* ══════════════════════════════════════════════════════════
   COMPONENTS
══════════════════════════════════════════════════════════ */

/* ── Typing indicator ── */
function TypingDots(): JSX.Element {
  return (
    <div className="typing">
      <span /><span /><span />
    </div>
  );
}

/* ── AI Chat Panel ── */
interface ChatPanelProps {
  user: User;
  goal: GoalData | null;
  onClose: () => void;
}

function ChatPanel({ user, goal, onClose }: ChatPanelProps): JSX.Element {
  const goalLabel =
    GOAL_OPTIONS.find((g) => g.id === goal?.goalId)?.title ?? "your chosen field";
  const countryStr = goal?.country ? ` in ${goal.country}` : "";

  const systemPrompt = `You are Edu, an expert AI mentor on EdCubator LMS.
The student's name is ${user.name}. Their goal: ${goalLabel}${countryStr}. Level: ${goal?.level ?? "beginner"}.
Be warm, concise, specific and actionable. Give practical guidance. Use bullet points for lists.
When suggesting resources, reference modules on the platform. Keep replies under 200 words unless asked for detail.`;

  const [msgs, setMsgs] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: `Hi ${user.name}! 👋 I'm **Edu**, your AI mentor. I see you're aiming for **${goalLabel}${countryStr}**.\n\nI'm here to guide you every step of the way — learning paths, study tips, application advice, anything. What would you like to work on first?`,
    },
  ]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  const send = async (): Promise<void> => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const newMsgs: ChatMessage[] = [...msgs, { role: "user", text }];
    setMsgs(newMsgs);
    setLoading(true);
    try {
      const history = newMsgs.map((m) => ({
        role: m.role === "ai" ? "assistant" : "user",
        content: m.text,
      }));
      const reply = await callAI(history, systemPrompt);
      setMsgs((m) => [...m, { role: "ai", text: reply }]);
    } catch {
      setMsgs((m) => [...m, { role: "ai", text: "Connection issue. Please try again." }]);
    }
    setLoading(false);
  };

  const renderText = (t: string): string =>
    t.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>");

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: "50%", background: "var(--accent)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
            }}
          >
            🤖
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Edu — AI Mentor</div>
            <div
              style={{ fontSize: 11, color: "var(--green)", display: "flex", alignItems: "center", gap: 4 }}
            >
              <span
                style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", display: "inline-block" }}
              />
              Online
            </div>
          </div>
        </div>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </div>

      <div className="chat-messages">
        {msgs.map((m, i) => (
          <div key={i} className={`chat-msg ${m.role}`}>
            {m.role === "ai" && (
              <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 4 }}>Edu</div>
            )}
            <div
              className="chat-bubble"
              dangerouslySetInnerHTML={{ __html: renderText(m.text) }}
            />
          </div>
        ))}
        {loading && (
          <div className="chat-msg ai">
            <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 4 }}>Edu</div>
            <div className="chat-bubble" style={{ padding: 4 }}>
              <TypingDots />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <textarea
          className="chat-input"
          placeholder="Ask me anything…"
          value={input}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setInput(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
        />
        <button className="chat-send" onClick={send} disabled={loading}>➤</button>
      </div>
    </div>
  );
}

/* ── Auth Screen ── */
interface AuthScreenProps {
  onAuth: (user: User, isNew: boolean) => void;
}

function AuthScreen({ onAuth }: AuthScreenProps): JSX.Element {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState<{ name: string; email: string; password: string }>({
    name: "", email: "", password: "",
  });
  const [err, setErr] = useState<string>("");

  const submit = (): void => {
    if (!form.email || !form.password) { setErr("Please fill all fields."); return; }
    if (mode === "register" && !form.name) { setErr("Name is required."); return; }
    onAuth(
      { name: form.name || form.email.split("@")[0], email: form.email },
      mode === "register"
    );
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🧠</div>
          <div style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800 }}>
            EdCubator LMS
          </div>
          <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>
            Your AI-powered learning platform
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setErr(""); }}
              style={{
                flex: 1, padding: "9px", borderRadius: "var(--radius-sm)",
                fontSize: 13, fontWeight: 600,
                background: mode === m ? "var(--accent)" : "var(--surface2)",
                color: mode === m ? "#fff" : "var(--text2)",
                border: mode === m ? "none" : "1px solid var(--border)",
              }}
            >
              {m === "login" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        {mode === "register" && (
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input
              className="input-field"
              placeholder="Ananya Sharma"
              value={form.name}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setForm((f) => ({ ...f, name: e.target.value }))
              }
            />
          </div>
        )}

        <div className="input-group">
          <label className="input-label">Email</label>
          <input
            className="input-field"
            type="email"
            placeholder="you@email.com"
            value={form.email}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setForm((f) => ({ ...f, email: e.target.value }))
            }
          />
        </div>

        <div className="input-group">
          <label className="input-label">Password</label>
          <input
            className="input-field"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setForm((f) => ({ ...f, password: e.target.value }))
            }
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && submit()}
          />
        </div>

        {err && <div style={{ fontSize: 12, color: "var(--rose)", marginBottom: 12 }}>{err}</div>}

        <button
          className="btn btn-primary"
          style={{ justifyContent: "center", width: "100%" }}
          onClick={submit}
        >
          {mode === "login" ? "Sign In →" : "Create Account →"}
        </button>

        <div className="auth-divider">Quick demo</div>
        <button
          className="btn btn-ghost"
          style={{ justifyContent: "center", width: "100%", fontSize: 13 }}
          onClick={() => onAuth({ name: "Ananya", email: "ananya@demo.com" }, false)}
        >
          👤 Demo as Ananya
        </button>
      </div>
    </div>
  );
}

/* ── Onboarding ── */
interface OnboardingProps {
  user: User;
  onDone: (data: GoalData) => void;
}

function Onboarding({ user, onDone }: OnboardingProps): JSX.Element {
  const [step, setStep]     = useState<number>(0);
  const [data, setData]     = useState<GoalData>({
    goalId: "", country: "Germany", level: "Complete beginner", customGoal: "",
  });
  const [aiPath, setAiPath] = useState<AiPath | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const generatePath = async (): Promise<void> => {
    setLoading(true);
    const goalOpt = GOAL_OPTIONS.find((g) => g.id === data.goalId);
    const prompt = `Student: ${user.name}. Goal: ${goalOpt?.title}. Country: ${data.country}. Level: ${data.level}. Custom note: "${data.customGoal}".
Generate a personalised 5-step learning roadmap. Return JSON: { "summary": "2-sentence personalised intro", "steps": [{"step":1,"title":"...","desc":"...","duration":"..."},...] }
Return ONLY valid JSON, no markdown.`;
    try {
      const res = await callAI(
        [{ role: "user", content: prompt }],
        "You are an expert education advisor. Return only valid JSON."
      );
      const clean = res.replace(/```json|```/g, "").trim();
      setAiPath(JSON.parse(clean) as AiPath);
    } catch {
      const fallback = GOAL_OPTIONS.find((g) => g.id === data.goalId);
      setAiPath({
        summary: `Great choice ${user.name}! Here's your personalised path toward ${fallback?.title}.`,
        steps: (fallback?.paths ?? []).map((p, i) => ({
          step: i + 1,
          title: p,
          desc: "Tailored modules will be assigned.",
          duration: "2–4 weeks",
        })),
      });
    }
    setLoading(false);
    setStep(3);
  };

  return (
    <div className="onboard-wrap">
      <div className="onboard-card">
        {/* Step dots */}
        <div className="step-dots">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`step-dot ${i === step ? "active" : i < step ? "done" : ""}`}
            />
          ))}
        </div>

        {/* Step 0 — Welcome */}
        {step === 0 && (
          <div className="fade-up">
            <div style={{ fontSize: 36, marginBottom: 12 }}>👋</div>
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: 26, fontWeight: 800, marginBottom: 8 }}>
              Welcome, {user.name}!
            </h2>
            <p style={{ color: "var(--text2)", lineHeight: 1.65, marginBottom: 24 }}>
              EdCubator uses AI to build a learning path specifically for <em>your</em> goals.
              Let's take 2 minutes to understand what you're working toward.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => setStep(1)}
              style={{ width: "100%", justifyContent: "center" }}
            >
              Let's get started →
            </button>
          </div>
        )}

        {/* Step 1 — Goal */}
        {step === 1 && (
          <div className="fade-up">
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
              What's your main goal?
            </h2>
            <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 16 }}>
              Choose the area that best matches what you want to achieve.
            </p>
            <div className="goal-grid">
              {GOAL_OPTIONS.map((g) => (
                <div
                  key={g.id}
                  className={`goal-card ${data.goalId === g.id ? "selected" : ""}`}
                  onClick={() => setData((d) => ({ ...d, goalId: g.id }))}
                >
                  <div className="goal-card-icon">{g.icon}</div>
                  <div className="goal-card-title">{g.title}</div>
                  <div className="goal-card-sub">{g.sub}</div>
                </div>
              ))}
            </div>
            <div className="input-group" style={{ marginTop: 8 }}>
              <label className="input-label">Anything specific? (optional)</label>
              <input
                className="input-field"
                placeholder="e.g. MBBS in Germany, ML engineer at Google…"
                value={data.customGoal}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setData((d) => ({ ...d, customGoal: e.target.value }))
                }
              />
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setStep(0)}>← Back</button>
              <button
                className="btn btn-primary"
                style={{ flex: 1, justifyContent: "center" }}
                disabled={!data.goalId}
                onClick={() => setStep(2)}
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Details */}
        {step === 2 && (
          <div className="fade-up">
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
              A little more about you
            </h2>
            <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 20 }}>
              This helps us calibrate your learning path.
            </p>
            <div className="input-group">
              <label className="input-label">Target country / institution</label>
              <select
                className="input-field"
                value={data.country}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setData((d) => ({ ...d, country: e.target.value }))
                }
                style={{ background: "var(--surface2)", cursor: "pointer" }}
              >
                {COUNTRY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Current level</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
                {LEVEL_OPTIONS.map((l) => (
                  <label
                    key={l}
                    style={{
                      display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
                      padding: "9px 12px", borderRadius: "var(--radius-sm)",
                      background: data.level === l ? "rgba(124,58,237,0.1)" : "var(--surface2)",
                      border: `1px solid ${data.level === l ? "var(--accent)" : "var(--border)"}`,
                      transition: "all .2s",
                    }}
                  >
                    <input
                      type="radio"
                      name="level"
                      checked={data.level === l}
                      onChange={() => setData((d) => ({ ...d, level: l }))}
                      style={{ accentColor: "var(--accent)" }}
                    />
                    <span style={{ fontSize: 14 }}>{l}</span>
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)}>← Back</button>
              <button
                className="btn btn-primary"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={generatePath}
              >
                {loading ? "🤖 Building your path…" : "Generate My Path →"}
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — AI path result */}
        {step === 3 && aiPath && (
          <div className="fade-up">
            <div style={{ fontSize: 28, marginBottom: 10 }}>🎯</div>
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
              Your personalised path
            </h2>
            <p style={{ color: "var(--text2)", fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
              {aiPath.summary}
            </p>
            <div style={{ maxHeight: 280, overflowY: "auto", paddingRight: 4 }}>
              {aiPath.steps?.map((s, i) => (
                <div
                  key={i}
                  className="path-step fade-up"
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <div className="path-step-num">{s.step}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{s.title}</div>
                    <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>{s.desc}</div>
                    <span className="badge badge-purple" style={{ fontSize: 10 }}>⏱ {s.duration}</span>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%", justifyContent: "center", marginTop: 20 }}
              onClick={() => onDone(data)}
            >
              🚀 Enter the platform →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Dashboard ── */
interface DashboardProps {
  user: User;
  goal: GoalData | null;
  courses: Course[];
  onOpenCourse: (c: Course) => void;
}

function Dashboard({ user, goal, courses, onOpenCourse }: DashboardProps): JSX.Element {
  const goalData = GOAL_OPTIONS.find((g) => g.id === goal?.goalId);
  const totalLessons = courses.reduce((a, c) => a + c.lessons, 0);
  const doneLessons  = courses.reduce((a, c) => a + c.done, 0);
  const careerScore  = Math.round((doneLessons / totalLessons) * 100);

  const stats: StatItem[] = [
    { icon: "🔥", val: "12 days",                      label: "Streak",       color: "#f97316" },
    { icon: "✅", val: `${doneLessons}/${totalLessons}`, label: "Lessons Done", color: "var(--green)" },
    { icon: "📈", val: `${careerScore}/100`,             label: "Career Score", color: "var(--accent2)" },
    { icon: "📅", val: "3 days",                         label: "Next Session", color: "var(--sky)" },
  ];

  return (
    <div className="page">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 800 }}>
            Welcome back, {user.name} 👋
          </h1>
          <div style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>
            {goalData
              ? `${goalData.icon} Working toward: ${goalData.title}${goal?.country ? ` in ${goal.country}` : ""}`
              : "Let's keep learning!"}
          </div>
        </div>
        <span className="badge badge-purple" style={{ fontSize: 12, padding: "6px 12px" }}>
          🔒 Preview Mode
        </span>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card fade-up" style={{ animationDelay: `${i * 0.07}s` }}>
            <div className="stat-icon" style={{ color: s.color }}>{s.icon}</div>
            <div className="stat-val">{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Active courses */}
      <div className="section-label" style={{ marginTop: 8 }}>ACTIVE COURSES</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {courses.slice(0, 4).map((c, i) => {
          const pct = Math.round((c.done / c.lessons) * 100);
          return (
            <div
              key={c.id}
              className={`course-card fade-up ${c.locked ? "locked" : ""}`}
              style={{ animationDelay: `${i * 0.07}s` }}
              onClick={() => !c.locked && onOpenCourse(c)}
            >
              <div className="course-icon">{c.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{c.title}</span>
                  {c.locked && <span style={{ fontSize: 11, color: "var(--text3)" }}>🔒 Locked</span>}
                </div>
                <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 8 }}>
                  {c.done}/{c.lessons} lessons
                </div>
                <div className="prog-bar">
                  <div className="prog-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <div style={{ fontSize: 13, color: "var(--text3)", minWidth: 36, textAlign: "right" }}>
                {pct}%
              </div>
              {!c.locked && <div className="play-btn">▶</div>}
            </div>
          );
        })}
      </div>

      {/* Quick actions */}
      <div className="section-label" style={{ marginTop: 24 }}>QUICK ACTIONS</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
        {[
          { icon: "🤖", title: "Ask AI Mentor",    sub: "Get instant guidance", color: "var(--accent)" },
          { icon: "📅", title: "Book a Mentor",    sub: "1:1 session",          color: "#0ea5e9" },
          { icon: "🏆", title: "View Certificates",sub: "Your achievements",    color: "#f59e0b" },
        ].map((a, i) => (
          <div
            key={i}
            className="card-sm fade-up"
            style={{ cursor: "pointer", animationDelay: `${i * 0.07}s`, transition: "all .2s" }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = a.color)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
          >
            <div style={{ fontSize: 24, marginBottom: 8 }}>{a.icon}</div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{a.title}</div>
            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{a.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── My Labs ── */
interface MyLabsProps {
  courses: Course[];
  onOpenCourse: (c: Course) => void;
}

function MyLabs({ courses, onOpenCourse }: MyLabsProps): JSX.Element {
  return (
    <div className="page">
      <h1 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
        My Labs & Courses
      </h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 24 }}>
        All modules in your learning path.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {courses.map((c, i) => {
          const pct = Math.round((c.done / c.lessons) * 100);
          return (
            <div
              key={c.id}
              className={`course-card fade-up ${c.locked ? "locked" : ""}`}
              style={{ animationDelay: `${i * 0.06}s` }}
              onClick={() => !c.locked && onOpenCourse(c)}
            >
              <div className="course-icon" style={{ width: 50, height: 50, fontSize: 24 }}>{c.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{c.title}</span>
                  <span className="badge badge-purple" style={{ fontSize: 10 }}>{c.tag}</span>
                  {c.locked && <span style={{ fontSize: 11, color: "var(--text3)" }}>🔒 Locked</span>}
                </div>
                <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 10, lineHeight: 1.5 }}>
                  {c.desc}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div className="prog-bar"><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
                  </div>
                  <span style={{ fontSize: 12, color: "var(--text3)", minWidth: 36 }}>{pct}%</span>
                  <span style={{ fontSize: 12, color: "var(--text3)" }}>{c.done}/{c.lessons} lessons</span>
                </div>
              </div>
              {!c.locked && <div className="play-btn">▶</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Course Detail ── */
interface CourseDetailProps {
  course: Course;
  onBack: () => void;
}

interface Lesson {
  id: number;
  title: string;
  done: boolean;
}

function CourseDetail({ course, onBack }: CourseDetailProps): JSX.Element {
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(
    course.done > 0 ? course.done - 1 : 0
  );
  const pct = Math.round((course.done / course.lessons) * 100);
  const lessons: Lesson[] = Array.from({ length: course.lessons }, (_, i) => ({
    id: i,
    title:
      LESSONS_DUMMY[i % LESSONS_DUMMY.length] +
      (i >= LESSONS_DUMMY.length ? ` ${Math.floor(i / LESSONS_DUMMY.length) + 1}` : ""),
    done: i < course.done,
  }));

  return (
    <div className="page">
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>
        ← Back
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20, alignItems: "start" }}>
        {/* Viewer */}
        <div>
          <div
            style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: "var(--radius)", aspectRatio: "16/9",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 16, fontSize: 48, color: "var(--text3)",
            }}
          >
            ▶️
          </div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
            {course.title}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span className="badge badge-purple">{course.tag}</span>
            <span style={{ fontSize: 12, color: "var(--text3)" }}>{course.lessons} lessons</span>
          </div>
          <div className="prog-bar" style={{ height: 6, marginBottom: 8 }}>
            <div className="prog-fill" style={{ width: `${pct}%` }} />
          </div>
          <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 20 }}>
            {pct}% complete · {course.done} of {course.lessons} lessons done
          </div>
          <div className="card">
            <div className="section-label">NOW STUDYING</div>
            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
              {lessons[activeLessonIdx]?.title}
            </h3>
            <p style={{ color: "var(--text2)", fontSize: 14, lineHeight: 1.7 }}>
              This lesson covers core concepts from {course.title}. Work through the material,
              complete any exercises, and submit your lab artifact when prompted. Your mentor will
              provide async feedback within 24 hours.
            </p>
            <button className="btn btn-primary" style={{ marginTop: 16 }}>
              Mark Complete ✓
            </button>
          </div>
        </div>

        {/* Lesson list */}
        <div>
          <div className="section-label">COURSE LESSONS</div>
          <div style={{ maxHeight: "calc(100vh - 240px)", overflowY: "auto" }}>
            {lessons.map((l, i) => (
              <div
                key={l.id}
                className={`lesson-row ${l.done ? "done" : ""}`}
                style={{
                  background: i === activeLessonIdx ? "rgba(124,58,237,0.1)" : "var(--surface2)",
                  borderColor: i === activeLessonIdx ? "var(--accent)" : "var(--border)",
                }}
                onClick={() => setActiveLessonIdx(i)}
              >
                <div
                  style={{
                    width: 24, height: 24, borderRadius: "50%", flexShrink: 0, fontSize: 12,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: l.done ? "var(--green)" : i === activeLessonIdx ? "var(--accent)" : "var(--surface3)",
                    color: "#fff",
                  }}
                >
                  {l.done ? "✓" : i + 1}
                </div>
                <span style={{ fontSize: 13, color: i === activeLessonIdx ? "var(--text)" : "var(--text2)" }}>
                  {l.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Mentors ── */
function MentorsPage(): JSX.Element {
  return (
    <div className="page">
      <h1 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
        Mentors
      </h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 24 }}>
        Book 1:1 or group sessions with expert mentors.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {MENTORS.map((m, i) => (
          <div key={i} className="mentor-card fade-up" style={{ animationDelay: `${i * 0.07}s` }}>
            <div className="mentor-avatar" style={{ background: m.bg, fontSize: 28 }}>
              {m.avatar}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>{m.name}</span>
                <span>{m.flag}</span>
              </div>
              <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 6 }}>{m.role}</div>
              <div style={{ display: "flex", gap: 10 }}>
                <span className="badge badge-amber">⭐ {m.rating}</span>
                <span className="badge badge-sky">💬 {m.sessions} sessions</span>
              </div>
            </div>
            <button className="btn btn-primary btn-sm">Book →</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Progress ── */
interface ProgressPageProps {
  courses: Course[];
}

function ProgressPage({ courses }: ProgressPageProps): JSX.Element {
  const totalLessons = courses.reduce((a, c) => a + c.lessons, 0);
  const doneLessons  = courses.reduce((a, c) => a + c.done, 0);
  const careerScore  = Math.round((doneLessons / totalLessons) * 100);
  const heatmap: number[] = Array.from({ length: 182 }, () =>
    Math.random() < 0.35 ? Math.floor(Math.random() * 4) + 1 : 0
  );

  return (
    <div className="page">
      <h1 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 24 }}>
        Progress & Analytics
      </h1>

      {/* Score card */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg,#1c1028,#14141c)",
          border: "1px solid rgba(124,58,237,0.3)", marginBottom: 20,
          position: "relative", overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute", top: -40, right: -40, width: 150, height: 150,
            background: "radial-gradient(circle,rgba(124,58,237,0.25),transparent 70%)",
          }}
        />
        <div className="section-label">CAREER READINESS SCORE</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
          <div style={{ fontFamily: "var(--font-head)", fontSize: 64, fontWeight: 800, color: "var(--accent2)", lineHeight: 1 }}>
            {careerScore}
          </div>
          <div style={{ paddingBottom: 8, color: "var(--text2)", fontSize: 16 }}>/100</div>
        </div>
        <p style={{ fontSize: 13, color: "var(--text2)", marginTop: 8, maxWidth: 400 }}>
          Based on lesson completion, lab artifacts, and mentor feedback scores. Keep pushing!
        </p>
      </div>

      {/* Per-course */}
      <div className="section-label">COURSE BREAKDOWN</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {courses.map((c) => {
          const pct = Math.round((c.done / c.lessons) * 100);
          return (
            <div key={c.id} className="card-sm">
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span>{c.icon}</span>
                <span style={{ fontWeight: 600, fontSize: 13, flex: 1 }}>{c.title}</span>
                <span style={{ fontSize: 12, color: "var(--text3)" }}>{c.done}/{c.lessons}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: pct > 50 ? "var(--green)" : "var(--accent2)" }}>
                  {pct}%
                </span>
              </div>
              <div className="prog-bar"><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
      </div>

      {/* Heatmap */}
      <div className="section-label">ACTIVITY HEATMAP (26 WEEKS)</div>
      <div className="card">
        <div className="heatmap-grid">
          {heatmap.map((v, i) => (
            <div
              key={i}
              className={`hm-cell ${v === 0 ? "" : v === 1 ? "lv1" : v === 2 ? "lv2" : v === 3 ? "lv3" : "lv4"}`}
              title={`${v} activities`}
            />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, fontSize: 11, color: "var(--text3)" }}>
          <span>Less</span>
          {["var(--surface3)", "rgba(124,58,237,0.25)", "rgba(124,58,237,0.5)", "rgba(124,58,237,0.75)", "var(--accent)"].map(
            (bg, i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: bg }} />
          )}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

/* ── Resources ── */
function ResourcesPage(): JSX.Element {
  return (
    <div className="page">
      <h1 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
        Resources
      </h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 24 }}>
        Guides, tools, and references curated for your path.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {RESOURCES.map((r, i) => (
          <div key={i} className="resource-card fade-up" style={{ animationDelay: `${i * 0.06}s` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 22 }}>{r.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{r.title}</div>
                <span className={`badge ${r.tag}`} style={{ marginTop: 3 }}>{r.type}</span>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ width: "100%", justifyContent: "center", marginTop: 4 }}>
              Open →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Certificates ── */
interface CertificatesPageProps {
  courses: Course[];
  user: User;
}

function CertificatesPage({ courses, user }: CertificatesPageProps): JSX.Element {
  const completed  = courses.filter((c) => c.done === c.lessons);
  const inProgress = courses.filter((c) => c.done > 0 && c.done < c.lessons);

  return (
    <div className="page">
      <h1 style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
        Certificates
      </h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 24 }}>
        Your verified credentials and achievements.
      </p>

      {completed.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🏆</div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>No certificates yet</div>
          <div style={{ color: "var(--text2)", fontSize: 13 }}>
            Complete a full course to earn your first verified credential.
          </div>
        </div>
      )}

      {inProgress.length > 0 && (
        <>
          <div className="section-label">IN PROGRESS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
            {inProgress.map((c) => {
              const pct = Math.round((c.done / c.lessons) * 100);
              return (
                <div key={c.id} className="card-sm">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{c.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{c.title}</div>
                      <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>
                        Complete {c.lessons - c.done} more lessons to unlock
                      </div>
                    </div>
                    <div className="prog-bar" style={{ width: 80 }}>
                      <div className="prog-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span style={{ fontSize: 12, color: "var(--text3)", minWidth: 30 }}>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {completed.map((c, i) => (
        <div key={c.id} className="cert-card fade-up" style={{ marginBottom: 14, animationDelay: `${i * 0.08}s` }}>
          <div className="cert-glow" />
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 28 }}>{c.icon}</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, fontFamily: "var(--font-head)" }}>
                  {c.title}
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)" }}>
                  Issued to {user.name} · Verified
                </div>
              </div>
              <span className="badge badge-green" style={{ marginLeft: "auto" }}>✓ Verified</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-primary btn-sm">Download PDF</button>
              <button className="btn btn-ghost btn-sm">Share →</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════ */
export default function App(): JSX.Element {
  const [screen, setScreen]           = useState<ScreenId>("auth");
  const [user, setUser]               = useState<User | null>(null);
  const [goal, setGoal]               = useState<GoalData | null>(null);
  const [activePage, setActivePage]   = useState<PageId>("dashboard");
  const [chatOpen, setChatOpen]       = useState<boolean>(false);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);

  // Inject styles once
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  const handleAuth = (userData: User, isNew: boolean): void => {
    setUser(userData);
    try {
      const saved = localStorage.getItem(`ec_goal_${userData.email}`);
      if (saved && !isNew) {
        setGoal(JSON.parse(saved) as GoalData);
        setScreen("app");
        return;
      }
    } catch {
      // localStorage unavailable, proceed to onboarding
    }
    setScreen("onboarding");
  };

  const handleOnboardDone = (goalData: GoalData): void => {
    setGoal(goalData);
    if (user) {
      try {
        localStorage.setItem(`ec_goal_${user.email}`, JSON.stringify(goalData));
      } catch {
        // ignore
      }
    }
    setScreen("app");
  };

  const courses: Course[] = goal?.goalId
    ? (COURSES_DB[goal.goalId] ?? COURSES_DB["tech"])
    : COURSES_DB["tech"];

  const NAV: NavItem[] = [
    { id: "dashboard", icon: "", label: "Dashboard"    },
    { id: "labs",      icon: "", label: "My Labs"      },
    { id: "mentors",   icon: "", label: "Mentors"      },
    { id: "progress",  icon: "", label: "Progress"     },
    { id: "resources", icon: "", label: "Resources"    },
    { id: "certs",     icon: "", label: "Certificates" },
  ];

  const pageTitle = (): string => {
    if (activeCourse) return activeCourse.title;
    const map: Record<string, string> = {
      dashboard: "Dashboard", labs: "My Labs", mentors: "Mentors",
      progress: "Progress", resources: "Resources", certs: "Certificates",
    };
    return map[activePage] ?? "";
  };

  if (screen === "auth")
    return <><style>{CSS}</style><AuthScreen onAuth={handleAuth} /></>;

  if (screen === "onboarding" && user)
    return <><style>{CSS}</style><Onboarding user={user} onDone={handleOnboardDone} /></>;

  if (!user || !goal) return <></>;

  const goalData = GOAL_OPTIONS.find((g) => g.id === goal.goalId);

  return (
    <>
      <style>{CSS}</style>
      <div className="app">

        {/* ── Sidebar ── */}
        <nav className="sidebar">
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon"></div>
            <div>
              <div className="sidebar-brand-name">EdCubator</div>
              <div className="sidebar-brand-badge">LMS</div>
            </div>
          </div>

          {NAV.map((n) => (
            <div
              key={n.id}
              className={`nav-item ${activePage === n.id && !activeCourse ? "active" : ""}`}
              onClick={() => { setActivePage(n.id as PageId); setActiveCourse(null); }}
            >
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </div>
          ))}

          <div style={{ flex: 1 }} />

          {/* Goal chip */}
          {goalData && (
            <div
              style={{
                padding: "10px 12px", background: "rgba(124,58,237,0.08)",
                borderRadius: "var(--radius-sm)", border: "1px solid rgba(124,58,237,0.15)", marginTop: 8,
              }}
            >
              <div style={{ fontSize: 10, color: "var(--text3)", marginBottom: 3, textTransform: "uppercase", letterSpacing: ".06em" }}>
                Goal
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--accent2)" }}>
                {goalData.icon} {goalData.title}
              </div>
              {goal.country && (
                <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 1 }}>📍 {goal.country}</div>
              )}
            </div>
          )}

          {/* User chip */}
          <div
            style={{
              padding: "10px 12px", display: "flex", alignItems: "center", gap: 8, marginTop: 8,
              background: "var(--surface2)", borderRadius: "var(--radius-sm)",
            }}
          >
            <div className="avatar" style={{ width: 30, height: 30, fontSize: 12 }}>
              {user.name[0].toUpperCase()}
            </div>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <div style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.name}
              </div>
              <div style={{ fontSize: 10, color: "var(--text3)" }}>Student</div>
            </div>
          </div>
        </nav>

        {/* ── Main ── */}
        <div
          className="main"
          style={{ paddingRight: chatOpen ? 380 : 0, transition: "padding-right .3s" }}
        >
          {/* Topbar */}
          <div className="topbar">
            <div className="topbar-title">{pageTitle()}</div>
            <div className="topbar-actions">
              <div className="icon-btn">🔔</div>
              <div className="icon-btn">⚙️</div>
              <div className="avatar">{user.name[0].toUpperCase()}</div>
            </div>
          </div>

          {/* Page routing */}
          {activeCourse ? (
            <CourseDetail course={activeCourse} onBack={() => setActiveCourse(null)} />
          ) : activePage === "dashboard" ? (
            <Dashboard user={user} goal={goal} courses={courses} onOpenCourse={(c) => setActiveCourse(c)} />
          ) : activePage === "labs" ? (
            <MyLabs courses={courses} onOpenCourse={(c) => setActiveCourse(c)} />
          ) : activePage === "mentors" ? (
            <MentorsPage />
          ) : activePage === "progress" ? (
            <ProgressPage courses={courses} />
          ) : activePage === "resources" ? (
            <ResourcesPage />
          ) : (
            <CertificatesPage courses={courses} user={user} />
          )}
        </div>

        {/* AI Chat panel */}
        {chatOpen && <ChatPanel user={user} goal={goal} onClose={() => setChatOpen(false)} />}

        {/* AI FAB */}
        {!chatOpen && (
          <div className="ai-fab" onClick={() => setChatOpen(true)} title="Open AI Mentor">
            🤖
          </div>
        )}
      </div>
    </>
  );
}
