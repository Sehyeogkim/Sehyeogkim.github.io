---
layout: post
title: "강화학습 수학 개념 (2) - Markov Chain, MRP, MDP"
date: 2026-12-13 14:40:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, markov-chain, mrp, mdp, policy]
description: "날씨와 로봇 사과 잡기 예시로 Markov Chain, 전이 확률 행렬, 정상 분포, Markov Reward Process를 정리하고, Action을 추가한 MDP의 구성 요소와 Policy를 고정하면 MRP가 되는 관계, 그리고 Planning·Model-based·Model-free의 차이를 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-math-2-markov-chain-mrp-mdp/
media_subpath: /blog/robotics/reinforcement-learning/rl-math-2-markov-chain-mrp-mdp/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| **8** | **확률, 조건부 확률, 기댓값** |
| 9 | Markov Property |
| 10 | Markov Chain & Markov Reward Process |
| 11 | MDP (Markov Decision Process) |
| 12 | Discount Factor |
| 13 | State Value Function $V(s)$ |
| 14 | Action Value Function $Q(s,a)$ |
| 15 | Bellman Equation |
| 16 | Optimal Policy & Bellman Optimality Equation |

지난 시간에 확률과 Markov Property를 살펴본 이유는 결국 이번 시간에 다룰 `Markov Chain, Markov Reward Process, Markov Decision Process`라는 세 가지 개념을 이해하기 위함이었다.

지난 시간에 다룬 가장 중요한 개념:

> Markov Property의 핵심은 현재 State에 다음 State의 확률분포를 예측하는 데 필요한 과거 정보가 충분히 담겨 있다는 것이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

이번 시간에는 Markov Property를 이용한 세 가지 프로세스(시스템)를 살펴본다. 먼저 MC와 MRP를 살펴본 뒤 후반부에서 MDP로 넘어간다.

![](images/img-001.png){: w="671" }

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 10. Markov Chain & Markov Reward Process

### 1. Markov Chain (마르코프 연쇄)

---

Markov Chain(마르코프 연쇄)은 **Markov Property를 만족하면서 시간에 따라 State가 확률적으로 변화하는 `시스템`**`이다`.

가장 간단한 예시는 날씨이다. 날씨는 두 가지 State만 가질 수 있다고 가정하자.

> - Sunny: 맑음
> - Rainy: 비
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

그리고 내일의 날씨는 오늘의 날씨에만 의존한다고 가정하자.

![](images/img-002.png){: w="670" }

위 사진을 보면 현재 시스템은,

오늘 날씨가 맑다면 내일도 맑을 확률은 80%, 비가 올 확률은 20%이고,

반대로 오늘 비가 온다면 내일 맑아질 확률은 40%, 계속 비가 올 확률은 60%이다.

> 여기에는 Agent도 없고, Action도 없고, Reward도 없고, 단순히 **State가 일정한 확률 규칙에 따라 변화하는 시스템**만 존재하는 것이 핵심이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 2. State Transition Probability (상태 전이 확률)

---

`Markov Chain`에서는 **현재 State에서 다음 State로 변화할 확률**을 다음과 같이 표현한다. ($s'$는 다음 State이다.)

$$
\boxed{
P_{ss'}=P(S_{t+1}=s'\mid S_t=s)
}
$$

| 기호 | 의미 |
|---|---|
| $s$ | 현재 State |
| $s'$ | 다음 State |
| $P\_{ss'}$ | 현재 State에서 다음 State로 변화할 확률 |

<div class="notion-gap" style="--gap: 1"></div>

앞선 날씨 예시에서는 다음과 같다.

$$
P(\text{Rainy}\mid\text{Sunny})=0.2
$$

$$
P(\text{Sunny}\mid\text{Rainy})=0.4
$$

State가 두 개가 아니라 100개라면 모든 전이 확률을 체계적으로 관리할 필요가 있다. 이때 사용하는 것이 `Transition Probability Matrix`이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Transition Probability Matrix (전이 확률 행렬)

---

가능한 모든 State 사이의 전이 확률을 하나의 행렬로 정리할 수 있다.

$$
\mathbf P=
\begin{bmatrix}
0.8 & 0.2\\
0.4 & 0.6
\end{bmatrix}
$$

![](images/img-003.png){: w="676" }

행(Row)은 현재 State, 열(Column)은 다음 State를 나타낸다. 따라서 Sunny에서 Rainy로 전이할 확률은 0.2이다. 각 행의 전이 확률을 모두 더하면 1이 된다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 행렬 곱셈으로 여러 단계 이후를 계산하기

---

이제 이 행렬을 활용하면 모든 State에 대한 계산을 동시에 수행할 수 있다. 여기서는 전이 확률이 시간에 따라 변하지 않는 시간 동질적 Markov Chain을 다룬다.

$$
\mathbf P^2=\mathbf P\mathbf P
=\begin{bmatrix}0.8&0.2\\0.4&0.6\end{bmatrix}
\begin{bmatrix}0.8&0.2\\0.4&0.6\end{bmatrix}
=\begin{bmatrix}0.72&0.28\\0.56&0.44\end{bmatrix}
$$

<div class="notion-gap" style="--gap: 1"></div>

즉, Transition Matrix를 두 번 곱하면 두 Timestep 이후의 전이 확률을 계산할 수 있다.

이를 일반화하면 다음과 같다.

$$
\boxed{
P^{(n)}_{ss'}=(\mathbf P^n)_{ss'}
}
$$

이것은 `Chapman–Kolmogorov Equation`과 연결되는 성질이다.

#### 4.1 Stationary Distribution (정상 분포)

현재 상태의 확률분포를 행벡터 $d\_t$로 나타내면 다음 시점의 분포는 $d\_{t+1}=d\_t\mathbf P$이다. 이때 $\bar d\mathbf P=\bar d$를 만족하여 전이 후에도 그대로 유지되는 분포 $\bar d$를 Stationary Distribution(정상 분포)이라고 한다. 날씨 예시에서는 $\bar d=(2/3,1/3)$이다.

전이행렬이 시간에 따라 변하지 않는 것과, 상태의 확률분포가 전이 후에도 변하지 않는 것은 서로 다른 개념이다. 또한 모든 Markov Chain의 분포가 하나의 정상 분포로 수렴하는 것은 아니다.

지금은 현재의 확률분포와 Transition Matrix를 이용해 미래의 확률분포를 계산할 수 있다는 점을 이해하면 충분하다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 로봇의 행동 과정을 Markov Chain으로 표현하기

---

이미 **특정 행동 방식이 정해져 있는 로봇**이 사과를 잡는 작업을 반복한다고 가정한다. 전이 규칙이 시간에 따라 변하지 않는 환경에서 State가 Markov 성질을 만족하고, 현재 State에만 의존하는 시간불변 정책을 고정하면 상태의 변화 과정을 Markov Chain으로 표현할 수 있다.

여기서는 학습을 위해 State를 편의상 다음 네 가지로 단순화하고, 이 네 상태가 Markov 성질을 만족한다고 가정한다. 실제 로봇에서 이렇게 거칠게 상태를 나누었을 때도 Markov 성질이 성립하는지는 별도로 확인해야 한다.

![](images/img-004.png){: w="666" }

<div class="notion-gap" style="--gap: 1"></div>

이를 행렬로 표현하면 다음과 같다.

$$
\mathbf P=
\begin{bmatrix}
0.2&0.8&0&0\\
0.2&0&0.6&0.2\\
0&0&1&0\\
0&0&0&1
\end{bmatrix}
$$

<div class="notion-gap" style="--gap: 1"></div>

즉, State 1에서 State 4로 갈 확률은 0이고, State 2에서 State 3으로 갈 확률은 0.6이다.

<div class="notion-gap" style="--gap: 1"></div>

여기서 재미있는 사실은, State 3과 State 4에서 시작하면 자기 자신으로만 전이한다. 자기 자신으로 전이할 확률이 1인 이러한 상태를 Absorbing State(흡수 상태)라고 한다. 이 예시에서는 각각 성공과 실패를 나타내는 Terminal State이며, 실제 에피소드는 이 상태에 진입하면 종료된다. 행렬에서는 종료 이후에도 해당 상태에 머무르는 것으로 표현한 것이다.

> **여기서, Markov Chain에는 한 가지가 빠져 있다. 바로, State에 도달하는 것이 좋은 것인지, 나쁜 것인지 판단할 수 없다는 것이다. 그래서 Reward를 추가하게 된다.  → MRP**
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. Markov Reward Process (MRP)

---

$$
\mathrm{MRP}=(\mathcal S,P,R,\gamma)
$$

> Markov Chain에 Reward와 Discount Factor를 추가한 시스템이다.

| 구성 요소 | 의미 |
|---|---|
| $\mathcal S$ | 가능한 모든 State의 집합 |
| $P$ | State Transition Probability |
| $R$ | Reward Function |
| $\gamma$ | Discount Factor |

다시 말해, 앞에서 다루었던 로봇 Markov Chain에 보상을 추가한다.

![](images/img-005.png){: w="665" }

<div class="notion-gap" style="--gap: 1"></div>

이제 State가 변화하는 과정에서 보상을 받을 수 있게 된다.

이전에는 Markov Chain에서 미래의 State만 예측했지만, 이제 MRP에서는 미래에 받게 될 Reward와 Return까지 분석할 수 있다.

위 예시를 보면, State 3에 처음 진입할 때만 +10, State 4에 처음 진입할 때만 -5를 받으며, 나머지 전이의 보상은 0이다. 종료 이후를 흡수 상태의 자기 전이로 표현하더라도 그 자기 전이의 보상은 계속 0이다. 따라서 $R(s\_3)=R(s\_4)=0$이다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. Reward Function의 수학적 정의

---

여기서 중요한 개념이 하나 등장한다. 현재 State 2에 있다고 가정하면, 다음에 발생할 수 있는 결과는 세 가지이다.

| 다음 State | 발생 확률 | Reward |
|---|---|---|
| 접근 상태로 돌아감 | 20% | 0 |
| 최종 성공 | 60% | +10 |
| 최종 실패 | 20% | -5 |

$$
R(s_2)=0.2\times 0+0.6\times 10+0.2\times(-5)=5
$$

<div class="notion-gap" style="--gap: 1"></div>

즉, 현재 State에서 다음에 실제로 받는 보상은 확률에 따라 달라질 수 있고, 각 보상을 발생 확률로 가중 평균하면 기대 보상을 얻는다.

<div class="notion-gap" style="--gap: 1"></div>

$$
R(s)=\mathbb E[R_{t+1}\mid S_t=s]
$$

이 수식이 MRP에서 사용하는 상태별 기대 Reward Function이다. 실제로 받은 보상 $r\_{t+1}$과 그 보상의 기댓값 $R(s)$를 구분해야 한다. 예를 들어 State 2에서 실제로 받는 보상은 0, +10, -5 중 하나이며, 기대 보상 5를 매번 받는 것은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

똑같은 원리로, 같은 Task를 수행하더라도 에피소드마다 서로 다른 `Return`을 경험할 수 있다. (아래 에피소드 예시는 $\gamma=0.65$를 사용하자.) 같은 시작 상태라도 경로와 종료 결과에 따라 Return이 달라질 수 있다.

![](images/img-006.png){: w="621" }

![](images/img-007.png){: w="620" }

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-008.png){: w="623" }

<div class="notion-gap" style="--gap: 1"></div>

따라서 이러한 에피소드를 많이 수집하면 같은 상태에서 출발했을 때의 Return 분포를 추정할 수 있다. 그리고 그 분포의 기댓값을 이용해 현재 상태가 얼마나 좋은 상태인지를 평가하는 것이 이후에 배울 `State Value Function`이다. 즉, `Value는 Return 분포의 기댓값`이며, 기댓값 자체의 확률분포를 뜻하는 것은 아니다.

$$
V(s)=\mathbb E[G_t\mid S_t=s]
$$

<div class="notion-gap" style="--gap: 2"></div>

### 8. MC와 MRP의 핵심 정리

---

| 개념 | 수학적 표현 | 의미 |
|---|---|---|
| Markov Chain | $(\mathcal S,P)$ | 확률적으로 변화하는 상태 시스템 |
| Transition Probability | $P(s'\mid s)$ | 다음 상태로 전이할 확률 |
| Transition Matrix | $\mathbf P$ | 모든 상태 간 전이 확률을 저장한 행렬 |
| Multi-step Transition | $\mathbf P^n$ | 여러 단계 이후의 전이 확률 |
| Absorbing State | $P(s\mid s)=1$ | 한 번 진입하면 벗어나지 않는 상태 |
| MRP | $(\mathcal S,P,R,\gamma)$ | 보상이 추가된 Markov Chain |
| Reward Function | $\mathbb E[R\_{t+1}\mid S\_t=s]$ | 현재 상태에서의 기대 즉각 보상 |

Markov Chain은 상태가 어떻게 변하는지를 나타내고, MRP는 그 과정에서 받는 보상까지 포함한다. 여기에 Agent의 행동 선택을 명시적으로 추가하면 다음 Chapter에서 다룰 MDP가 된다.

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 11. Markov Decision Process (MDP)

---

드디어 강화학습의 가장 기본적인 수학적 프레임워크인 MDP를 배우는 단계에 들어왔다. 지금까지 배운 것들이 모두 이 Chapter를 위한 것이었다. 앞으로 배울 Q-Learning, PPO, SAC 등의 알고리즘은 기본적으로 이러한 의사결정 문제를 해결하기 위한 방법들이다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. MDP는 왜 필요한가?

---

지난 `Chapter` 에서 배웠던 내용을 가져와 보자. `MRP` 까지는 **`미래의 상태와 보상`**을 분석하는 것이 목적이었다.

![](images/img-009.png){: w="654" }

하지만 강화학습에서는 단순히 미래를 예측하고 싶은 것이 아니다.

> **`행동을 선택함으로써`** 미래를 더 좋은 방향으로 변화시키고 싶은 것이다. (행동 선택을 **`결정`** 해야한다는 의무가 추가됨)
{: .callout .callout-green data-icon="💡" }

그래서 `Decision`이라는 개념이 추가되는 것이다. MC, MRP, MDP의 차이를 정리하면 다음과 같다.

|  | Markov Chain | MRP | MDP |
|---|---|---|---|
| State | O | O | O |
| Transition Probability | O | O | O |
| Reward | X | O | O |
| Discount Factor | X | O | O |
| 명시적인 Action | X | X | O |
| 행동 선택 및 최적화 | X | X | O |

<div class="notion-gap" style="--gap: 1"></div>

### 2. MDP의 직관적인 이해

---

로봇이 사과를 잡으려고 한다고 가정하자. 현재 로봇에게 두 가지 행동 선택지가 있다.

![](images/img-010.png){: w="631" }

<div class="notion-gap" style="--gap: 1"></div>

여기서 두 가지 과정이 존재한다.

| 과정 | 결정 주체 | 의미 |
|---|---|---|
| Action 선택 | Agent | 수직 접근 또는 측면 접근 |
| Next State 발생 | Environment | 잡기 성공 또는 실패 |

**`Agent`**는 액션을 선택할 수 있지만, 성공 여부까지는 선택할 수 없다.

다만 어떤 액션을 선택하느냐에 따라 **성공 확률**을 변화시킬 수는 있다.

여기에는 행동을 선택하는 정책 $\pi(a\mid s)$와, 그 행동을 했을 때 다음 상태가 정해지는 환경의 전이 확률 $P(s'\mid s,a)$가 있다. 두 과정은 독립적인 것이 아니라 행동을 조건으로 연결된다. 현재 상태 $s$에서 행동 $a$를 선택하고 다음 상태 $s'$로 전이할 결합 확률은 $\pi(a\mid s)P(s'\mid s,a)$이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. MDP의 수학적 정의

---

MDP의 구성 요소는 다음 다섯 가지이다.

$$
\mathrm{MDP}=(\mathcal S,\mathcal A,P,R,\gamma)
$$

![](images/img-011.png){: w="661" }

<div class="notion-gap" style="--gap: 1"></div>

> 여기서 흥미로운 점은 MDP의 구성 요소에 Policy $\pi$가 없다는 것이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

그 이유는 MDP가 Agent가 해결해야 하는 문제 자체를 정의하고, 폴리시는 그 문제를 해결하기 위한 행동 전략이기 때문이다. 그러니까 Policy 정의 자체가 현재 State에서 Action Space의 어떤 행동을 선택할지 정하는 방법이다.

> “강화학습의 목적은 이러한 Policy 중 기대 Return이 가장 높은 Policy를 찾는 것이다.”

<div class="notion-gap" style="--gap: 1"></div>

### 4. MDP의 각 구성 요소

---

#### 4.1 State Space $\mathcal S$

---

환경이 가질 수 있는 모든 State의 집합이다.

앞 Chapter의 예시와 별개로, 간단한 로봇 잡기 작업에서는 다음과 같이 정의할 수 있다.

$$
\mathcal S=\{s_1,s_2,s_3,s_4\}
$$

| State | 의미 |
|---|---|
| $s\_1$ | 사과에 접근 중 |
| $s\_2$ | 사과 앞에 도달 |
| $s\_3$ | 잡기 성공 |
| $s\_4$ | 최종 실패 |

실제 로봇에서는 관절의 위치, 속도 그리고 물체의 위치 등의 연속적인 변수로 구성될 것이다.

중요한 점은 State가 Markov Property를 만족해야 한다는 것이다. 위 네 상태는 학습을 위한 단순화이며, 실제 로봇에서 이 구분만으로 Markov 성질이 성립하는지는 별도로 확인해야 한다.

#### 4.2 Action Space $\mathcal A$

---

Agent가 선택할 수 있는 모든 행동의 집합이다.

<div class="notion-gap" style="--gap: 1"></div>

이산적인 행동의 예시는 다음과 같다.

$$
\mathcal A=\{a_1,a_2,a_3\}
$$

연속적인 로봇 제어에서는 다음과 같은 벡터를 사용할 수 있다.

$$
a_t=[\Delta x,\Delta y,\Delta z,
\Delta R_x,\Delta R_y,\Delta R_z,g]
$$

이는 Action Vector의 한 가지 예시이다.

#### 4.3 Transition Probability $P$

---

**MDP와 Markov Chain을 구분하는 핵심적인 부분**이다.

**Markov Chain**에서는 현재 State만으로 다음 State의 확률분포를 정의했다.

$$
P(s'\mid s)
$$

MDP에서는 State뿐만 아니라 Agent가 선택한 Action도 고려해야 한다. 예를 들어 같은 State라도 다음과 같이 서로 다른 전이 확률을 가질 수 있다.

$$
P(s'\mid s, a)
$$

<div class="notion-gap" style="--gap: 1"></div>

그러니까 같은 State이더라도 Action에 따라 성공 확률이 달라진다는 것이다. 수직으로 내려가 사과를 잡는 행동과 옆으로 접근해서 잡는 행동은 서로 다르다. 다만 두 행동이 모두 성공하여 정확히 같은 완전한 State에 도달한 경우를 생각할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

> 같은 완전한 State에 도달했다면, 같은 Action·Policy 아래에서 이후를 예측할 때 과거 경로를 별도로 알 필요가 없다. 그 State까지 받은 보상과 걸린 시간은 경로에 따라 다를 수 있다.
{: .callout .callout-green data-icon="💡" }

Markov 성질은 같은 완전한 State에 도달했다면, 앞으로를 예측할 때 어떤 경로로 왔는지는 상관없다는 뜻이다. 같은 현재 State에서 같은 Action을 선택하면 다음 State의 확률분포는 같으며, 이후 여러 단계의 분포를 비교할 때는 같은 정책을 적용한다는 조건도 필요하다.

예를 들어 위치만으로 상태가 충분히 표현되는 미로에서, 2번 움직여 같은 칸에 도착했든 10번 움직여 도착했든 같은 행동을 선택하면 다음 결과의 확률분포는 같다. 다만 그 칸까지 오면서 받은 벌점이나 사용한 시간은 서로 다를 수 있다.

따라서 과거 경로를 무시할 수 있는 범위는 **현재 상태 이후의 예측**이다. 이 범위에서는 열역학의 경로 독립성이 직관적인 비유가 될 수 있지만, `Markov 성질이 `**`그동안 받은 누적 보상이나 걸린 시간까지 경로와 무관하다`**`는 뜻은 아니다.`

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-012.png){: w="680" }

<div class="notion-gap" style="--gap: 1"></div>

유한 상태 Markov Chain에서는 $N\times N$ 크기의 Transition Matrix를 사용했다. MDP에서는 행동 차원을 추가하여 전이 확률을 텐서로 표현할 수 있다. 상태가 $N$개, 행동이 $M$개라면 축의 순서에 따라 $N\times N\times M$ 또는 $N\times M\times N$으로 저장할 수 있다. 각 상태·행동 쌍 $(s,a)$에 대해 다음 상태 $s'$ 방향으로 확률을 모두 더하면 1이다. 연속 상태·행동에서는 이 유한 텐서 대신 확률밀도나 전이 커널을 사용한다.

![](images/img-013.png){: w="668" }

<div class="notion-gap" style="--gap: 1"></div>

#### 4.4 Reward Function $R$

---

`Reward Function`은 다양한 방식으로 표현할 수 있다.

예를 들어,

$$
R(s,a,s')
$$

$R(s,a,s')$는 현재 상태 $s$에서 행동 $a$를 선택하여 다음 상태 $s'$로 전이했을 때의 조건부 기대 즉각 보상이다. 이를 수식으로 표현하면 다음과 같다.

$$
R(s,a,s')=\mathbb E[R_{t+1}\mid S_t=s,A_t=a,S_{t+1}=s']
$$

보상이 해당 전이에서 항상 같은 값이라면 그 값 자체가 된다.

<div class="notion-gap" style="--gap: 1"></div>

다음 State를 아직 특정하지 않은 경우에는 전이 확률 $P(s'\mid s,a)$로 다음 상태들을 평균 내어 $R(s,a)$를 정의한다.

$$
R(s,a)=\mathbb E[R_{t+1}\mid S_t=s,A_t=a]
$$

이산 상태에서는 기댓값을 합으로 표현할 수 있다. 연속 상태에서는 다음 상태의 확률분포에 대해 적분한다.

$$
R(s,a)=\sum_{s'}P(s'\mid s,a)R(s,a,s')
$$

#### 4.5 Discount Factor $\gamma$

미래의 보상을 얼마나 중요하게 고려할지 결정하는 계수이다.

$$
G_t=r_{t+1}+\gamma r_{t+2}
+\gamma^2r_{t+3}+\cdots
$$

이 개념은 다음 Chapter에서 별도로 깊게 다룰 예정이므로 지금은 기본적인 의미만 다루자.

<div class="notion-gap" style="--gap: 1"></div>

### 5. MDP와 Policy의 관계

---

이 부분이 이번 `Chapter`에서 가장 중요하다. MDP가 동일하더라도 `Agent`의 `Policy`에 따라 경험하게 되는 State의 확률분포가 달라질 수 있다.

다음 두 Policy를 비교한다.

|  | Policy 1 | Policy 2 |
|---|---|---|
| Action A 선택 확률 | 80% | 20% |
| Action B 선택 확률 | 20% | 80% |
| A의 성공 확률 | 70% | 70% |
| B의 성공 확률 | 90% | 90% |

정책에 따라 Action을 선택할 확률이 달라지고, 그 결과로 경험하는 다음 State와 Reward의 분포도 달라진다. 위 표에서 성공 확률은 Policy 1이 $0.8\times0.7+0.2\times0.9=0.74$, Policy 2가 $0.2\times0.7+0.8\times0.9=0.86$이다. 즉 각각 74%와 86%이다. 성공과 실패에 대한 보상 기준이 같다면 이 비교를 기대 보상에도 연결할 수 있다. 이는 이 상태에서 한 번 시도했을 때의 성공 확률이며, 정책이 환경의 조건부 전이 확률 자체를 바꾸는 것은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

> 이것이 정책을 최적화하는 이유이다. → 강화학습의 궁극적 목적.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. MDP에서 Policy를 고정하면 MRP가 된다

---

이 표현의 의미를 구체적으로 살펴본다.

- Action은 정책 $\pi(a\mid s)$에 따라 선택된다.
- Next State는 환경의 전이 확률 $P(s'\mid s,a)$에 따라 정해진다.
- 다음 보상은 조건부 보상 분포 $P(r\mid s,a,s')$에 따라 정해진다.

<div class="notion-gap" style="--gap: 1"></div>

여기서는 환경의 전이·보상 규칙이 시간에 따라 변하지 않고, 현재 상태에만 의존하는 시간불변 Markov 정책을 고정한다고 가정한다.

![](images/img-014.png){: w="692" }

정책을 고정한다는 것은 각 상태에서 행동을 선택하는 규칙이나 확률분포를 바꾸지 않는다는 뜻이다. 반드시 결정적 정책을 뜻하는 것은 아니다. 확률적 정책이어도 행동 선택 확률이 고정되면, Action을 그 확률에 따라 평균 내어 상태만의 전이 확률을 얻을 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

Chapter 8에서 배웠던 전확률의 법칙을 적용하면 다음과 같다.

$$
\boxed{
P^\pi(s'\mid s)=
\sum_a\pi(a\mid s)P(s'\mid s,a)
}
$$

이 수식은 상당히 중요하다. 각 항이 의미하는 바는 다음과 같다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-015.png){: w="665" }

<div class="notion-gap" style="--gap: 1"></div>

Reward Function도 같은 방식으로 행동 선택을 평균 내어 계산한다.

$$
\boxed{
R^\pi(s)=\sum_a\pi(a\mid s)R(s,a)
}
$$

여기서 $R(s,a)$에 다음 상태 $s'$가 보이지 않는 이유는 이미 다음 상태의 전이 확률로 평균을 냈기 때문이다. 따라서 다음과 같이도 표현할 수 있다.

$$
R^\pi(s)=\sum_a\pi(a\mid s)\sum_{s'}P(s'\mid s,a)R(s,a,s')
$$

다음 상태에 따른 보상 차이가 사라진 것이 아니라 기댓값에 반영된 것이다. 이렇게 얻은 $(\mathcal S,P^\pi,R^\pi,\gamma)$가 정책 $\pi$에 의해 정해지는 MRP이다. 어떤 정책을 고정했는지에 따라 가치도 달라지므로, 이를 다음과 같이 표기한다.

$$
V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
$$

<div class="notion-gap" style="--gap: 1"></div>

### 7. MDP에서는 왜 미래까지 고려해야 하는가?

---

지금까지의 예시는 한 번의 행동으로 성공이나 실패가 정해졌지만, 실제 에피소드에는 여러 State가 시간 순서대로 이어진다.

실제 MDP에서는 Action이 다음 State에 영향을 미치고, 그 State에서 다시 Action을 선택하게 된다.

![](images/img-016.png){: w="658" }

<div class="notion-gap" style="--gap: 1"></div>

위 미로는 $\gamma=1$이고 각 행동 이후의 경로가 결정론적으로 정해지는 예시이다. State A를 거치면 $+5-10=-5$, State B를 거치면 $-2+20=18$이다. 따라서 Start에서 당장의 Reward만 보면 State A로 가는 편이 유리하다. 그러나 할인하지 않은 누적 보상을 비교하면 State B를 거치는 경로의 Return이 18이므로 더 유리하다. 할인율을 적용하는 경우에는 각 보상의 발생 시점도 함께 고려해야 한다.

<div class="notion-gap" style="--gap: 1"></div>

즉, MDP에서 좋은 Action을 판단하려면 미래까지 포함하여 다음 두 가지를 고려해야 한다.

> - 지금 이 Action을 수행하면 얼마의 Reward를 얻는가?
> - 이 Action으로 도달하는 Next State는 미래에 얼마나 많은 보상을 가져다주는가?
{: .callout .callout-green data-icon="💡" }

이 두 번째 질문에 답하기 위해서 `Value Function`이 등장한다.

(이후에 배울 개념이다.)

<div class="notion-gap" style="--gap: 1"></div>

### 8. 강화학습의 전체 구조를 MDP로 표현하기

---

지금까지 배운 모든 개념을 하나의 그림으로 통합하면 다음과 같다.

![](images/img-017.svg){: w="560" }

<div class="notion-gap" style="--gap: 1"></div>

강화학습에서 해결하려는 문제는 다음과 같이 표현할 수 있다.

$$
J(\pi)=\mathbb E_\pi[G_0]
$$

$$
\boxed{\pi^*=\arg\max_\pi J(\pi)}
$$

여기서 $J(\pi)$는 Policy의 성능을 나타내는 목적함수(Objective Function)이다. 환경의 전이·보상 규칙과 초기 상태 분포를 고정하고 정책을 비교한다.

기댓값은 Policy의 행동 선택, Environment의 상태 전이와 보상, 그리고 초기 상태의 불확실성까지 고려한 값이다. Neural Network 기반 Policy는 다음과 같이 파라미터로 표현할 수 있다.

$$
\pi=\pi_\theta
$$

따라서 최적의 파라미터를 찾는 문제로도 표현할 수 있다.

$$
\theta^*=\arg\max_\theta J(\pi_\theta)
$$

이러한 최적화 문제를 어떻게 해결하는지가 앞으로 배울 강화학습 알고리즘들의 핵심이다.

<div class="notion-gap" style="--gap: 1"></div>

### 9. 그런데 실제 강화학습에서는 P를 알고 있는가?

---

여기서 짚고 넘어가야 할 부분이 있다. 지금까지의 사과 잡기 예시에서는 행동별 성공 확률을 미리 안다고 가정하고 선택을 비교했다. 다시 말해, MDP를 정의할 때는 환경의 Transition Probability $P$가 존재한다고 가정한다.

그렇다고 Agent가 그 확률분포를 반드시 알고 있다는 뜻은 아니다. + 실제 로봇에서는 다음 전이 확률을 처음부터 정확히 알기 어렵다.

$$
P(s'\mid s,a)
$$

<div class="notion-gap" style="--gap: 1"></div>

예를 들어서, 특정 각도로 사과를 잡으면 성공 확률이 정확히 얼마인지 처음부터 알기는 어렵다.

(이를 해결하는 방법이 3가지가 있는데 일단 자세한거는 이후 챕터에서 다룰 예정이다. 그냥 심플하게 확률 분포인데 이거를 현실에서는 알기 어려울텐데??? 분명히 나중에 해결해야할 부분이다 라고만 인지를 하자)

| 방식 | 환경의 전이 모델 | 모델의 활용 | 대표 예시 |
|---|---|---|---|
| Planning | 알려진 모델을 활용하여 행동 계획 | 주어진 모델로 미래 결과 계산 | 동적 계획법 |
| Model-based RL | 알려져 있거나 학습한 모델을 활용 | 모델을 이용한 계획·학습 | 학습한 전이 모델 활용 |
| Model-free RL | 명시적인 전이 모델 없이 경험을 통해 학습 | 경험으로 Policy·Value 학습 | PPO, SAC, Q-Learning |

![](images/img-018.png){: w="720" }

<div class="notion-gap" style="--gap: 1"></div>

환경의 정확한 전이 확률을 모르더라도 실제 경험을 수집해서 Policy나 Value Function을 개선할 수 있다.

> **환경에 확률 법칙이 존재하는 것과 Agent가 그 법칙을 알고 있는 것은 다르다.** 예를 들어 주사위는 각 면이 나올 확률을 가지지만, 처음 사용하는 사람은 그것이 공정한 주사위인지 알지 못할 수 있다. 확률을 몰라도 실제로 던져 결과를 관찰할 수는 있다. 로봇도 정확한 $P$를 모르더라도 행동을 실행하여 다음 상태와 보상을 경험할 수 있다.
{: .callout .callout-green data-icon="💡" }

이 구분은 이후 World Model을 공부할 때도 중요하다. Model-based와 Model-free의 차이는 수학이나 Neural Network를 사용하는지 여부가 아니라 명시적인 환경 모델을 계획이나 학습에 사용하는지 여부이다. Model-free RL은 명시적인 전이 모델을 학습하여 계획에 사용하는 대신, 이렇게 얻은 경험으로 Policy나 Value Function을 학습하는 방법이다.

### 10. 오늘의 핵심 정리

| 개념 | 수학적 표현 | 의미 |
|---|---|---|
| MDP | $(\mathcal S,\mathcal A,P,R,\gamma)$ | 의사결정 문제 자체 |
| Policy | $\pi(a\mid s)$ | 행동을 선택하는 전략 |
| Transition Probability | $P(s'\mid s,a)$ | 행동에 따른 다음 상태의 확률 |
| Reward Function | $R(s,a,s')$ | 상태 전이에 따른 기대 즉각 보상 |
| Policy-induced MRP | $(\mathcal S,P^\pi,R^\pi,\gamma)$ | Policy가 고정된 상태·보상 과정 |
| Objective Function | $J(\pi)$ | Policy의 기대 누적 보상 |
| Optimal Policy | $\pi^\*$ | 목적함수를 최대화하는 Policy |

![](images/img-019.png){: w="662" }

<div class="notion-gap" style="--gap: 1"></div>

### 11. 나만의 생각 노트

---

> MDP(Markov Decision Process)나 MRP(Markov Reward Process)는 ‘해결해야 할 현실의 문제(예: 로봇이 사과 담기)’를 수학적으로 모델링한 시스템·과정이라고 보는 것이 더 정확한 해석이라고 생각한다.
{: .callout .callout-green data-icon="💡" }

> **MRP (Markov Reward Process — 마르코프 보상 과정)**
>
> 행동(Action) 선택을 명시적으로 다루지 않는 ‘보상이 발생하는 시스템’이다. 정해진 전이 규칙이나 고정된 정책에 따라 상태가 바뀌고 보상이 쌓이는 과정 자체를 수학적으로 나타낸 틀이다.
>
> **MDP (Markov Decision Process — 마르코프 결정 과정)**
>
> MRP의 상태·보상 과정에 ‘에이전트가 행동 $a$를 선택하는 결정(Decision) 고리’를 추가한 시스템으로 이해할 수 있다. 행동에 따라 다음 상태와 보상의 분포가 달라지므로, ‘어떻게 행동해야 하는가’라는 제어·최적화 문제를 다루게 된다.
>
> 정리하면 MDP와 MRP는 ‘상태가 변하고 보상이 발생하는 확률적 과정’을 기술하는 수학적 모델이다. 그중 MDP에서 장기적인 기대 누적 보상을 최대화하는 행동 방식을 학습하는 것이 강화학습의 목적이다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

**참고 자료**

- [David Silver — Lecture 2: Markov Decision Processes](https://web.stanford.edu/class/cme241/lecture_slides/david_silver_slides/MDP.pdf)
- [OpenAI Spinning Up — 강화학습 핵심 개념](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)
- [OpenAI Spinning Up — 강화학습 알고리즘의 구분](https://spinningup.openai.com/en/latest/spinningup/rl_intro2.html)
