export type Lang = "ko" | "en";
export const LANGS: Lang[] = ["ko", "en"];

export const AREAS = [
  { id: "ai-oversight", ko: ["AI 판단과 사람의 감독", "AI 가 언제 자율로 결정하고 언제 사람에게 에스컬레이션해야 하는지, 약속한 정확도를 어떻게 측정하고 지키는지."], en: ["AI judgment and human oversight", "When an AI should decide alone or ask a person, and how to measure and keep that promise."] },
  { id: "automl", ko: ["AutoML", "정형 데이터에서 예측 모델을 만드는 과정을 자동화하고 그 설계를 검증합니다."], en: ["Automated machine learning", "Automating the path from a table of data to a predictive model, and testing its design."] },
  { id: "knowledge", ko: ["문서 · 지식 모델링", "파일과 기록에 흩어진 구조와 지식을 추출해, 소프트웨어와 AI 가 쓸 수 있게 정리하는 방법."], en: ["Document and knowledge modelling", "Drawing out the structure and knowledge scattered across files and records, and setting it in order for software and AI to use."] },
  { id: "ai-apps", ko: ["AI 에이전트와 애플리케이션 기반", "여러 LLM 과 에이전트를 연결해 애플리케이션을 개발하는 기반 기술."], en: ["AI agents and application groundwork", "The groundwork for building applications out of language models and agents."] },
  { id: "industrial", ko: ["산업 시스템", "제조 현장의 모니터링 · 진단 · 스케줄링 · 설비 관리 기술."], en: ["Industrial systems", "Monitoring, diagnosis, scheduling and equipment management for manufacturing."] },
] as const;
export type AreaId = (typeof AREAS)[number]["id"];

export const T = {
  ko: {
    site: "iyulab Research", homeTitle: "이유랩 연구 — iyulab Research",
    nav: ["연구", "영역", "특허", "기술"],
    heroEyebrow: "iyulab Research",
    hero: "제품에 담기 전에, 깊이 검증합니다",
    heroP: "이유랩은 책임 있는 연구개발을 합니다. 제품에 넣을 기술은 먼저 연구로 확인하고, 다른 사람도 따라 검증할 수 있도록 근거를 남깁니다. 지금은 AI 의 판단을 사람이 믿고 맡길 수 있게 하는 법, 머신러닝 모델 개발을 자동화하는 AutoML, 문서 속 지식을 데이터로 구조화하는 법, LLM 과 에이전트로 애플리케이션을 개발하는 기반 기술, 그리고 산업 현장에 AI 를 적용하는 법을 연구합니다.", heroGh: "GitHub 에서 공개 코드 보기",
    latest: "최근 연구", all: "모든 연구", areas: "연구 영역", areaAll: "모든 영역", read: "읽기", source: "원문",
    t: { "research-note": "리서치 글", "technical-report": "기술보고서", preprint: "프리프린트", paper: "논문", patent: "특허", tech: "공개 기술" } as Record<string, string>,
    emptyH: "이 조건에 맞는 연구가 없습니다", emptyP: "필터를 바꾸거나 모든 연구를 보세요.", reset: "필터 지우기",
    errH: "페이지를 찾을 수 없습니다", errP: "주소가 바뀌었거나 아직 공개되지 않은 연구입니다.", home: "연구 목록으로",
    more: "더 보기", toc: "목차", published: "게시", updated: "갱신", cite: "인용", copy: "BibTeX 복사", copyCite: "인용 복사", copied: "복사했습니다",
    outputs: "관련 산출물", relTech: "관련 기술", inPicture: "전체 그림에서", relResearch: "관련 연구", areaLabel: "영역", sourceLabel: "원문",
    readType: { "research-note": "원문 읽기", "technical-report": "기술보고서 읽기", preprint: "프리프린트 읽기", paper: "논문 읽기" } as Record<string, string>,
    contact: '이 연구와 관련된 제품이나 협업이 궁금하시면 <a href="https://iyulab.com">이유랩에 문의</a>해 주세요.',
    retractH: "이 글은 철회되었습니다", retractKeep: "아래 본문은 기록으로 남겨 둡니다.",
    ptH: "특허", ptP: "이유랩이 등록한 특허입니다. 명칭을 누르면 특허 공보 원문(KIPRIS)이 열립니다.", ptCols: ["발명의 명칭", "등록번호", "등록일", "영역"], ptEmpty: "아직 공개한 특허가 없습니다", ptJoint: "공동 출원:",
    techH: "공개 기술", techP: "이유랩이 개발해 공개한 기술입니다.", named: "이유랩이 개발해 공개한 기술입니다. 이름은", namedEnd: " 입니다.", repo: "리포지토리", date: "날짜", start: "시작하기", publicRepo: "공개 리포지토리",
    areaH: "연구 영역", areaP: "이유랩이 연구하는 영역입니다. 영역마다 연구 해설과 공개 기술, 특허를 모았습니다.", count: (n: number, p: number) => [n && `글 ${n}`, p && `특허 ${p}`].filter(Boolean).join(" · "), inArea: "이 영역의 연구",
    footL: "© 2026 iyulab · 본문 CC BY 4.0 · 코드 MIT", footR: "iyulab.com", footGh: "GitHub",
    preview: "미리보기 — 공개 승인 전",
    langName: "한국어",
  },
  en: {
    site: "iyulab Research", homeTitle: "iyulab Research",
    nav: ["Research", "Areas", "Patents", "Technology"],
    heroEyebrow: "iyulab Research",
    hero: "Verified in depth before it goes into a product",
    heroP: "iyulab practises responsible research and development. Technology meant for a product is first tested as research, and the evidence is left so that others can check it too. The work covers how people can trust and hand over decisions to AI, how to build machine-learning models with less hand work, how to turn the knowledge in documents into structures machines can use, how to lay the groundwork for applications built from language models and agents, and how to bring AI into industry.", heroGh: "Public code on GitHub",
    latest: "Latest", all: "All research", areas: "Research areas", areaAll: "All areas", read: "Read", source: "Source",
    t: { "research-note": "Research note", "technical-report": "Technical report", preprint: "Preprint", paper: "Paper", patent: "Patent", tech: "Technology" } as Record<string, string>,
    emptyH: "No research matches these filters", emptyP: "Change the filters or see all research.", reset: "Clear filters",
    errH: "Page not found", errP: "The address may have changed, or the research is not published yet.", home: "Back to research",
    more: "Show more", toc: "Contents", published: "Published", updated: "Updated", cite: "Cite", copy: "Copy BibTeX", copyCite: "Copy citation", copied: "Copied",
    outputs: "Outputs", relTech: "Related technology", inPicture: "In the whole picture", relResearch: "Related research", areaLabel: "Area", sourceLabel: "Source",
    readType: { "research-note": "Read the source", "technical-report": "Read the technical report", preprint: "Read the preprint", paper: "Read the paper" } as Record<string, string>,
    contact: 'Interested in products or collaboration around this work? <a href="https://iyulab.com">Contact iyulab</a>.',
    retractH: "This article has been retracted", retractKeep: "The text below is kept for the record.",
    ptH: "Patents", ptP: "Patents registered by iyulab. Each title opens the patent record with an English translation (Google Patents).", ptCols: ["Title", "Registration", "Date", "Area"], ptEmpty: "No patents published yet", ptJoint: "Joint applicant:",
    techH: "Technology", techP: "Technology developed and released by iyulab.", named: "Developed and released by iyulab under the name", namedEnd: ".", repo: "Repository", date: "Date", start: "Getting started", publicRepo: "Public repository",
    areaH: "Research areas", areaP: "The areas iyulab works in. Each gathers its research, released technology and patents.", count: (n: number, p: number) => [n && `${n} ${n === 1 ? "article" : "articles"}`, p && `${p} ${p === 1 ? "patent" : "patents"}`].filter(Boolean).join(" · "), inArea: "Research in this area",
    footL: "© 2026 iyulab · Text CC BY 4.0 · Code MIT", footR: "iyulab.com", footGh: "GitHub",
    preview: "Preview — not yet approved for publication",
    langName: "English",
  },
};

export const prefix = (lang: Lang) => (lang === "en" ? "/en" : "");
export const url = (lang: Lang, path: string) => `${prefix(lang)}${path === "/" ? "/" : path}`;
export const areaName = (lang: Lang, id: string) => AREAS.find((a) => a.id === id)?.[lang][0] ?? id;
export const fmt = (d: Date) => d.toISOString().slice(0, 10);
