export type Lang = "ko" | "en";
export const LANGS: Lang[] = ["ko", "en"];

export const AREAS = [
  { id: "ai-oversight", ko: ["AI 판단과 사람의 감독", "AI 가 언제 혼자 결정하고 언제 사람에게 물어야 하는지, 그 약속을 어떻게 측정하고 지키는지."], en: ["AI judgment and human oversight", "When an AI should decide alone or ask a person, and how to measure and keep that promise."] },
  { id: "automl", ko: ["자동 기계학습", "표 데이터 한 장에서 예측 모델을 만드는 과정을 자동화하고 그 설계를 검증합니다."], en: ["Automated machine learning", "Automating the path from a table of data to a predictive model, and testing its design."] },
  { id: "knowledge", ko: ["문서 · 지식 모델링", "서식과 문서에 담긴 구조를 소프트웨어의 도메인 모델로 옮기는 방법."], en: ["Document and knowledge modelling", "Carrying the structure held in forms and documents into the software's domain model."] },
  { id: "industrial", ko: ["산업 시스템", "제조 현장의 관제 · 진단 · 일정 · 설비 관리 기술."], en: ["Industrial systems", "Monitoring, diagnosis, scheduling and equipment management for manufacturing."] },
] as const;
export type AreaId = (typeof AREAS)[number]["id"];

export const T = {
  ko: {
    site: "iyulab Research",
    nav: ["연구", "영역", "특허", "기술", "소개"],
    heroEyebrow: "iyulab Research",
    hero: "질문, 방법, 증거, 한계를 갖춘 기술 연구를 공개합니다",
    heroP: "이유랩이 개발하며 검증한 기술을 누구나 읽을 수 있게 씁니다. 원문이 있는 연구는 원문으로 연결하고, 처음 공개하는 연구는 조직의 연구 검증을 거쳐 싣습니다.",
    latest: "최근 연구", all: "모든 연구", areas: "연구 영역", typeAll: "전체", areaAll: "모든 영역", read: "읽기", source: "원문",
    t: { "research-note": "리서치 글", "technical-report": "기술보고서", preprint: "프리프린트", paper: "논문", patent: "특허", tech: "공개 기술" } as Record<string, string>,
    filterType: { report: "보고서 · 논문", note: "리서치 글", tech: "공개 기술" } as Record<string, string>,
    emptyH: "이 조건에 맞는 연구가 없습니다", emptyP: "필터를 바꾸거나 모든 연구를 보세요.", reset: "필터 지우기",
    errH: "페이지를 찾을 수 없습니다", errP: "주소가 바뀌었거나 아직 공개되지 않은 연구입니다.", home: "연구 목록으로",
    more: "더 보기", toc: "목차", published: "게시", updated: "갱신", cite: "인용", copy: "BibTeX 복사", copied: "복사했습니다",
    outputs: "관련 산출물", relTech: "관련 기술", readSrc: "원문 읽기 (DOI)", notReviewed: "동료 심사 전",
    contact: '이 연구와 관련된 제품이나 협업이 궁금하시면 <a href="https://iyulab.com">이유랩에 문의</a>해 주세요.',
    notesH: "갱신 기록", retractH: "이 글은 철회되었습니다", retractKeep: "아래 본문은 기록으로 남겨 둡니다.",
    ptH: "특허", ptP: "이유랩이 등록한 특허입니다.", ptCols: ["발명의 명칭", "등록번호", "등록일", "영역"], ptEmpty: "아직 공개한 특허가 없습니다",
    techH: "공개 기술", techP: "공개 리포지토리와 패키지로 내놓은 기술입니다.", repo: "리포지토리",
    areaH: "연구 영역", inArea: "이 영역의 연구",
    aboutH: "소개",
    aboutP: [
      "iyulab Research 는 이유랩의 기술 연구를 공개하는 곳입니다. 블로그가 제품 소식을 전한다면, 이곳은 질문과 방법과 증거와 한계를 갖춘 연구를 싣습니다.",
      "외부에 게시된 원문(기술보고서 · 논문 · 특허)이 있으면 원문으로 연결하고 그 내용을 쉽게 풀어 씁니다. 이곳에 처음 싣는 연구는 조직 안의 연구 검증을 거칩니다.",
      "동료 심사를 거치지 않은 글에는 그 사실을 밝힙니다. 결론이나 수치가 바뀌면 날짜와 함께 갱신 기록을 남기고, 철회한 글도 지우지 않고 사유를 적어 둡니다.",
    ],
    footL: "© 2026 iyulab · 본문 CC BY 4.0 · 코드 MIT", footR: "iyulab.com",
    preview: "미리보기 — 공개 승인 전",
    langName: "한국어",
  },
  en: {
    site: "iyulab Research",
    nav: ["Research", "Areas", "Patents", "Technology", "About"],
    heroEyebrow: "iyulab Research",
    hero: "Technical research with its question, method, evidence and limits",
    heroP: "We write up the technology we build and test so that anyone can read it. Where a source exists we link to it; research published here first has passed our internal research review.",
    latest: "Latest", all: "All research", areas: "Research areas", typeAll: "All", areaAll: "All areas", read: "Read", source: "Source",
    t: { "research-note": "Research note", "technical-report": "Technical report", preprint: "Preprint", paper: "Paper", patent: "Patent", tech: "Technology" } as Record<string, string>,
    filterType: { report: "Reports · papers", note: "Research notes", tech: "Technology" } as Record<string, string>,
    emptyH: "No research matches these filters", emptyP: "Change the filters or see all research.", reset: "Clear filters",
    errH: "Page not found", errP: "The address may have changed, or the research is not published yet.", home: "Back to research",
    more: "Show more", toc: "Contents", published: "Published", updated: "Updated", cite: "Cite", copy: "Copy BibTeX", copied: "Copied",
    outputs: "Outputs", relTech: "Related technology", readSrc: "Read the report (DOI)", notReviewed: "Not peer-reviewed",
    contact: 'Interested in products or collaboration around this work? <a href="https://iyulab.com">Contact iyulab</a>.',
    notesH: "Update log", retractH: "This article has been retracted", retractKeep: "The text below is kept for the record.",
    ptH: "Patents", ptP: "Patents registered by iyulab.", ptCols: ["Title", "Registration", "Date", "Area"], ptEmpty: "No patents published yet",
    techH: "Technology", techP: "Technology released as public repositories and packages.", repo: "Repository",
    areaH: "Research areas", inArea: "Research in this area",
    aboutH: "About",
    aboutP: [
      "iyulab Research publishes iyulab's technical research. Where a blog shares product news, this site carries research with its question, method, evidence and limits.",
      "Where a source has been published elsewhere (a technical report, a paper or a patent) we link to it and explain it plainly. Research published here first has passed an internal research review.",
      "Work that has not been peer-reviewed says so. When a conclusion or a number changes we add a dated update note, and a retracted article stays online with the reason.",
    ],
    footL: "© 2026 iyulab · Text CC BY 4.0 · Code MIT", footR: "iyulab.com",
    preview: "Preview — not yet approved for publication",
    langName: "English",
  },
};

export const prefix = (lang: Lang) => (lang === "en" ? "/en" : "");
export const url = (lang: Lang, path: string) => `${prefix(lang)}${path === "/" ? "/" : path}`;
export const areaName = (lang: Lang, id: string) => AREAS.find((a) => a.id === id)?.[lang][0] ?? id;
export const fmt = (d: Date) => d.toISOString().slice(0, 10);
