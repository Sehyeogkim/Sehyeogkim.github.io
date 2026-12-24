---
layout: post
title: "Anthropic MHS - like physical MCP"
date: 2026-12-24 15:20:00 +0900
categories: [Study, AI]
section: Study
study_area: AI
topic: "Agentic AI Theory"
tags: [ai, agentic-ai, anthropic, claude, mhs, model-hardware-standard, mcp, robotics, physical-ai]
description: "Model Hardware Standard(MHS)는 에이전트가 현미경, 레이저, 로봇 같은 실제 장비를 찾아 읽고 조작하게 해주는 공통 규격이다. MCP가 있는데 왜 또 필요한지, HHMI Janelia와 QuEra 사례, 그리고 로봇에서는 뭐가 달라질지 정리한다."
permalink: /blog/ai/agentic-ai-theory/anthropic-mhs/
media_subpath: /blog/ai/agentic-ai-theory/anthropic-mhs/
math: true
---

[지난 글](/blog/ai/agentic-ai-theory/anthropic-scaling-agents/)에서 에이전트 팀으로 현미경을 조절하는 설명을 들었다. 그러다가 MHS라는 용어를 처음 읽었다. 자세한 내용은 현미경 한 대를 두고 에이전트를 8개에서 32개로 늘렸더니 관찰량은 약 20% 늘었는데, 16개 에이전트를 그대로 두고 현미경을 한 대에서 두 대로 늘렸더니 약 67% 늘었다는, 결국 스케일에 대한 이야기이다.

로봇에 관심이 있는 나는 physical 장비를 클로드가 잘 사용하기 위해서 MHS가 사용된다는 직감을 가졌고, 정확히 뭔지 파봐야겠다는 생각이 들었다. (그게 글을 쓰게 만들었다).

[Previewing the Model Hardware Standard](https://www.anthropic.com/news/model-hardware-standard-research-preview)

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-001.jpg){: w="720" }
_MHS와 Arm 공동 개발 발표 이미지 · Anthropic_

Model Hardware Standard. 쉽게 말하면 에이전트가 장비를 찾아서, 뭘 읽을 수 있고 뭘 움직일 수 있는지 파악하고, 정해진 범위에서 조작할 수 있게 해주는 공통 규격이다.

![](images/img-002.jpg){: w="760" }

![](images/img-003.jpg){: w="760" }

위 그림처럼 단순하게 엉키고 설켜있는 정보의 흐름을 하나의 orchestrator를 통해서 인간에게 정보가 전달되듯이 똑같이 하나의 어떠한 통로로 Claude (AI) 에게 들어가게 된다.

<div class="notion-gap" style="--gap: 2"></div>

## 1. MCP가 있는데 이게 또 왜 필요함?

---

**현미경 하나도 뜯어보면 카메라, 스테이지, 초점 장치가 전부 다른 회사 제품일 수 있다.** 카메라가 찍은 걸 보고 스테이지를 움직이려면, 일단 각각의 소프트웨어에서 상태를 읽고 명령을 보내는 코드를 붙여야 한다. 그리고 누군가는 스테이지를 얼마나 움직여도 되는지, 단위는 뭔지까지 알아야 한다.

여기서 MHS가 하는 일은 **장비마다 붙는 드라이버가 공통된 형식으로 자기 상태와 기능을 보여주게 하는 것**이다.

예를 들면 지금 스테이지가 어디 있는지 읽고, 어디까지 움직일 수 있는지 확인하고, 허용된 범위에서 위치를 바꾼다. 장비 특성이나 안전 한계는 사람이 적은 설명과 함께 참조 파일에 담긴다.

MCP는 에이전트가 그 장비를 호출하는 통로 중 하나다. CLI나 코드에서도 같은 장비에 접근할 수 있다. 이게 왜 중요하냐면 `에이전트가 관찰 결과를 보고 다음 실험을 고르는 것`과, `장비가 정해진 순서대로 빠르게 움직이는 일`을 나눌 수 있기 때문이다. 반복 동작은 코드로 묶어두면 에이전트가 매번 다음 스텝을 생각할 필요가 없다. [Anthropic · How MHS works](https://www.anthropic.com/news/model-hardware-standard-research-preview)

## 2. 현미경 켜는데 프로그램을 7개나 열었다고?

---

HHMI Janelia 연구자는 현미경 실험을 시작하려면 업체별 프로그램 7개를 정해진 순서로 실행해야 했다고 한다. 장비마다 상태가 따로 있으니, 예를 들어 한 프로그램에 있는 위치 값을 다른 프로그램이 쓰려면 그때마다 연결 코드를 붙여야 했다.

MHS로 각 장비의 상태와 제어 값을 공통 인터페이스에 올린 뒤에는 대시보드에서 한 번 클릭해 실험을 시작했다. 새 카메라 한 대를 연결하는 데 몇 분 걸린 사례도 나왔다. 내가 여기서 재미있었던 건 그 다음이다. 데이터 수집과 분석은 정해진 루프로 돌리고, **다음에 어느 영역을 찍을지처럼 판단이 필요한 지점**에 에이전트를 넣었다. [HHMI Janelia 사례](https://www.anthropic.com/physical-ai/hhmi-janelia)

실제 실험실 예시에 대해서 이야기를 해보자,

![](images/img-004.jpg){: w="820" }

어떤 실험이냐면, Virginie Ruetten은 살아 있는 제브라피시 유생을 2광자 현미경으로 보면서 수면과 각성 사이에 뇌와 몸의 세포 활동이 어떻게 달라지는지 연구했다. 여러 단면을 찍으면 뇌를 넓게 볼 수 있지만 한 바퀴 도는 데 오래 걸린다. 반대로 좁은 영역만 빠르게 찍으면 그 밖에서 일어나는 활동은 놓칠 수 있다.

그래서 관심 있는 세포가 어디 있는지 먼저 넓게 보고, 후보가 보이면 그 부분을 좁혀 더 빠르게 찍는 식으로 실험을 바꿨다. 촬영과 분석은 코드가 반복 실행하고, 에이전트는 그 결과를 받아 다음에 어느 영역을 찍고 어떤 분석을 할지 고른다. MHS를 쓰면서 카메라와 현미경에서 들어오는 데이터를 공통 인터페이스로 바로 읽을 수 있어서, 실험이 끝나기 전에도 다음 관찰을 바꿀 수 있었다.

최종적으로, 연구자는 처음부터 촬영 설정을 고정했으면 놓쳤을 **주기적으로 활동하는 세포 집단**을 찾았다고 한다. 같은 수의 쓸 만한 영상을 얻는 데 반복 실험과 사용한 개체 수도 줄었다고 한다. 그 감소 폭은 공개 사례에 수치로 나오진 않는다. 위 오른쪽 화면은 실시간 분석의 또 다른 예시다. 카메라 영상에서 제브라피시의 심장 위치를 찾고, 촬영 중에 박동을 추적한다. [Janelia 실험과 결과](https://www.anthropic.com/physical-ai/hhmi-janelia#running-smarter-experiments-with-agents)

MHS의 출발점도 같은 Janelia였다. Arco Bast가 서로 다른 장비의 상태를 한곳에서 읽게 만든 작업에서 시작됐고, 위의 프로그램 7개 사례는 같은 연구소의 Virginie Ruetten이 자기 장비에 MHS를 적용한 이야기다. [HHMI · Arco Bast와 MHS의 시작](https://www.hhmi.org/news/how-one-postdocs-problem-solving-changing-way-scientists-work)

## 3. 에이전트가 만든 걸, 에이전트 없이 다시 돌려봄

---

`QuEra`는 양자컴퓨터의 레이저가 목표 주파수에서 벗어났을 때 다시 맞추는 문제를 맡겼다. MHS로 장비를 읽고 조작할 수 있게 해둔 뒤, 네 에이전트가 가설 세우기, 코드 수정, 실장비 테스트, 로그 검토를 나눠서 밤새 반복했다.

![](images/img-005.jpg){: w="660" }
_QuEra에서 원자에 레이저를 전달하는 광학 경로의 일부 · Anthropic에 공개된 QuEra 사례 사진_

여기서 내가 제일 재밌었던 숫자는 **700번 중 695번 복구, 99.3%**였다. 이건 에이전트 팀이 만든 복구 스크립트를, **에이전트 호출 없이** 별도 블라인드 테스트에서 돌린 결과다. 한 레이저 시스템에서 일부러 만든 교란을 대상으로 했고, 실제 양자 프로세서에 배포하는 건 사례 공개 당시 다음 단계였다. 결국 탐색하는 데는 에이전트를 쓰고, 탐색 끝에 찾은 방법은 다시 실행하고 검사할 수 있는 코드로 남긴 셈이다. [QuEra 실험과 검증 결과](https://www.anthropic.com/physical-ai/quera-computing)

## 4. 그래서 로봇에서는 뭐가 달라질까?

---

내가 드는 생각은, 로봇이 물체를 놓쳤을 때가 이 구조를 보기 제일 좋은 순간이라는 거다. 예를 들어 에이전트가 카메라랑 그리퍼 상태를 보고 물체가 아직 손에 있는지, 작업대에 떨어졌는지 판단한다. 그다음 이미 검증한 동작으로 다시 집을지, 어느 단계부터 재개할지, 사람을 부를지 고른다. 실제 움직임은 기존 로봇 컨트롤러가 실행하고, 복구가 됐는지는 센서나 카메라로 다시 확인한다.

![](images/img-006.jpg){: w="600" }
_오레오를 집어야 하는데 엉뚱한 물체로 간 로봇. 그냥 "오레오로 가"라고 하면 넘어뜨리고(왼쪽), 뭐가 틀렸고 어떻게 고칠지까지 알려주면 제대로 복구한다(오른쪽). 출처: [RACER, Dai et al., Figure 1](https://arxiv.org/abs/2409.14674), CC BY 4.0_

여기서 장비를 처음 연결하는 시간이 줄면, 여러 제조사 로봇을 붙일 때마다 똑같이 연결부터 다시 하는 대신 **어떤 실패를 복구할 수 있고, 뭘 보고 복구됐다고 판정할지**에 시간을 더 쓸 수 있다. 솔직히 내가 보고 싶은 것도 이 부분이다. 한 번 연결되는 데모를 만드는 건 시작이고, 한번 꼬인 작업을 어디까지 확인하고 다시 이어갈 수 있느냐가 더 어렵다.

아무튼 MHS는 2026년 8월에 연구 프리뷰로 공개됐고, 12월 앤트로픽 업데이트에서도 연구 프리뷰 단계였다. Anthropic, Arm, HHMI Janelia가 같이 개발 중이고, 공식 사이트에서는 지금도 신청을 받고 있다. Universal Robots는 MHS를 써서 에이전트가 로봇 프로그램을 작성하게 했고, 고객용 소프트웨어 지원을 준비 중이라고 한다. 실제 로봇에서 이게 어디까지 되는지는 어떤 장비와 기능이 지원되는지부터 봐야겠다. [12월 Arm 업데이트](https://www.anthropic.com/news/model-hardware-standard-arm) · [MHS 공식 사이트](https://www.modelhardwarestandard.com/)
