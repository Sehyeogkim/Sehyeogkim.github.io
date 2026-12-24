---
layout: post
title: "Anthropic은 내부에서 Agent를 어떻게 쓰고 있을까? - Evidence from Scaling Agents"
date: 2026-12-24 14:50:00 +0900
categories: [Study, AI]
section: Study
study_area: AI
topic: "Agentic AI Theory"
tags: [ai, agentic-ai, anthropic, claude, multi-agent, agent-team, team-scaling-factor, mhs]
description: "Anthropic의 보고서 Evidence from scaling agents를 정독했다. 에이전트 팀의 규모와 소통이 어떻게 바뀌었는지, Team Scaling Factor(TSF), 두 개의 자기개선 루프, 물리 장비 제어(MHS)와 하드웨어 병목, 그리고 에이전트 조직의 통제 방식까지 내 생각과 함께 정리한다."
permalink: /blog/ai/agentic-ai-theory/anthropic-scaling-agents/
media_subpath: /blog/ai/agentic-ai-theory/anthropic-scaling-agents/
math: true
---

2027 내년에 들어가기 전에, 앤트로픽이 내부에서 AI를 어떻게 사용하고 있는지를 한번 이해할 필요가 있다. 그들이 만든 무기이고, 누구보다 잘 이해할 것이므로 그들이 사용하는 것을 이해할 필요가 당연히 있다.

(내 생각에는 거의 RSI를 하고 있을 것이다. 몇 번의 중요 승인만 인간을 거치고, 거의 인간은 엔터만 누르면서 있을 확률이 있다.)

지금부터 다음 보고서를 정독해보자.

<div class="notion-gap" style="--gap: 1"></div>

## **Anthropic – Evidence from Scaling Agents**

---

[Evidence from scaling agents at Anthropic](https://www.anthropic.com/institute/scaling-agents)

**공개일: 2026년 12월 15일**

![](images/img-001.png){: w="700" }

결국 핵심은 어떠한 problem solving 자체를 optimization 문제로 해석하는 것이다. 다시 말해, 어떠한 해 (그림에서 가장 높은 봉우리) 를 발견하는 것이다. 이는 정답을 주어진 space 안에서 searching 하는 문제를 단순히 넘어서 정답 space 자체를 정의하면서 나아가는 문제이다. 다시 말해서, 공간 자체를 탐색하면서 정의하고, 그 공간안에서 해를 탐색하는 문제이다. 여기서 수많은 agent들을 체계화해서 searching 한다면, 인간은 최고의 탐험꾼이 될 수 있다.

하지만, 잘 짜여진 통신 방식이 필요하다. 왜냐하면 조사병단들이 너무나도 빠르고, 많기 때문에 인간이 모든 그들의 소통과 보고를 들을 수 없다. 즉, 인간이 컨트롤 할 수 없는 힘을 가지게 되기 때문에 인간에게 요구되는 것은 결국에 빠르게 탐색 결과를 전달받는 1. 통신 능력, 그리고 그 통신을 받고 판단하는 2. 사고 능력이 필요할 것이다. (이를 지휘 능력이라고 우리는 정의해 왔다 혹은 리더십). 하지만 결국에 1번과 2번의 속도를 인간이 따라가지 못할 것이고, 이에 앤트로픽은 이 글을 통해서 어떻게 하면 이를 거의 인간이 추적하면서 극한으로 연구 퍼포먼스를 상승할까?에 초점을 두고 있다.

<div class="notion-gap" style="--gap: 2"></div>

### 1. Agent Team Scaling

---

AI 에이전트 하나에 일을 맡기는 것보다 팀을 구성하고 업무를 분담·병렬 처리하면 더 빠르게 성과를 얻을 수 있다. 그런데 그게 생각보다 엄청난 퍼포먼스를 보여주고 있다.

![](images/img-002.png){: w="634" }

첫 번째 그래프는 연구팀 직원 1명이 동시에 굴리는 에이전트 수(하루 최대치)이다. 10월 기준으로 중앙값은 10개, 상위 10%는 50개가 넘는다. (얼마나 저 탐색 범위가 큰지를 알 수 있다).

<div class="notion-gap" style="--gap: 2"></div>

![](images/img-003.png){: w="632" }

그렇기 때문에 재미있는 사실은 agent to agent 끼리의 소통이 90퍼 가까이 차지를 하는 재미있는 현상이 발생한다. 즉, main head가 감당할 수 없는 메시지들이 훨씬 많다는 의미이고, 그게 해를 찾는 최적의 방식이기 때문에 그들도 그 방식을 선택했을 것이다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-004.png){: w="623" }

또한 이제 맡기는 문제 자체가 단순 반복과 사소한 태스크에서 정답이 없는 open problem으로 넘어가고 있다. 이 부분이 재미있는 게, 내가 비즈니스를 꿈꾸고 research와 시장 조사를 하면서 느낀 거지만, ‘아 결국 탐색 문제를 풀고 있는 사람들이 AI를 미친 듯이 쓰고 자기들끼리 떠드는구나’, 즉 그런 문제를 풀고 있지 않은 사람은 이런 시스템을 고민할 필요도 없고 AI agent를 굴릴 필요도 없다는 것이다. 다시 말해 open ended problems를 푸는 일로 갈수록 더 이동할 것이고, 그들은 극가속적으로 J curve 형태로 AI 기술을 발견하고 사용할 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Team Scaling Factor (TSF)

---

지금까지 앤트로픽은 내부에서 사용하는 방식과 사용량이 어떻게 팀 단위로 변화했는지를 통계 자료로 설명해주었다. 그렇다면

> 팀 단위로 했을 때 얼마나 이득인가???
{: .callout .callout-brown data-icon="💡" }

라는 질문이 들 수 있다. 분명히 태스크마다 이득의 정도가 다를 것이다. 따라서, 에이전트 수를 늘릴 때 목표 성과에 도달하는 속도가 얼마나 개선되는지 나타내는 지수를 TSF라고 정의하였고, 태스크별로 실험하였다.

$$
T(N)=\frac{W}{N^\lambda}
$$

$N$은 팀에 속한 에이전트 수다.

$T(N)$은 에이전트 $N$개가 정해진 목표 점수에 도달하는 데 걸리는 시간이다.

$\lambda$는 팀 스케일링 지수(TSF)다. 팀 규모를 $k$배로 늘리면 같은 목표 점수에 도달하는 시간은 이 식에서 $1/k^\lambda$배가 된다.

$W$는 해당 태스크와 목표 점수에 대해 데이터를 바탕으로 추정한 시간 상수다. $N=1$을 대입하면 $T(1)=W$이므로, 식이 예측하는 에이전트 한 개의 목표 점수 도달 시간이다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-005.png){: w="572" }

$\lambda$가 높을수록 팀 규모 확장의 시간적 이점이 크다. 단, 비용 효율까지 반드시 높아지는 것은 아니다. 결국 조직의 구조와 업무 분해 방식이 중요하다.

예를 들어서 mathematical proofs의 경우에 0.9로 팀 규모 확장을 했을 때 엄청난 퍼포먼스 이득을 보았다는 것이다.

(그래프의 ‘태스크 개수’는 분야별로 실험한 서로 다른 과제의 수다. 수학 증명 분야의 ‘2 tasks’는 실험 과제 두 개를 뜻하고, 막대 0.90과 0.87은 각 과제에서 추정한 TSF다. 연구진은 총 14개 과제 각각에서 에이전트 10개·30개·100개 팀을 비교했다.)

<div class="notion-gap" style="--gap: 1"></div>

### 3. 두 개의 자기개선 루프

---

여기서 이제 저 방법론을 활용해서 내부에서는 어떻게 AI를 개발하는지 두 가지 루프로 구분해서 설명한다.

즉, Model weight 자체를 개선하는 첫 번째 루프와 이를 활용하여 에이전트 팀 스트럭처를 개선하는 방법이다. 즉 가중치가 업데이트될수록 하네싱이 필요 없어진 것처럼, 인간의 능력치에서는 현재 Project manager (linear) 같은 시스템이 가장 일을 효율화하기 때문에 그 방식으로 모든 회사들이 수렴했지만, 이제 엄청난 지능의 존재들끼리 작업을 하게 되면 분명히 그 스트럭처도 맞춰서 바뀌어야 할 것이다. (둘이서 하는 것보다 혼자서 하는 게 이득인 순간들 또는 혼자서 하는 것보다 둘이서 하는 게 이득인 순간들로 바뀔 수도 있다.)

![](images/img-006.png){: w="638" }

- Loop 1 — Model Improvement: AI가 데이터·알고리즘·학습 과정을 개선하고 다음 모델의 가중치와 성능을 향상시킨다.
- Loop 2 — Organization Improvement: AI가 자신이 사용하는 도구, 에이전트 협업 구조, 업무 분배 방식을 개선한다.

두 루프는 서로 맞물리는 기어처럼 작동할 수 있다. 더 좋은 모델이 더 좋은 조직을 만들고, 더 좋은 조직이 다시 모델 개발을 가속한다. 완전 자율 RSI가 실현되었다는 의미는 아니다.

### 4. Physical AI: 하드웨어 자본의 병목

---

이제 현실 세계 장치 제어에 claude가 들어갔고, (실제 내 지인 미세유체연구실은 클로드코드로 점성 측정하기, 물방울 떨어뜨리기 등 다양한 실험 장비 컨트롤을 이미 하고 있다고 한다.)

아무튼 claude 내부에서 실험하던 것들을 살펴보자.

![](images/img-007.png){: w="642" }

현미경 실험에서도 4개 → 16개 에이전트로 늘리자 동일한 관찰량을 달성하는 시간이 24분 → 10분으로 단축되었다.

하지만 현미경 1대에서 8개 → 32개로 확장했을 때 관찰량은 약 20%만 늘었다. 물리 장치의 가용량이 병목이 된 것이다. 반대로 현미경을 1대 → 2대로 늘리자 16개 에이전트의 관찰량이 약 67% 증가했다.

> → 소프트웨어 에이전트는 빠르게 확장할 수 있지만 물리적 자본(Capital Limitation)에는 제약이 있다.
{: .callout .callout-brown data-icon="💡" }

여기서 재미있는 개념 하나가 등장한다. MHS.

> **Model Hardware Standard (MHS):** AI 에이전트가 현미경, 로봇 등 물리 장치를 발견하고, 기능·상태·안전 한계를 이해하며, 표준 드라이버를 통해 제어할 수 있도록 하는 공통 규격. MCP, CLI, API를 통해 연결된다.
{: .callout .callout-yellow data-icon="💡" }

[별도로 정독할 MHS 원문](https://www.anthropic.com/news/model-hardware-standard-research-preview)

<div class="notion-gap" style="--gap: 1"></div>

### 5. 에이전트 조직의 통제 및 검증

---

> “[We’ve seen that](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2#keep-caution-from-piling-up) when many agents work together, they can become overcautious, applying instructions more widely than intended.”

에이전트가 생성하는 결과물을 인간이 모두 직접 확인하는 것은 불가능에 가까워지고 있다. Anthropic의 대응 구조는 다음 5가지라고 말하고 있다.

> - 에이전트별 추적 가능한 신원 부여
> - 독립적 권한 관리 및 샌드박스
> - 에이전트 간 상호 검증
> - 에이전트 자체 오류 수정
> - 중요한 의사결정은 인간이 감독·승인
{: .callout .callout-brown data-icon="💡" }

결국 인간은 모든 업무를 직접 하는 사람이 아니라 문제를 정의하고 AI 조직을 설계·관리하며 중요한 결과를 검증하는 역할로 이동한다.

<div class="notion-gap" style="--gap: 2"></div>

### 핵심 요약

---

정리하면,

1. 모델이 발전하면서 팀이 이득이다.
2. 팀이 이득인 정도를 TSF라고 정의했고, 태스크마다 수치가 다르다.
3. 두 가지 루프, 모델 자체와 팀 스트럭처가 개선되고 있다.
4. 물리 세계 장비 제어도 이러한 팀 구조가 이득이다.
5. 결국 에이전트들끼리의 소통이 기하급수적으로 늘어나, 적절한 5가지의 장치들로 인간이 통제하겠다고 앤트로픽이 선언.

<div class="notion-gap" style="--gap: 1"></div>

> 내가 드는 생각은 결국에 팀 단위로 작업을 진행하고, 그 팀 스트럭처 짜는 것도 나는 현재 그냥 맡기고 있다. 하지만 한 명 project manager와 소통만 진행 중에 있다. 그런데 이 규모가 생각보다 크지는 않다. 많아야 5개의 팀 각 5명의 팀원 정도?? 총 25명??? 그런데 앤트로픽 연구팀 상위 10% 직원은 한 명당 50개가 넘는 에이전트를 동시에 굴린다고 하니,,,,, 솔직히 드는 생각은 저런 open problem을 풀기 때문에 저 팀원들이 많이 쓴다고 생각한다. 다시 말하면, open problem을 풀려고 노력해야 한다. 그 이유는 단순히 문제를 풀기 위해서라기보다, 적절하게 기술을 최전선에서 쓰기 위해서이다.
{: .callout .callout-yellow data-icon="💡" }

> 그리고 솔직하게 인간이 저거를 이해하려고 하는 게 오히려 작업에는 병목일 것이다. 그래서 AI native company들이 오히려 매출이 기하급수적으로 뜨는 재미있는 일이 벌어진 것이다. 다시 말해, 이 병목과 안전의 적절한 지점이 과연 있을까??? 인간은 욕심을 내어서 나아가려고 하는데?? 라는 의문을 가지며 글을 마친다.
{: .callout .callout-brown data-icon="💡" }
