---
layout: post
title: "강화학습 수학 개념 (1) - 확률, 조건부 확률, 기댓값, Markov Property"
date: 2026-12-13 13:50:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, probability, conditional-probability, expectation, markov-property]
description: "강화학습 Part 2의 시작. 로봇이 사과를 잡는 예시로 확률, 확률변수, 조건부 확률, 기댓값과 표본평균을 정리하고, Policy와 Environment의 두 가지 불확실성을 구분한 뒤, 현재 State가 미래 예측에 충분하다는 Markov Property를 수식과 함께 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-math-1-probability-expectation-markov-property/
media_subpath: /blog/robotics/reinforcement-learning/rl-math-1-probability-expectation-markov-property/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| **8** | **확률, 조건부 확률, 기댓값** |
| **9** | **Markov Property** |
| 10 | Markov Chain & Markov Reward Process |
| 11 | MDP (Markov Decision Process) |
| 12 | Discount Factor |
| 13 | State Value Function $V(s)$ |
| 14 | Action Value Function $Q(s,a)$ |
| 15 | Bellman Equation |
| 16 | Optimal Policy & Bellman Optimality Equation |

## Part 2. 강화학습의 수학적 기초

지난 Part 1에서는 총 7개의 Chapter를 통해 강화학습의 기본 개념을 다루었다.

---

> - Chapter 1: 강화학습의 동기
> - Chapter 2: 강화학습, 지도학습, 비지도학습의 차이
> - Chapter 3: 다섯 가지 기본 개념(Agent, Environment, Observation, Action, State)
> - Chapter 4: Reward와 Return
> - Chapter 5: Policy
> - Chapter 6: 데이터 구조(Transition, Episode, Trajectory)
> - Chapter 7: Exploration과 Exploitation(ε-Greedy, Softmax 등 행동 선택 방법)
{: .callout .callout-orange data-icon="💡" }

---

이번 Part 2에서는 이러한 개념의 바탕이 되는 수학적 정의를 정확히 살펴본다.

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 8. 확률, 조건부 확률, 기댓값

---

이번 Chapter의 목표는 다음 세 가지 개념을 이해하는 것이다.

| 개념 | 영어 | 핵심 질문 |
|---|---|---|
| 확률 | Probability | 어떤 일이 발생할 가능성은 얼마인가? |
| 조건부 확률 | Conditional Probability | 특정 조건에서 어떤 일이 발생할 가능성은 얼마인가? |
| 기댓값 | Expected Value | 반복적으로 행동한다면 평균적으로 어떤 결과를 얻는가? |

<div class="notion-gap" style="--gap: 1"></div>

### 1. 확률이란 무엇인가?

---

로봇이 같은 조건에서 사과를 잡는 동일한 행동을 100번 수행하여 80번 성공했다고 가정한다. 관측한 성공 비율은 $\hat p=80/100=0.8$, 실패 비율은 0.2이다.

![](images/img-001.png){: w="659" }

<div class="notion-gap" style="--gap: 1"></div>

### 2. 확률변수와 확률분포

---

확률변수는 불확실한 결과를 숫자로 표현하는 규칙이다. 그리고 그 확률변수가 각 값을 가질 확률을 나타낸 것이 확률분포이다. 예를 들어 성공과 실패를 숫자로 표현하는 확률변수 $X$를 다음과 같이 정의할 수 있다.

가장 단순하게 성공을 1, 실패를 0으로 나타내는 것이다.

- $X=1$: 성공
- $X=0$: 실패

<div class="notion-gap" style="--gap: 1"></div>

앞의 관측값을 바탕으로 설명을 위한 모형에서 $P(X=1)=0.8$, $P(X=0)=0.2$라고 가정한다. 실제 확률을 추정하는 일과, 이렇게 정한 확률 모형의 성질을 계산하는 일은 구분해야 한다. 여기서 강화학습의 많은 요소를 확률변수로 표현할 수 있다.

| 확률변수 | 불확실성의 원인 |
|---|---|
| Action | Stochastic Policy가 행동을 선택함 |
| Next State | 동일한 행동에도 환경의 결과가 달라질 수 있음 |
| Reward | 행동 결과에 따라 보상이 달라짐 |
| **Return** | **미래의 행동과 환경 변화에 따라 누적 보상이 달라짐** |

<div class="notion-gap" style="--gap: 1"></div>

### 3. 조건부 확률

---

앞에서 관측한 성공 비율은 80%였다. 여기서 사과의 무게에 따라 성공 비율이 달라지는지 확인하기 위해 100번의 실험을 다음과 같이 나눈다.

| 조건 | 실험 횟수 | 성공 | 실패 |
|---|---|---|---|
| 가벼운 사과 | 50 | 45 | 5 |
| 무거운 사과 | 50 | 35 | 15 |
| 전체 | 100 | 80 | 20 |

$$
\hat P(\mathrm{Success}\mid\mathrm{Light})=45/50=0.9
$$

$$
\hat P(\mathrm{Success}\mid\mathrm{Heavy})=35/50=0.7
$$

![](images/img-002.png){: w="652" }

이처럼 특정 조건이 주어졌을 때의 확률을 조건부 확률이라고 한다. 위의 0.9와 0.7은 각 조건의 데이터로 추정한 조건부 확률이다.

사건 B가 일어났다는 조건에서 사건 A의 확률은 다음과 같다.

$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)},\qquad P(B)>0
$$

그러니까 B가 발생한 경우로 범위를 좁히고, 그 안에서 A가 발생할 비율을 보는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 강화학습에서는 조건부 확률을 어디에 사용하는가?

---

크게 두 곳에서 사용한다. (행동 선택, 환경에서 state 선택)

<div class="notion-gap" style="--gap: 1"></div>

#### 4.1 Policy — 행동을 선택할 확률

Chapter 5에서 배웠던 Stochastic Policy를 다시 살펴본다.

$$
\pi_\theta(a_t\mid s_t)
$$

![](images/img-003.png){: w="661" }

관측 $o\_t$, 기억 정보 $m\_t$, 목표 $g$를 입력으로 사용하는 정책의 예시라면 다음과 같이 표기할 수 있다. 여기서 $\theta$는 정책의 파라미터이고, $m\_t$는 이 예시에서 기억 정보를 나타내도록 정한 기호이다.

$$
\pi_\theta(a_t\mid o_t,m_t,g)
$$

모든 Policy가 반드시 이런 입력 구성을 사용한다는 뜻은 아니며, 이 입력만으로 완전한 Markov State가 보장되는 것도 아니다.

<div class="notion-gap" style="--gap: 1"></div>

#### 4.2 Environment — 다음 상태가 발생할 확률

여기서 생각하지도 못했던 부분이 등장한다. 그러니까 Agent가 행동을 선택했다고 해서 결과까지 반드시 정해지는 것은 아니다.

로봇이 그리퍼를 닫는 행동을 선택하더라도 실제로 사과를 잡을 수도 있고, 헛손질할 수도 있다.

이것을 다음과 같이 표현하고, `Transition Probability(상태 전이 확률)`이라고 부른다.

$$
P(s_{t+1}\mid s_t,a_t)
$$

![](images/img-004.png){: w="668" }

<div class="notion-gap" style="--gap: 2"></div>

따라서, 강화학습의 두 가지 불확실성을 명확히 구분해야 한다. (너무나도 중요하다)

| 구분 | Policy | Environment |
|---|---|---|
| 수식 | $\pi(a\_t\mid s\_t)$ | $P(s\_{t+1}\mid s\_t,a\_t)$ |
| 의미 | 어떤 행동을 선택할 것인가 | 행동의 결과가 어떻게 될 것인가 |
| 결정 주체 | Agent | Environment |
| 예시 | 그리퍼를 닫을 확률 | 그리퍼를 닫았을 때 잡기에 성공할 확률 |

> **Agent가 행동을 선택하는 과정과 환경에서 그 행동의 결과가 발생하는 과정은 서로 다른 확률적 과정이다.**
{: .callout .callout-orange data-icon="💡" }

Policy가 Deterministic하더라도 Environment는 Stochastic할 수 있다. 다만 두 과정이 독립이라는 뜻은 아니다. 환경의 다음 State 분포는 선택한 Action을 조건으로 하므로, 결합 확률은 $\pi(a\mid s)P(s'\mid s,a)$로 연결된다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 기댓값

---

기댓값은 가능한 결과들을 각각의 발생 확률로 가중 평균한 값이다. 이산 확률변수 $X$의 기댓값은 다음과 같다.

$$
\mathbb E[X]=\sum_x xP(X=x)
$$

앞에서 성공을 1, 실패를 0으로 정의한 모형에서는 $\mathbb E[X]=1(0.8)+0(0.2)=0.8$이다. 그러니까 성공 여부를 나타내는 확률변수의 기댓값은 성공 확률과 같은 것이다.

이번에는 성공하면 +10, 실패하면 -5의 보상을 받는 확률변수 $R$을 정의한다. 성공 확률이 0.8인 모형에서 기대 보상은 다음과 같다.

$$
\mathbb E[R]=0.8(10)+0.2(-5)=7
$$

기댓값이 7이라고 실제로 매번 7점을 받는다는 뜻은 아니다. 각 실행에서는 +10 또는 -5를 받고, 그 확률을 고려한 평균적인 보상이 7인 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 6. 표본평균과 기댓값의 차이

---

하지만 실제 강화학습에서는 환경의 정확한 확률분포를 모르는 경우가 많다. 그래서 여러 번 행동해 보고 경험으로부터 평균을 추정하는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

$$
\hat\mu_N=\frac{1}{N}\sum_{i=1}^{N}x_i
$$

여기서 $x\_i$는 i번째 관측값이고 $\hat\mu\_N$은 N개 표본으로 계산한 평균이다. 같은 조건에서 같은 분포의 독립 표본을 수집하고 $\mathbb E[|X|]<\infty$이면, 표본평균은 표본 수가 커질수록 참 기댓값에 가까워진다. 다만 유한한 표본의 평균이 참 기댓값과 정확히 같다는 보장은 없다.

![](images/img-005.png){: w="625" }

이 그림은 참 성공 확률을 0.8로 가정한 모형의 예시이다. 기대 보상은 7이지만 실제 표본평균은 6.91로 다를 수 있다.

### 7. 조건부 기댓값

조건 $Y=y$가 주어졌을 때 확률변수 $X$의 기댓값이라는 의미이다.

이산 확률변수에서는 $P(Y=y)>0$인 조건에 대해 다음과 같이 정의한다.

$$
\mathbb E[X\mid Y=y]=\sum_x xP(X=x\mid Y=y)
$$

이를 로봇의 행동에 적용하면 다음과 같다.

$$
\mathbb E[R_{t+1}\mid S_t=s,A_t=a]
$$

현재 State와 Action이 주어졌을 때 받을 즉각적인 Reward의 기댓값이 되는 것이다.

| 개념 | 기호 | 의미 |
|---|---|---|
| Reward | $R\_{t+1}$ | 한 번의 행동으로 받는 보상 |
| Return | $G\_t$ | 하나의 경험에서 얻는 미래 누적 보상 |
| Expected Return | $\mathbb E\_\pi[G\_t]$ | 가능한 미래 경험들을 고려한 Return의 기댓값 |

> 강화학습의 일반적인 목적은 하나의 Episode에서 높은 Return을 얻는 것에 그치지 않고, Policy의 Expected Return을 최대화하는 것이다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

다음 챕터로 넘어가자.

<div class="notion-gap" style="--gap: 2"></div>

## Chapter 9. Markov Property

---

이번 Chapter의 핵심 질문은 바로:

> **미래를 예측하기 위해 과거의 모든 정보를 알아야 하는가? 아니면 현재의 State에 필요한 정보가 충분히 담겨 있는가?**
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 1. 직관적인 이해 — 움직이는 공

---

테이블 위에서 공이 움직이고 있다고 가정한다. 1초 뒤 공의 위치를 예측하려는 상황이다.

![](images/img-006.png){: w="662" }

현재 위치만 알고 있다면 다음 위치를 정확하게 예측하기 어렵다. 과거 위치를 확인하면 이동 방향과 속도를 추정하는 데 도움이 된다.

> 그런데 현재 위치뿐만 아니라 **`현재 속도`까지 알고 있다면 어떠한가?**
{: .callout .callout-orange data-icon="💡" }

외력이 없고 등속 운동을 한다고 가정하면 다음 위치를 바로 계산할 수 있다.

$$
x_{t+1}=x_t+v_t\Delta t
$$

<div class="notion-gap" style="--gap: 1"></div>

이 가정에서는 현재 위치와 속도를 알면 과거의 위치 기록을 다시 확인할 필요가 없다.

| 현재 State의 정의 | 과거 정보가 추가로 필요한가? |
|---|---|
| 위치 $x\_t$만 포함 | 필요할 수 있음 |
| 위치 $x\_t$와 속도 $v\_t$ 포함 | 등속 운동 가정에서는 불필요 |

> 즉, State를 어떻게 정의하느냐에 따라 과거 정보의 필요성이 달라지는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Markov Property의 정의

---

> Markov Property는 **현재 State가 미래를 예측하는 데 필요한 과거 정보를 충분히 포함하고 있다는 성질**이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

현재 State가 충분한 정보를 담고 있다면 미래의 확률분포를 예측하기 위해 과거의 모든 기록을 다시 확인할 필요가 없다. 강화학습에서는 현재 선택하는 Action도 조건으로 주어진다.

![](images/img-007.png){: w="664" }

<div class="notion-gap" style="--gap: 1"></div>

Markov Property를 가지고 우리가 Transition Probability(상태 전이 확률)을 현재 State와 Action에 조건부로 표현한다.

$$
\boxed{\begin{aligned}&P(S_{t+1}\mid S_0,A_0,\ldots,S_t,A_t)\\&=P(S_{t+1}\mid S_t,A_t)\end{aligned}}
$$

<div class="notion-gap" style="--gap: 1"></div>

| 기호 | 의미 |
|---|---|
| $S\_0$ | 최초의 State |
| $S\_t$ | 현재 State |
| $A\_t$ | 현재 Action |
| $S\_{t+1}$ | 다음 State |
| $P$ | 환경의 상태 변화 확률 |

> 주의할 점은, Markov Property는 **과거가 미래에 영향을 미치지 않는다**는 뜻이 아니다. **과거에서 미래 예측에 필요한 정보가 이미 현재 State에 반영되어 있다는 뜻이다.**
>
> 또한 다음 결과를 하나로 정확히 맞힌다는 뜻이 아니라, 가능한 결과의 확률분포를 현재 State와 Action으로 표현할 수 있다는 뜻이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

여기서, 강화학습에서는 다음 `State`뿐만 아니라 다음 `Reward`의 분포까지 함께 표현한다.

$$
\boxed{
\begin{aligned}
&P(S_{t+1},R_{t+1}\mid H_t,A_t)\\
&=P(S_{t+1},R_{t+1}\mid S_t,A_t)
\end{aligned}
}
$$

(여기서 $H\_t$는 현재 Action을 선택하기 전까지의 State, Action, Reward 이력이다.)

$$
H_t=(S_0,A_0,R_1,\ldots,S_{t-1},A_{t-1},R_t,S_t)
$$

<div class="notion-gap" style="--gap: 1"></div>

즉, **현재 State와 Action으로 다음 State와 즉시 Reward의 확률분포를 표현할 수 있다**는 것이다. 같은 State에서 미래 전체의 가치까지 비교하려면 환경과 보상 기준뿐만 아니라 이후에 State를 기준으로 따르는 Policy와 할인율도 같아야 한다. 같은 State에 도달했더라도 그때까지 받은 보상과 이동 경로, 소요 시간은 서로 다를 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. State, Observation과 Memory

---

너무 중요하기 때문에 반복해서 다시한번 정리하고 넘어가자.

`State`는 미래 예측에 필요한 정보를 담은 상태 표현이고, `Observation`은 Agent가 실제로 전달받는 정보이다. 한 장의 카메라 영상처럼 Observation에 속도나 가려진 물체의 정보가 빠져 있다면 그 관측만으로는 Markov Property가 성립하지 않을 수 있다. (공 예시에서 속도 없이는 성립 안 했음)

이 경우 과거 관측이나 행동을 `Memory`에 저장하여 부족한 정보를 보완할 수 있다. 다만 몇 장의 영상을 추가하거나 Memory를 사용했다고 해서 반드시 완전한 Markov State가 되는 것은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 오늘의 핵심 정리

---

| 개념 | 핵심 의미 |
|---|---|
| Markov Property | 현재 State와 주어진 Action이 다음 State·Reward의 분포를 예측하기에 충분한 성질 |
| Markov State | 미래 예측에 필요한 정보를 충분히 담은 상태 표현 |
| Conditional Independence | 현재 State와 Action이 주어지면 과거 이력이 다음 State·Reward 예측에 추가 정보를 제공하지 않음 |
| State Transition | 현재 State와 Action으로부터 다음 State가 발생하는 과정 |
| Partial Observability | Agent가 실제 State에 필요한 정보를 모두 관측하지 못하는 상황 |
| Memory | 과거 정보를 보존하고 현재 관측의 부족한 정보를 보완하는 수단 |

이번 Chapter에서 딱 하나만 기억한다면 다음 수식이다.

$$
\boxed{P(S_{t+1},R_{t+1}\mid H_t,A_t)=P(S_{t+1},R_{t+1}\mid S_t,A_t)}
$$

현재 State와 Action이 주어지면 과거 이력 전체를 추가하더라도 다음 State와 Reward의 예측 분포는 달라지지 않는다는 뜻이다.

참고: [Sutton & Barto, §3.5 The Markov Property](https://web.stanford.edu/class/psych209/Readings/SuttonBartoRL.pdf#page=75)
