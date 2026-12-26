---
id: document-parsers
lang: ko
dek: "PDF, Word · Excel · PowerPoint, 한글(HWP) 문서에서 제목 · 목록 · 표의 구조를 유지한 채 내용을 추출해 Markdown · 일반 텍스트 · JSON 으로 변환하는 Rust 문서 파서 3종입니다."
license: MIT
docs:
  - label: "unpdf (PDF)"
    url: "https://github.com/iyulab/unpdf#readme"
  - label: "undoc (Word · Excel · PowerPoint)"
    url: "https://github.com/iyulab/undoc#readme"
  - label: "unhwp (한글 HWP · HWPX)"
    url: "https://github.com/iyulab/unhwp#readme"
  - label: "unpdf 벤치마크"
    url: "https://github.com/iyulab/unpdf/blob/main/docs/BENCHMARKS.md"
  - label: "undoc 벤치마크"
    url: "https://github.com/iyulab/undoc/blob/main/docs/BENCHMARKS.md"
  - label: "브라우저에서 써 보기 — PDF"
    url: "https://iyulab.github.io/unpdf/"
  - label: "브라우저에서 써 보기 — 오피스 문서"
    url: "https://iyulab.github.io/undoc/"
  - label: "브라우저에서 써 보기 — 한글 문서"
    url: "https://iyulab.github.io/unhwp/"
related_tech: [fluxindex]
approved: 2026-12-20
---

PDF에서 표를 복사해 붙여 본 사람은 행과 열이 무너진 텍스트를 받아 본 적이 있을 것입니다. 숫자는 다 있는데 어느 숫자가 어느 항목의 것인지 알 수 없습니다. 사람은 원본을 다시 보면 되지만, 그 텍스트를 받은 것이 검색 엔진이나 LLM(대규모 언어 모델)이라면 틀린 줄도 모르고 답을 만듭니다.

회사의 문서를 AI가 읽게 하려면 먼저 텍스트로 바꿔야 하고, 그때 제목은 제목으로, 표의 셀은 제 열에 남아야 합니다. 이런 일을 하는 프로그램을 문서 파서라고 부릅니다. 저희는 파서 라이브러리 셋을 공개했습니다. PDF를 읽는 [unpdf](https://github.com/iyulab/unpdf), Word와 Excel과 PowerPoint를 읽는 [undoc](https://github.com/iyulab/undoc), 한글 문서를 읽는 [unhwp](https://github.com/iyulab/unhwp)입니다. 셋 다 Markdown과 일반 텍스트, JSON으로 내보냅니다.

## PDF에는 제목이 없습니다

셋 가운데 PDF가 가장 어렵습니다. PDF는 인쇄된 지면의 모습을 그대로 재현하려고 만든 형식이어서 «이 글자를 이 좌표에 이 크기로 찍어라»는 지시만 들어 있습니다. 어디가 제목인지, 다음 줄이 옆 단으로 이어지는지, 이 숫자들이 표를 이루는지는 적혀 있지 않습니다. 사람이 지면을 보고 알아채는 레이아웃 구조를 좌표만 가지고 복원해야 합니다.

얼마나 잘되는지는 PDF 200건에 정답을 달아 둔 공개 벤치마크 [opendataloader-bench](https://github.com/opendataloader-project/opendataloader-bench)로 측정했습니다. 저희 라이브러리는 16개 엔진 가운데 2위였고, 1위와의 차이는 문서별로 비교하면 통계적으로 유의하지 않습니다. 상위 다섯은 이렇습니다.

| 엔진 | 종합 | 읽기 순서 | 표 | 제목 |
|:---|---:|---:|---:|---:|
| opendataloader-hybrid 2.2.1 | 0.907 | 0.934 | 0.928 | 0.821 |
| unpdf 0.56.0 | 0.905 | 0.930 | 0.878 | 0.844 |
| docling 2.135.0 | 0.891 | 0.905 | 0.925 | 0.830 |
| nutrient 1.0.1 | 0.885 | 0.925 | 0.708 | 0.819 |
| liteparse 2.15.1 | 0.883 | 0.912 | 0.818 | 0.821 |

제목 인식 점수는 비교한 엔진 가운데 가장 높고, 표에서는 앞선 엔진들과 차이가 있습니다. 상위 엔진 여럿은 GPU에서 비전 모델을 돌리는데, 저희 것은 CPU만으로 페이지당 20.5밀리초가 걸렸습니다. 노트북용 CPU 한 대에서 측정한 값입니다. 저희가 개발하면서도 계속 돌려 온 공개 벤치마크라, 처음 보는 문서에서는 점수가 다를 수 있습니다.

Word나 PowerPoint는 사정이 낫습니다. 제목과 표가 파일에 태그로 선언되어 있어 손실 없이 변환하는 것이 일입니다. 같은 정답 문서 200건을 Word로 만들어 시험했을 때 undoc 0.16.0의 종합 점수는 0.993이었습니다. 구조를 추론하는 테스트와 변환하는 테스트는 다르므로 PDF 점수와 나란히 놓을 수는 없습니다.

한글 문서는 해외 도구가 잘 다루지 않는 형식입니다. 오래된 바이너리 형식(HWP)과 새 XML 형식(HWPX)이 함께 쓰이고, 문단 번호가 «1.», «가)», «①»처럼 여러 단계로 이어집니다. 이 번호는 본문에 글자로 들어 있지 않고 번호를 매기는 규칙만 적혀 있어서, 규칙대로 세어야 화면에 보이는 번호가 나옵니다.

## 병합 셀을 처리하는 세 가지 옵션

표에서 «2024년»이라는 셀이 네 행에 걸쳐 병합되어 있다고 합시다. Markdown 표에는 병합이 없습니다. 첫 행에만 적고 나머지를 비우면 사람이 보기에는 깔끔합니다. 하지만 검색 인덱싱을 위해 표를 행 단위로 청킹하면 셋째 행은 어느 해의 숫자인지 알 수 없게 됩니다. 네 행에 모두 적으면 행마다 뜻이 통하는 대신 원래 한 셀이었다는 사실이 사라집니다. HTML로 병합을 그대로 남기면 정확하지만 텍스트가 길어지고 읽는 쪽이 HTML을 파싱해야 합니다.

어느 하나가 정답은 아니어서 세 가지를 모두 옵션으로 두었습니다. 사람이 읽을 것인지, 행 단위로 청킹해 인덱싱할 것인지에 따라 맞는 답이 다릅니다.

## 파싱 실패를 어떻게 알리나

문서를 읽는 프로그램이 할 수 있는 가장 나쁜 일은 일부를 읽지 못하고도 아무 말 없이 그만큼 짧아진 텍스트를 내놓는 것입니다. 받는 쪽은 빠졌다는 사실을 알 길이 없고, 나중에 «그런 조항은 없습니다»라는 답을 듣게 됩니다.

그런데 읽지 못했을 때 무엇이 옳은지는 형식마다 다릅니다. PDF는 조금 손상된 파일이 흔합니다. 페이지 하나가 깨졌다고 300페이지를 모두 버리면 쓸 수가 없으니, 읽을 수 있는 것은 읽고 누락 항목을 목록으로 반환합니다. 한글 문서는 다릅니다. 본문이 몇 개의 섹션으로 나뉘어 있어 섹션 하나를 잃으면 문서의 상당 부분이 사라집니다. 그래서 하나라도 읽지 못하면 전체를 실패로 처리합니다. 오피스 문서에도 건너뛰는 옵션을 두지 않았습니다.

이 때문에 셋을 함께 쓰는 프로그램은 조심해야 합니다. PDF 쪽에서 성공이 돌아왔더라도 누락 목록을 확인해야 하고, 한글 쪽에서는 확인할 목록이 없는 대신 실패를 처리해야 합니다. 하나로 맞추면 편하겠지만, 그러면 어느 한 형식에서는 틀린 선택이 됩니다.

끝내 읽지 못하는 문서도 있습니다. 종이를 스캔한 PDF에는 텍스트가 없고 이미지만 있습니다. 이때는 텍스트가 없다고 알려 주며, 비전 모델을 따로 연동해야 읽을 수 있습니다. 한글의 배포용 문서는 본문이 암호화되어 있어 풀지 않고, 대신 보이는 안내문을 내용으로 착각하지 않도록 표시를 남깁니다.

## 써 보려면

[PDF](https://iyulab.github.io/unpdf/), [오피스 문서](https://iyulab.github.io/undoc/), [한글 문서](https://iyulab.github.io/unhwp/) 데모 페이지에 파일을 드래그 앤 드롭하면 설치 없이 결과를 볼 수 있습니다. 파일은 브라우저 안에서만 처리됩니다.

CLI는 저장소의 릴리스에서 받거나 Rust로 설치합니다.

```
cargo install unpdf-cli
cargo install undoc-cli
cargo install unhwp-cli
```

문서 이름을 주면 옆에 결과 폴더가 생깁니다.

```
unpdf contract.pdf
undoc report.docx
unhwp notice.hwp
```

언어별 패키지 이름입니다.

| | Rust | .NET | Python | JavaScript |
|:---|:---|:---|:---|:---|
| PDF | `unpdf` | `Unpdf` | `unpdf-markdown` | `@iyulab/unpdf` |
| 오피스 문서 | `undoc` | `Undoc` | `undoc` | `@iyulab/undoc` |
| 한글 문서 | `unhwp` | `Unhwp` | `unhwp` | `@iyulab/unhwp` |
