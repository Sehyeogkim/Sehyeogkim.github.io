---
layout: post
title: "강화학습 기본 개념 (2) - Agent, Environment, State, Observation, Action"
date: 2026-12-12 16:30:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, agent, environment, state, observation, action, pomdp]
description: "강화학습을 이루는 다섯 가지 요소 Agent, Environment, State, Observation, Action을 로봇 예시로 정리한다. State와 Observation의 차이(Fully/Partially Observable), Memory, 그리고 Pi0.5 같은 VLA의 입력·출력 구조까지 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-basics-2-agent-environment-state-observation-action/
media_subpath: /blog/robotics/reinforcement-learning/rl-basics-2-agent-environment-state-observation-action/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 1 | 강화학습이란 무엇인가? |
| 2 | 지도학습, 비지도학습, 강화학습의 차이 |
| 3 | Agent, Environment, State, Observation, Action |
| 4 | Reward와 Return의 차이 |
| 5 | Policy란 무엇인가? |
| 6 | Episode, Trajectory, Timestep |
| 7 | Exploration vs. Exploitation |

지난시간에 기본중 기본인 강화학습과 다른 학습의 차이점, 그리고 강화학습의 동기 (필요성) 에 대해서 다루었다. 이번에는 강화학습의 구조 그리고 이루는 요소들의 기본개념을 짚고 넘어가자.

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 3. Agent, Environment, State, Observation, Action

---

### 1. 기본 구조

---

강화학습 시스템을 구성하는 다섯 가지 기본 요소를 정확하게 이해할 필요가 있다. 기본적으로는 agent가 인간이라고 항상 그냥 상상하자. 우리가 세상에서 이것저것 움직이고, 생각하고 활동하면서 세상이 변화한다. 그 변화한 상태를 다시 우리 인간이 관찰하고 다음 행동을 결정하고, 이행하는 순환을 돈다.

여기서 우리의 행동을 누군가가 채점해주고 우리가 더 높은 결과에 행동들을 하도록 ‘학교’에서 배우는 것이 바로 강화학습 기본 구조이다.

![](images/img-001.png){: w="656" }

<div class="notion-gap" style="--gap: 1"></div>

### 2. Agent (에이전트)

---

환경에서 정보를 받아 행동을 결정하는 주체이다. (인간이라고 생각하면 쉽다)

![](images/img-002.png){: w="658" }

<div class="notion-gap" style="--gap: 1"></div>

여기서 나도 헷갈렸던 부분은 개념적으로 `Agent와 Policy 자체가 같은 뜻은 아니라는 것`이다. 그러니까 구성 요소와 역할을 구분해서 볼 필요가 있다.

| 구성 요소 | 역할 |
|---|---|
| Agent | 행동하고 학습하는 전체 **주체** |
| Policy | **행동을 결정하는 방법** |
| Learning Algorithm | Policy를 개선하는 방법 |

예를 들어 VLA를 PPO로 학습시키는 시스템을 생각하면, VLA는 Policy 역할을 하고 PPO는 학습 알고리즘 역할을 한다고 볼 수 있다.

인간이 행동을 결정하는 방법 = 뇌를 사용해서 이므로, 즉 뇌 = policy이고 인간 = Agent인 것이다. 그리고 공부방법(e.g 책읽기) = learning algorithm 이 되겠다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Environment

---

Agent가 행동하고, 그 행동의 결과가 발생하는 세계이다.

![](images/img-003.png){: w="677" }

> **Agent가 행동을 선택할 수는 있지만, 그 결과까지 마음대로 결정할 수는 없다**
{: .callout .callout-orange data-icon="💡" }

너무 심플하고 직관적이니 넘어가자.

<div class="notion-gap" style="--gap: 1"></div>

### 4. State

---

State는 특정 시점에서 `환경의 상태를 나타내는 정보`이다. 강화학습의 기본 모델에서는 다음 상태와 보상을 예측하는 데 필요한 정보를 담는다고 볼 수 있다.

![](images/img-004.png){: w="659" }

$$
s_t=[q_t,\dot{q}_t,x_{\mathrm{apple}},\ldots]
$$

여기서 $q\_t$는 관절 각도, $\dot{q}\_t$는 관절 속도, $x\_{\mathrm{apple}}$은 사과의 위치 같은 정보이다.

> 환경의 상태를 나타내는 정보 다시말해, state가 있다면 우리는 어떤 환경인지를 알 수 있다는 말이다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 5. Observation

---

State는 환경의 상태이고, Observation은 Agent가 실제로 전달받는 관측 정보이다.

예를 들어 카메라 이미지는 환경 전체를 그대로 담지 못하고, 가려진 부분이나 질량 같은 정보는 알려주지 않는다. State는 행동하기 전에도 존재하고, 행동이나 환경의 변화에 따라 다음 State로 바뀐다.

![](images/img-005.png){: w="606" }

![](images/img-006.png){: w="610" }

| 정보 | State에 포함 가능 | RGB Observation에서 직접 확인 |
|---|---|---|
| 사과의 색깔 | O | O |
| 사과의 정확한 3D 위치 | O | X |
| 사과의 질량 | O | X |
| 접촉 마찰계수 | O | X |
| 물체의 실제 속도 | O | X |
| 가려진 물체의 위치 | O | X |

> 여기서 미치도록 중요한 개념이 등장한다. 관측만으로 의사결정에 필요한 State를 알 수 있으면 완전 관측(Fully Observable), 일부만 알 수 있으면 부분 관측(Partially Observable)이라고 한다.
{: .callout .callout-green data-icon="💡" }

우리가 앞서 이야기한 “엄마 모델”이 더 많은 정보를 받는다는 비유와 연결할 수는 있지만, 정보가 많다는 이유만으로 완전 관측인 것은 아니다. 학습 때만 특권 정보를 쓰는 Teacher와 실제 실행하는 Policy가 받는 정보도 구분해서 볼 필요가 있다.

<div class="notion-gap" style="--gap: 1"></div>

#### Example

---

위 표는 단일 RGB 이미지에서 직접 읽을 수 있는지를 단순화한 예시이다. 깊이 센서나 여러 프레임, 추정 모델을 사용하면 위치나 속도 등을 추정할 수 있고, State에 어떤 정보를 넣는지도 문제 정의에 따라 달라진다.

![](images/img-007.png){: w="664" }

<div class="notion-gap" style="--gap: 2"></div>

### 6. Action (행동)

---

Action은 **Agent가 환경에 전달하는 행동 또는 제어 명령**이다.

$$
a_t=[\Delta x,\Delta y,\Delta z,
\Delta R_x,\Delta R_y,\Delta R_z,g]
$$

|  | Discrete Action | Continuous Action |
|---|---|---|
| 선택지 | 불연속적인 값 | 연속적인 수치 |
| 대표 사례 | 미로, 게임 | 로봇 팔, 자율주행 |
| 예시 | 왼쪽, 오른쪽 | 2.35cm 이동 |
| 대표 알고리즘 | DQN | SAC, TD3 |

(알고리즘은 당황해하지 말자, 이후에 다 다룰 것이다)

<div class="notion-gap" style="--gap: 1"></div>

### 7. 다섯 가지 개념을 하나로 연결

---

![](images/img-008.png){: w="661" }

$$
s_t \rightarrow o_t \rightarrow a_t \rightarrow s_{t+1}
$$

> 여기서, state 중 observation이 결정되고 이를 agent에 넣으면 action이 생기고, 이 액션이 환경에 작용하면 새로운 state에 도달하게 된다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

추가적으로, memory 까지 같이 들어간다고 가정을 하게 되면 다음과 같은 흐름으로 우리가 구성할 수 있는 구조를 그릴 수 있다.

![](images/img-009.svg){: w="560" }
_실제로는 당연히 메모리도 들어가게 된다. 하지만, 여기서 과거 정보가 observation에 암묵적으로 담겨 있기도하다, 이것에 대해서는 나중에 깊게 생각해보고 다루어보자_

<div class="notion-gap" style="--gap: 2"></div>

근데 여기서 의문이 하나 생긴다. state → observation 이 이제 agent에게 들어가는 것으로 알고 있는데, 논문들은 둘다 들어가는 것으로 나와있다. 뭐지?

### 8. 논문에서 VLA에 State와 Observation을 함께 입력하는 이유

---

![](images/img-010.png){: w="820" }

[OpenPi π₀.₅ on Jetson Thor \| Jetson AI Lab](https://www.jetson-ai-lab.com/tutorials/openpi_on_thor/)

> 가장 흔하게 헷갈리는 **논문 속 `state`의 세 가지 실제 의미**를 보면 왜 그렇게 쓰는지 바로 이해할 수 있다:
>
> <br>• **로봇 proprioception(자세·관절 상태):** VLA 논문에서 `obs`(observation)를 카메라 이미지($I\_t$)나 언어 지시문($l$)으로 부르고, 로봇 관절 각도·말단 위치·그리퍼 열림 정도 같은 로봇 proprioceptive vector(고유수용성 정보)를 관습적으로 `state`라고 부르는 경우가 많다. 환경 전체의 state가 아니라 "로봇 자신의 기계적 상태"라는 뜻이다.
>
> <br>• **저차원 상태 벡터(Low-dimensional state):** 픽셀 이미지($o\_t$) 대신 물체 좌표, 속도, 각도처럼 핵심 수치만 뽑아 만든 상태 표현을 `state`라고 부르는 경우이다. 시뮬레이션이나 상태 기반 정책(state-based policy) 논문에서 자주 등장한다.
>
> <br>• **보조 입력·특권 정보(Privileged / auxiliary state):** 학습할 때만(예: Critic이나 Value/Reward 모델에만) 물체 질량, 마찰계수, 정확한 3D pose 같은 추가 정보를 넣어주면서 이를 `state`라고 표기하는 경우도 있다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

정리하면, $o\_t$는 로봇이 실제로 입력받는 관측 정보라고 이해하면 된다. 환경의 State $s\_t$를 센서로 관측한 결과이고, 센서 잡음이나 가림 때문에 일부 정보가 빠질 수 있다. 논문마다 `state`와 `observation`을 다르게 표기하니, 이름보다 실제로 어떤 정보가 들어가는지를 확인해야 한다.
