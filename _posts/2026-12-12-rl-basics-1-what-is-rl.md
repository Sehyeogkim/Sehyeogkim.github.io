---
layout: post
title: "강화학습 기본 개념 (1) - 강화학습이란? 지도·비지도학습과의 차이"
date: 2026-12-12 15:00:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, supervised-learning, unsupervised-learning, behavior-cloning]
description: "사과를 집어 바구니에 넣는 로봇으로 강화학습이 왜 필요한지 살펴보고, 지도학습·비지도학습·강화학습이 무엇이 다른지, BC 이후 RL fine-tuning이 왜 쓰이는지 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-basics-1-what-is-rl/
media_subpath: /blog/robotics/reinforcement-learning/rl-basics-1-what-is-rl/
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

## Chapter 1. 강화학습이란 무엇인가?

---

### 1. 강화학습 동기

---

우리가 사과를 집어서 바구니에 넣는 로봇을 제작하고 있다고 상상해보자.

![](images/img-001.png){: w="720" }

_사과에 접근하고, 잡고, 바구니에 넣는 작업의 개념도 · AI 생성 이미지_

<div class="notion-gap" style="--gap: 1"></div>

가장 먼저 생각할 수 있는 방법은 그냥 직접 코딩하는 방법이다.

> - 사과의 위치를 파악한다. → apple = observe("apple")
> - 로봇 팔을 사과 쪽으로 이동한다. → move(apple)
> - 그리퍼를 닫는다. → gripper(off)
> - 사과를 들어 올린다. → lift(apple)
> - 바구니로 이동한다. → move(basket)
> - 그리퍼를 연다. → gripper(on)
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

그런데 사과가 움직이거나, 중간에 장애물이 생기거나, 사과를 떨어뜨리는 상황이 발생할 수 있다.

즉, 모든 경우의 수, 그러니까 모든 상황에 대응하는 코드를 작성하기는 사실상 어렵다.

<div class="notion-gap" style="--gap: 1"></div>

따라서, 강화학습은:

> **사람이 어떻게 행동해야 하는지 일일이 알려주는 대신, 로봇이 행동의 결과를 경험하면서 스스로 좋은 행동을 학습하게 만드는 것**

<div class="notion-gap" style="--gap: 1"></div>

### 2. 강화학습의 가장 직관적인 예시

---

![](images/img-002.png){: w="720" }

_목표에 도달하면 +10, 함정에 빠지면 -10을 받는 미로 예시 · AI 생성 이미지_

(그림에서 굵은 선은 벽, 가는 선은 칸을 나누는 격자이다.)

주황색 점선은 목표로 가는 경로의 예시이고, 미로 속 로봇을 예로 들어보자. 로봇은 상하좌우로 움직여 보고, 출구에 도착하면 +10, 함정에 빠지면 -10을 받는다고 가정한다. 처음에는 헤매더라도 경험을 쌓으면서 출구에 도달하기 유리한 방향을 학습하는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. 강화학습의 기본적인 작동 구조

---

강화학습의 기본적인 작동 구조는 다음과 같다.

![](images/img-003.png){: w="663" }

<div class="notion-gap" style="--gap: 1"></div>

여기서부터 정말 1억 번은 보게 될 개념들이다. (머리속에 제대로 넣어 놓자)

---

| 용어 | 의미 | 미로 예시 |
|---|---|---|
| Agent | 행동하는 주체 | 로봇 |
| Environment | 행동이 이루어지는 환경 | 미로 |
| State | 환경의 현재 상태 | 로봇의 위치 등 |
| Action | Agent가 선택한 행동 | 상하좌우 이동 |
| Reward | `환경 또는 평가 시스템`이 제공하는 보상 | +10, -10 |
| Policy | `행동을 결정하는 규칙` | 어느 방향으로 이동할지 |

(observation 과 state 구분을 꼭 기억하자!!)

<div class="notion-gap" style="--gap: 1"></div>

### 4. 강화학습의 가장 중요한 특징

---

여기서 정말 중요한 특징이 있다.

> 강화학습의 목적은 지금 당장 가장 높은 보상을 받는 행동을 하는 것이 아니다.
>
> `장기적으로 가장 많은 누적 보상`을 얻는 것이 목적이다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-004.png){: w="654" }

<div class="notion-gap" style="--gap: 1"></div>

사실 인간과 마찬가지이다. 우리가 어떤 행동을 평가할 때, 당장의 보상 뿐 아니라 미래에 기대하는 보상까지 생각한다. 예를 들어 당장 공부하는 것은 힘들고 게임을 하는 것이 즐거울 수 있다. 하지만 장기적인 목표를 고려한다면 당장의 즐거움(게임, 유튜브 보기 등)을 잠깐 포기하는 것이 더 좋은 선택일 수 있다.

> 강화학습은 `장기적인` 관점으로 해석한다는 것이다.
{: .callout .callout-yellow data-icon="💡" }

따라서, `Return, Value Function, Bellman Equation` 등의 개념이 필요해지는 것이다. (이후에 살펴볼 예정이다.)

<div class="notion-gap" style="--gap: 1"></div>

### 5. 강화학습에서는 정확히 무엇을 학습하는가?

---

강화학습에서는 결국 `장기적으로 유리한 행동을 선택`하도록 `Policy`를 바꾸는 것이다. (나도 나중에서야 중요하다고 깨달은 부분이다.) 여기서 Policy는 행동 하나가 아니라 행동을 선택할 확률분포를 내놓는다. 예를 들어 학습 이후 오른쪽 80%, 위쪽 10%, 아래쪽 5%, 왼쪽 5%로 선택할 수 있다는 것이다.

(<u>다만 실제로 10번 실행했을 때 정확히 그 비율대로 나오는 것은 아니고, 항상 행동 하나를 출력하는 결정적 Policy도 있다.)</u>

![](images/img-005.png){: w="669" }

> 강화학습의 목적 자체는 결국 기대 누적 보상을 최대화하는 Policy를 찾는 것이라고 이해하면 된다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. 강화학습의 최종 정의

---

다시한번 목적을 최종적으로 정리해보면,

> 강화학습이란 `Agent가 환경과의 상호작용`에서 얻은 경험을 이용해, `장기적인 기대 누적 보상을 최대화`하도록 `행동 방식을 학습`하는 방법이다.
{: .callout .callout-yellow data-icon="💡" }

> 단순히 좋은 보상을 받은 직전 행동을 무조건 강화하는 것이 아니라, 어떤 행동이 장기적으로 좋은 결과를 만들어냈는지 판단하는 것이 강화학습의 핵심 문제이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 7. 오늘의 핵심 정리

---

- 사람은 반드시 정답 행동을 알려줄 필요가 없다.
- Agent는 행동하고 그 결과를 경험한다.
- Reward는 행동의 결과를 평가하는 신호다.
- Policy는 행동을 결정하는 방법이다.
- 학습의 목표는 즉각적인 보상이 아니라 장기적인 기대 누적 보상의 최대화다.

---

<div class="notion-gap" style="--gap: 1"></div>

다음 챕터는 학습의 종류들을 살펴보고, 강화학습과 비교해보자.

<div class="notion-gap" style="--gap: 2"></div>

## Chapter 2. 지도학습, 비지도학습, 강화학습의 차이

---

머신러닝의 대표적인 학습 방식은 다음 세 가지이다.

![](images/img-006.png){: w="643" }

각각의 의미를 하나씩 살펴보자.

<div class="notion-gap" style="--gap: 1"></div>

### 1. Supervised Learning (지도학습)

---

가장 기본적인 지도학습은 말 그대로, 정답지를 알려주고 그것을 output 하도록 학습 하는 가장 기본적인 방식이다.

![](images/img-007.png){: w="668" }

<div class="notion-gap" style="--gap: 1"></div>

$$
\hat{y}=f_\theta(x)
$$

- $x$: 입력 데이터
- $y$: 정답
- $\hat{y}$: 모델이 예측한 출력
- $\theta$: 모델의 파라미터

> 사람의 원격 조작 데이터(Human Teleoperation Data)를 이용해 VLA를 미세 조정하는 행동 복제(Behavior Cloning, BC)가 대표적인 지도학습 예시다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 4"></div>

### 2. Unsupervised Learning (비지도학습)

---

이와 다르게 비지도학습은 정답지를 따로 주지않고, 스스로 패턴을 분석하도록 학습한다. 예를 들어 비슷한 데이터를 묶는 군집화(Clustering)가 있다.

![](images/img-008.png){: w="655" }

즉, 비지도학습의 핵심은 정답을 예측하는 것이 아니라 **데이터에 내재된 구조를 발견하는 것**이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Reinforcement Learning (강화학습)

---

강화학습은 비지도학습과 동일하게 정답 없이, 행동의 결과에 대한 보상을 통해 더 좋은 행동 방식을 학습하는 것이다.

![](images/img-009.png){: w="671" }

<div class="notion-gap" style="--gap: 1"></div>

사람이 정확하게 언제 그리퍼를 닫아야 할지 알려주지 않고, `강화학습 규칙`에 따라서 스스로 학습하는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 세 가지 학습 방식 비교

---

| 구분 | 지도학습 | 비지도학습 | 강화학습 |
|---|---|---|---|
| 영어 | Supervised | Unsupervised | Reinforcement |
| 정답 라벨 | 있음 | 없음 | 필수 아님 |
| 학습 신호 | 정답과의 오차 | 데이터의 구조 | 보상 |
| 학습 목적 | 정확한 예측 | 패턴 발견 | 누적 보상 최대화 |
| 대표 방법 | 분류, 회귀, BC | Clustering, PCA | Q-Learning, PPO |
| 로봇 예시 | 사람 행동 모방 | 물체 특징 분석 | 행동 방식 개선 |

개념을 이해할때는 비교를 들면서 생각해보자.

<div class="notion-gap" style="--gap: 1"></div>

#### 지도학습

- 선생님이 문제와 정답을 함께 알려준다.
- “이 상황에서는 이렇게 행동한다.”

#### 비지도학습

- 자료를 주고 스스로 규칙을 발견하도록 한다.
- “이 데이터들의 공통점을 찾는다.”

#### 강화학습

- 행동의 결과를 평가하고 스스로 더 좋은 방법을 찾도록 한다.
- “선택한 행동의 결과를 이 정도로 평가한다.”

<div class="notion-gap" style="--gap: 2"></div>

### 5. 강화학습이 특별한 이유

---

세 가지 학습 방식 중 강화학습에는 아주 중요한 특징이 하나 더 있다.

**Agent가 어떤 행동을 선택하느냐에 따라 앞으로 경험할 데이터 자체가 달라진다.**

> 그러니까 실제로 행동하는 과정에서 얻은 결과도 학습 데이터로 쓸 수 있다는 것이다. 특히 온라인 RL에서는 바뀐 Policy가 새로운 경험을 모으고, 그 경험으로 다시 학습한다. BC도 처음 보는 상황에서 일반화할 수 있지만, 일반적인 BC는 수집된 시연 데이터에 맞춰 학습하므로 실행 중 나온 결과가 자동으로 학습에 반영되지는 않는다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. 그렇다면 왜 BC 이후에 RL을 수행하는가?

---

아무것도 학습하지 않은 로봇과 BC를 통해 기본적인 행동 능력을 획득한 로봇을 비교한다.

![](images/img-010.png){: w="670" }

<div class="notion-gap" style="--gap: 1"></div>

#### 처음부터 RL을 한다면?

---

문제는 **평가할 수 없다는 것이 아니라, 평가 결과로부터 유용한 학습 신호를 얻기 어렵다는 것**이다.

예를 들어 로봇이 사과를 한 번도 잡지 못하고 모든 경험에서 0점만 받는다면, 어떤 행동이 성공으로 이어지는지 학습하기 어려워진다.

BC는 이러한 초기 탐색 문제를 완화한다. 다만 반드시 BC가 필요한 것은 아니고, BC의 품질이 나쁘면 오히려 탐색을 방해할 수도 있다.
