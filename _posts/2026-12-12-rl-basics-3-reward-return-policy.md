---
layout: post
title: "강화학습 기본 개념 (3) - Reward, Return, Policy"
date: 2026-12-12 17:00:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, reward, return, discount-factor, policy]
description: "강화학습에서 가장 중요한 개념인 Reward와 Return의 차이, Discount Factor γ의 역할, 그리고 State를 Action으로 바꾸는 Policy(결정적/확률적, Inference vs Training)를 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-basics-3-reward-return-policy/
media_subpath: /blog/robotics/reinforcement-learning/rl-basics-3-reward-return-policy/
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

<div class="notion-gap" style="--gap: 1"></div>

지난시간에 강화학습 구조의 5가지 구성요소 (Agent, Env, State, Observation, Action) 을 다루었다. 이번시간 또한 굉장히 중요하고 또 중요한 reward and return 두가지 개념을 정확하게 정의하고 넘어가자.

## Chapter 4. Reward와 Return의 차이

이번 Chapter에서는 강화학습의 목적을 이해하기 위한 가장 중요한 두 가지 개념을 다룬다. 정말정말 강화학습에서 가장 중요한 개념이다.

---

> - **Reward:** 지금 순간 받은 보상.
> - **Return:** 지금 ~ 미래까지 받는 보상의 누적값
{: .callout .callout-yellow data-icon="👉🏻" }

<div class="notion-gap" style="--gap: 1"></div>

### 1. Reward란 무엇인가?

---

> reward는 에이전트가 행동을 수행한 결과로 받는 하나의 수치적 평가 신호이다.

![](images/img-001.png){: w="660" }

Agent가 $t$ 시점에서 행동 $a\_t$를 수행하면 환경의 상태가 변화하고, 그 결과로 보상 $r\_{t+1}$을 받게 된다.

$$
(s_t,a_t)\rightarrow(s_{t+1},r_{t+1})
$$

*(이 글에서는 Sutton & Barto 표기를 따라 행동 $a\_t$의 결과로 받는 보상을 $r\_{t+1}$로 쓴다. 논문에 따라 $r\_t$로 쓰기도 한다)*

예를 들어 로봇이 사과를 집어서 바구니에 넣는 작업에서는 다음과 같이 보상을 정의할 수 있다.

| 행동 결과 | Reward |
|---|---|
| 사과에 접근 | +1 |
| 헛손질 | -3 |
| 사과 잡기 성공 | +2 |
| 사과 떨어뜨림 | -5 |
| 사과를 바구니에 넣음 | +10 |

여기서 주의할 점은 `Reward`가 반드시 객관적인 행동 품질을 나타내는 것은 아니라는 점이다. **<u>사람이 정의한 목표와 평가 기준을 수치로 표현한 것</u>**이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Reward는 누가 만드는가? (3가지 방식)

---

![](images/img-002.png){: w="671" }

| 방식 | 예시 |
|---|---|
| Code | 사과의 위치가 바구니 내부이면 +10 |
| Neural Network | 영상에서 헛손질을 감지하면 -3 |
| Human | 사람이 행동을 직접 관찰하고 점수를 부여 |

<div class="notion-gap" style="--gap: 1"></div>

### 3. Reward → Return concept

---

로봇에게 두 가지 행동 방식이 있다고 가정한다. 여기서 return의 정의는 지금 순간으로부터 에피소드가 끝날 미래까지의 누적된 보상의 합이다.

아래 그림의 예시에서, 행동1인 순간 누적 보상은

> A: 5 + 2 + 0 -10 = -3
>
> B: -2 + 0 + 0 + 10 = 8
{: .callout .callout-yellow data-icon="📜" }

![](images/img-003.png){: w="660" }

<div class="notion-gap" style="--gap: 1"></div>

첫 번째 행동의 `Reward`만 비교하면 방법 A (5 vs -2) 가 더 좋다. 하지만 이후의 모든 보상을 더하면 방법 B가 더 좋다. 따라서, 강화학습에서는 개별 Reward만 보는 것이 아니라 미래에 받는 Reward까지 합산한 **`Return`**을 고려한다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Return의 수학적 정의

---

![](images/img-004.png){: w="666" }

일단 **`할인율을`** 적용하지 않고, 시간 $t$에서의 Return을 정의한다. 지금 행동한 결과로 받을 보상부터 에피소드가 끝나는 시점 $T$까지의 보상을 전부 더하는 것이다. (할인율이 처음들었을 수 도 있다, 이후에 설명할 예정이니 걱정하지 말자)

<div class="notion-gap" style="--gap: 1"></div>

사과를 집는 에피소드에서 각 의사결정 단계마다 다음과 같이 Dense Reward를 줬다고 가정하고, 아래 계산을 살펴보자.

![](images/img-005.png){: w="613" }

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-006.png){: w="612" }

![](images/img-007.png){: w="608" }

![](images/img-008.png){: w="612" }

| 시점 | 행동 | Reward $r\_{t+1}$ | Return $G\_t$ |
|---|---|---|---|
| 0 | 접근 | 0 | 10 |
| 2 | 잡기 | +2 | 13 |
| 3 | 들기 | +1 | 11 |
| 4 | 투입 | +10 | 10 |

헛손질을 보면 Reward는 음수인데, Return은 시점 0과 동일한 것은, 이후에 받은 보상까지 포함하기 때문이다. 그렇다고 헛손질이 좋은 행동이었다는 뜻은 아니다. 즉, 같은 상황에서 다른 행동을 했다면 어떤 결과가 나왔을지도 비교해야 한다.

> 여기서 포인트는, 아직 행동을 수행하지 않았다면 실제 미래 Return을 정확히 알 수 없고, 위 표는 **이미 경험한 행동 과정으로부터 계산한 Return인 것이다. (즉 에피소드 하나를 다 끝내고 채점)**
>
> (이게 비효율적이라고 생각해서, 그렇지 않은 방법론도 추후에 나온다)
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 5. Discounted Return (할인 누적 보상)

---

그런데 미래에 받을 보상을 모두 동일하게 중요하게 생각해야 하는가? 지금 10점을 받는 것과 100단계 이후에 10점을 받는 것을 다르게 평가하고 싶을 수 있다. 이때 사용하는 값이 Discount Factor $\gamma$이다.

$$
G_t=r_{t+1}+\gamma r_{t+2}+\gamma^2 r_{t+3}+\cdots
$$

바로 다음 보상 $r\_{t+1}$에는 1을 곱하고, 그보다 한 단계 늦는 보상부터 $\gamma$를 한 번씩 더 곱한다. 예를 들어 $\gamma=0.8$이면 $r\_{t+2}$는 80%, $r\_{t+3}$는 64%로 반영하는 것이다.

> 할인율은 “그 행동이 성공에 실제로 기여한 비율”이나 “그 행동을 선택할 확률”이 아니다. 미래 보상을 현재 시점에서 얼마나 중요하게 평가할지 정하는 기준이다.
{: .callout .callout-orange data-icon="💡" }

#### 할인율을 쓰는 이유 3가지

---

> 1. 끝없이 이어지는 작업에서도 보상 크기가 일정 범위 안에 있고 $0\leq\gamma<1$이면 누적 보상이 유한한 값으로 수렴한다.
> 2. 다른 조건이 같고 최종 보상이 양수라면, 같은 보상을 더 빨리 얻는 경로를 선호하게 된다. 괜히 돌아가거나 헛손질하면서 시간을 끌 이유가 줄어드는 것이다.
> 3. 미래를 얼마나 멀리 내다볼지 조절할 수 있다. 먼 미래의 불확실성을 덜 반영한다는 직관도 가능하지만, $\gamma$ 자체가 실제 성공 확률을 측정한 값은 아니다.
{: .callout .callout-yellow data-icon="👉🏻" }

끝나는 시점이 정해진 작업에서는 $\gamma=1$로 두고 보상을 그대로 더할 수도 있다. 어떤 값을 쓸지는 우리가 원하는 목표에 따라 정하는 것이다.

<div class="notion-gap" style="--gap: 2"></div>

여기서 할인율을 포함한 return의 식은 다음과 같다.

$$
G_t=\sum_{k=0}^{T-t-1}\gamma^k r_{t+k+1}
=r_{t+1}+\gamma r_{t+2}+\gamma^2 r_{t+3}+\cdots+\gamma^{T-t-1}r_T
$$

여기서 $G\_t$는 시점 $t$에서의 Return, $\gamma$는 할인율(Discount Factor), $r\_{t+k+1}$은 미래에 받는 보상, $T$는 에피소드의 종료 시점이다. 보상 $r$과 할인율 $\gamma$는 서로 다른 기호이다.

<div class="notion-gap" style="--gap: 2"></div>

![](images/img-009.png){: w="662" }

> 할인율을 어떤 값으로 선택해야 하는지, 학습에 어떤 영향을 주는지는 이후 챕터에서 본격적으로 다룬다. 여기서는 미래 보상에 적용하는 가중치라는 점을 이해하면 된다.

<div class="notion-gap" style="--gap: 1"></div>

### 6. Sparse Reward vs Dense Reward

---

| 구분 | Sparse Reward | Dense Reward |
|---|---|---|
| 보상 신호 | 드물게 제공 | 빈번하게 제공 |
| 설계 난이도 | 비교적 낮음 | 비교적 높음 |
| 학습 신호 | 부족할 수 있음 | 풍부할 수 있음 |
| Return 계산 | 가능 | 가능 |
| Discount Factor 적용 | 가능 | 가능 |

이것도 앞으로 너무 많이 등장할 개념이기 때문에 확실하게 짚고 넘어가야한다. sparse reward와 dense reward 말그대로 sparse는 드물게 채점한다. 그러니까 에피소드 끝날때 한번 점수를 채점하고, 그거를 할인율로 역으로 이전 프레임들에 리턴값들을 계산한다. dense reward는 이와 반대로, 모든 프레임들을 채점하고, 그리고 return 값을 계산한다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. 핵심 개념 정리

---

![](images/img-010.png){: w="671" }

> 너무 중요해서 계속 말하지만, Reward 하나가 아니라 기대 Return을 최대화하는 것이 핵심이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

자 이제 우리가 맨날말하던 `pi` , 즉 정책모델에 대해서 다루어보자.

<div class="notion-gap" style="--gap: 2"></div>

## Chapter 5. Policy란 무엇인가?

---

여기서 정말 중요한 것은 강화학습을 통해 개선하려는 대상이 ‘`Policy`’라는 점이다. `Agent`는 행동하고 학습하는 주체이고, **Policy는 그 Agent가 주어진 상황에서 어떤 행동을 선택할지 결정하는 방법**이다. (알고리즘에 따라 Value Function 같은 다른 구성 요소도 함께 학습한다, 이후에 개념 설명예정)

<div class="notion-gap" style="--gap: 1"></div>

### 1. Policy를 표현하는 방법

---

> 1. *코드 기반: 사람이 조건문이나 규칙으로 행동을 정해 둔다.*
> 2. *Table 기반: 상태별 행동이나 행동 확률 등을 표에 저장한다.*
> 3. *Neural Network 기반: 신경망으로 행동이나 행동 분포를 계산한다.*
{: .callout .callout-orange data-icon="🧠" }

![](images/img-011.png){: w="720" }

$$
a_t = \pi (s_t)
$$

이는 Policy를 수학적으로 표현하는 방식의 예시이다. 주의할 점이 신경망을 쓴다고 무조건 Deep RL은 아니고, 강화학습에서 Policy나 Value Function 등을 깊은 신경망으로 표현하면 Deep RL이라고 부른다.

<div class="notion-gap" style="--gap: 3"></div>

### 2. Deterministic Policy vs. Stochastic Policy

---

이것은 나도 생각보다 늦게 깨달은 개념이다. Policy가 항상 확률을 출력하는 것은 아니며, 크게 두 가지 방식이 있다.

- Deterministic Policy는 같은 입력에 대해 정해진 행동을 출력한다.

$$
a_t=\pi_\theta(s_t)
$$

- Stochastic Policy는 행동의 확률분포를 정의하고, 그 분포에서 행동을 뽑는다.

$$
a_t\sim\pi_\theta(\cdot\mid s_t)
$$

여기서 $\theta$는 학습하는 파라미터이다. 실제 로봇에서는 전체 상태 $s\_t$ 대신 관측 $o\_t$나 관측 이력을 입력으로 받을 수도 있다.

![](images/img-012.png){: w="663" }

즉, 정책모델은 현재 상태 중에서도 입력으로 받는 정보에 대해서 액션을 확률분포로 내뱉는다. (Stochastic Policy의 경우)

<div class="notion-gap" style="--gap: 2"></div>

아래의 예시표는 학습 이전과 이후에 그 확률분포가 어떻게 변화하는지를 보여주는 간단한 예시이다. 즉, 학습이후에는 장기적으로 유리한 행동을 (high return) 고르도록 학습이 되었을 것이고, 그게 바로 오른쪽으로 이동하는 것임을 알 수 있다.

![](images/img-013.png){: w="660" }

<div class="notion-gap" style="--gap: 2"></div>

### 3. Inference vs Online RL

---

이부분이 은근히 헷갈리는 부분이다. 행동을 계속한다고 모델이 저절로 학습하는 것은 아니다. `Online RL`은 환경에서 새 경험을 모으고,` 그 경험으로 Policy 등의 파라미터를 업데이트하는 과정`이다. 추론만 수행하고 업데이트하지 않으면 Policy는 그대로이다.

![](images/img-014.png){: w="720" }
_은근히 햇갈리기 때문에, 이부분을 정확하게 머리속에 넣어놓자_

<div class="notion-gap" style="--gap: 2"></div>

### 4. 강화학습의 목적을 수식으로 표현하기

---

결국 최적의 `Policy`를 찾는다는 것은, 정해진 시작 상태 분포에서 그 Policy로 행동했을 때 기대 Return이 최대가 되도록 한다는 뜻이다. 한 번 운 좋게 얻은 결과만 보는 것이 아니라 여러 실행에서의 기댓값을 보는 것이다.

$$
\pi^*\in\arg\max_\pi\mathbb E_\pi[G_0]
$$

| 기호 | 의미 |
|---|---|
| $\pi$ | 현재 고려하는 Policy |
| $G\_0$ | 출발 시점에서의 Return |
| $\mathbb E\_\pi$ | 해당 Policy로 행동했을 때의 기댓값 |
| $\arg\max$ | 해당 값을 최대화하는 대상을 찾는다 |
| $\pi^\*$ | 최적의 Policy |

참고: [Sutton & Barto, Reinforcement Learning: An Introduction — Chapter 3](https://web.stanford.edu/class/psych209/Readings/SuttonBartoIPRLBook2ndEd.pdf)
