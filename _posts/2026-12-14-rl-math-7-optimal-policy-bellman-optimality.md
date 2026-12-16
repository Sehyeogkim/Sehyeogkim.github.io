---
layout: post
title: "강화학습 수학 개념 (7) - Optimal Policy & Bellman Optimality Equation"
date: 2026-12-14 17:30:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, optimal-policy, bellman-optimality-equation, value-iteration, policy-iteration]
description: "Part 2의 마지막 Chapter. 최적 가치 함수 V*와 Q*, 최적 Policy의 수학적 정의, Bellman Optimality Equation을 정리하고, 두 State 예시로 Value Iteration이 가치를 뒤로 전달하는 과정과 Policy Iteration과의 차이를 살펴본다. 마지막에 Reward부터 Optimal Policy까지 Part 2의 수식을 한 번에 연결한다."
permalink: /blog/robotics/reinforcement-learning/rl-math-7-optimal-policy-bellman-optimality/
media_subpath: /blog/robotics/reinforcement-learning/rl-math-7-optimal-policy-bellman-optimality/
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

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 16. Optimal Policy & Bellman Optimality Equation

---

드디어 강화학습의 수학적 기초를 마무리하는 마지막 Chapter이다. 지금까지 우리는 주어진 Policy가 얼마나 좋은지를 평가하는 방법을 배웠다.

> 우리가 지금 공부하고 있는 강화학습의 최종 목적은 결국 **최적의 Policy를 찾는 것**이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

이번 Chapter에서는 두 가지 질문을 다룬다.

> - 수학적으로 최적의 Policy란 무엇인가?
> - Bellman Equation을 이용해서 최적의 Policy를 어떻게 찾아낼 수 있는가?
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

바로 답을 찾으러 들어가보자.

### 1. Policy Evaluation과 Policy Improvement

---

지난 Chapter에서 다음과 같은 수식을 배웠다.

$$
V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a)
$$

여기서 두 가지 과정이 구분된다.

| 개념 | 의미 |
|---|---|
| Policy Evaluation | 현재 Policy의 V와 Q를 계산하는 것 |
| Policy Improvement | 계산한 가치를 이용해 더 좋은 Policy를 만드는 것 |

(이거를 구분하고 밑에를 읽어야한다. 왜냐하면, 현재 Policy에서 V, Q를 계산하는 것부터가 일이기 때문이다. 이 당연한 말이 왜 정리하고 들어가야하는지 마지막에 해석이 된다)

<div class="notion-gap" style="--gap: 1"></div>

### 2. Optimal Value Function이란 무엇인가?

---

지금까지는 항상 특정 `Policy`를 기준으로 `Value`를 계산했다.

$$
V^\pi(s)
$$

하지만 우리는 여기서 `가능한 모든 Policy 중 가장 좋은 Policy를 사용하는 경우`를 생각할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

e.g) 예를 들어 가능한 Policy가 네 가지뿐이라고 단순화하고, 동일한 State에서 그 가치를 비교한다.

![](images/img-001.png){: w="718" }

<div class="notion-gap" style="--gap: 1"></div>

Policy 중 가장 높은 State Value를 ***<u>Optimal State Value Function(최적 상태 가치 함수)</u>***이라고 한다.

$$
\boxed{V^*(s)=\max_\pi V^\pi(s)}
$$

<div class="notion-gap" style="--gap: 1"></div>

***<u>Q</u>***도 동일하게 정의할 수 있다.

$$
\boxed{Q^*(s,a)=\max_\pi Q^\pi(s,a)}
$$

| 함수 | 의미 |
|---|---|
| $V^\pi(s)$ | 현재 상태에서 특정 Policy를 따를 때의 기대 Return |
| $V^\*(s)$ | 현재 상태에서 최적의 Policy를 따를 때의 기대 Return |
| $Q^\pi(s,a)$ | 특정 행동 이후 기존 Policy를 따를 때의 기대 Return |
| $Q^\*(s,a)$ | 특정 행동 이후 최적의 Policy를 따를 때의 기대 Return |

(별표 $\ast$는 Optimal이라는 의미이다.)

<div class="notion-gap" style="--gap: 1"></div>

### 3. Optimal Policy의 수학적 정의

---

최적의 Policy를 $\pi^\*$라고 표현하자, 여기서 $\forall$는 모든 경우에 대해라는 뜻이다.

$$
\boxed{
V^{\pi^*}(s)=V^*(s)
\quad \forall s\in\mathcal S
}
$$

즉, 특정 `State`에서만 좋은 것이 아니라 모든 State에서 가능한 최고의 기대 Return을 달성하는 Policy이다.

최적의 Policy는 여러 개 존재할 수도 있지만, 최적 가치 함수 $V^\*$와 $Q^\*$의 값은 각각 유일하다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Bellman Optimality Equation

---

최적 State Value(V)는 각 행동의 최적 Q 중 가장 큰 값이다.

$$
V^*(s)=\max_a Q^*(s,a)
$$

행동 $a$를 먼저 고른 뒤에는 다음 상태에서도 최적으로 행동하므로 다음과 같이 쓸 수 있다.

$$
\boxed{Q^*(s,a)=\mathbb E\left[R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')\mid S_t=s,A_t=a\right]}
$$

(다음 상태에서의 최적의 액션을 a’이라고 정의)

<div class="notion-gap" style="--gap: 1"></div>

이를 `State Value`로 쓰면 `Bellman Optimality Equation`이 된다.

$$
\boxed{V^*(s)=\max_a\sum_{s'}P(s'\mid s,a)\left[R(s,a,s')+\gamma V^*(s')\right]}
$$

같은 관계를 Q의 재귀식으로 쓰면 다음과 같다.

$$
\boxed{Q^*(s,a)=\sum_{s'}P(s'\mid s,a)\left[R(s,a,s')+\gamma\max_{a'}Q^*(s',a')\right]}
$$

여기서 $R(s,a,s')$는 해당 전이에서 받는 즉시 보상의 기댓값이다. $Q^\*(s,a)$에서는 첫 행동 $a$가 지정되어 있고, 그 이후부터 최적의 Policy를 따른다. 따라서 첫 행동 $a$ 자체가 최적일 필요는 없다.

> 그러니까 현재 정책의 행동 확률로 평균내던 부분을 가장 좋은 행동을 고르는 $\max\_a$로 바꾼 것이다. **고를 수 있는 것은 행동이며, 다음 상태는 환경의 전이 확률에 따라 평균내야 한다.** 가장 운 좋은 다음 상태를 마음대로 고르는 식은 아니다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

### 5. Value Iteration으로 최적 가치를 계산하기

---

여기서 한 가지 의문이 생긴다. 최적 Q를 계산하려면 미래의 최적 가치도 알아야 하므로, 최적해를 먼저 알아야 하는 순환적인 문제처럼 보이는 것이다.

$$
\boxed{Q^*(s,a)=\mathbb E\left[R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')\mid S_t=s,A_t=a\right]}
$$

> 미래의 최적 가치
>
> $$
> \max_{a'}Q^*(S_{t+1},a')
> $$
{: .callout .callout-yellow data-icon="💡" }

(도 알아야한다)

<div class="notion-gap" style="--gap: 2"></div>

하지만 처음부터 최적 가치를 알 필요는 없다. `유한한 초기값에서 시작해 같은 갱신을 반복하면 된다.`

여기서 우리가 위에서 정의한, Bellman Optimality Equation을 반복적으로 적용한다. (환경의 전이 확률과 기대 보상 모델을 알고 있거나 계산에 사용할 수 있다고 가정한다.)

$$
\boxed{
V_{k+1}(s)=
\max_a\sum_{s'}P(s'\mid s,a)
[R(s,a,s')+\gamma V_k(s')]
}
$$

이것이 **Value Iteration(가치 반복법)**의 기본 업데이트 수식이다.

> Chapter 15에서는 Policy를 고정한 채 Value를 반복 계산했지만, 이번에는 `매번 가장 높은 가치를 제공하는 Action을 기준으로 Value를 갱신`하는 것이다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

이해를 돕기 위해서, 아래 예시를 살펴보자.

State A에서 포기하면 +5를 받고 종료되고, 계속 진행하면 즉각 보상 0으로 State B에 도달한다. State B에서 포기하면 0을 받고 종료되며, 성공 행동을 선택하면 +10을 받고 종료된다. 종료 이후 보상은 없어 Terminal Value는 0이고, $\gamma=0.9$, $V\_0(A)=V\_0(B)=0$으로 초기화한다.

![](images/img-002.png){: w="432" }

각 반복에서는 이전 반복의 모든 값을 사용하여 동시에 갱신한다. 여기서 $k$는 환경의 Timestep이 아니라 계산 반복 횟수이다. 중간의 $V\_k$가 반드시 어떤 특정 정책의 실제 가치 함수일 필요는 없다.

이 Chapter의 조건에서는 정확한 갱신을 반복할수록 $V\_k$가 유일한 최적 가치 $V^\*$로 수렴한다. $\gamma<1$이므로 한 번 갱신할 때 최대 오차가 이전 최대 오차의 $\gamma$배 이하로 줄어들기 때문이다.

#### 5.1 Iteration 1

$$
V_1(A)=\max(5,0+0.9\times0)=5
$$

$$
V_1(B)=\max(0,10)=10
$$

첫 번째 계산에서는 State A에서 포기하는 행동이 더 높은 값으로 평가된다. 아직 State B의 미래 가치가 초기값 0으로 들어가기 때문이다.

![](images/img-003.png){: w="440" }

#### 5.2 Iteration 2

$$
V_2(A)=\max(5,0+0.9\times10)=9
$$

$$
V_2(B)=10
$$

두 번째 계산에서는 State B의 가치가 반영되면서 State A에서도 계속 진행하는 것이 더 유리하다는 사실을 확인한다.

![](images/img-004.png){: w="678" }

> 중요한 사실은 결국에 B 의 가치가 올라가면서, A에게 전달됐다는 사실이다. 즉, iteratively 우리가 계산을 하면, 점차 큰 value로부터 이전 state로 전달이 된다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 3"></div>

### 6. 최적의 Value를 알면 어떻게 최적의 Policy를 얻는가?

---

최적 Q를 구했다면 최적 Policy를 만드는 방법은 아주 간단하다. 그냥 최적의 a를 고르도록 하면 된다.

$$
\boxed{\pi^*(s)\in\arg\max_a Q^*(s,a)}
$$

또는 최적 State Value를 알고 있고 환경 모델을 사용할 수 있다면,

$$
\pi^*(s)\in
\arg\max_a
\sum_{s'}P(s'\mid s,a)
[R(s,a,s')+\gamma V^*(s')]
$$

여기서 $\max$와 $\arg\max$의 차이를 구분해야 한다. $\arg\max$는 최댓값을 달성하는 행동들의 집합이며, 결정론적 최적 정책은 그중 하나를 선택한다.

| 연산 | 반환하는 값 |
|---|---|
| $\max\_a Q^\*(s,a)$ | 가장 높은 Q-Value |
| $\arg\max\_a Q^\*(s,a)$ | 가장 높은 Q를 가진 Action의 집합 |

<div class="notion-gap" style="--gap: 1"></div>

빠르게 이해를 돕기 위해서 아래 예시를 봐보자.

| Action | Optimal Q |
|---|---|
| A | 5 |
| B | 15 |
| C | 8 |

이 경우 최대 Q값과 그 값을 주는 행동은 다음과 같다.

$$
\max_aQ^*(s,a)=15
$$

$$
\arg\max_a Q^*(s,a)=\{a_B\}
$$

최대 Q를 가진 행동이 여러 개이면 그중 하나를 고르면 된다. 그래서 $\pi^\*(s)\in\arg\max\_a Q^\*(s,a)$로 적었다. 최대값을 주는 행동들 사이에서만 확률적으로 선택하는 정책도 최적이다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. Policy Iteration과 Value Iteration의 차이

---

지금까지 배운 내용을 이용하면 최적의 Policy를 찾는 두 가지 방법을 생각할 수 있다.

| 구분 | Policy Iteration | Value Iteration |
|---|---|---|
| 기본 흐름 | 현재 정책을 평가한 뒤, 그 가치에 대해 가장 좋은 행동으로 정책을 개선한다. | Bellman 최적 방정식으로 Value를 반복 갱신한다. |
| 한 번의 반복 | Policy Evaluation과 Policy Improvement를 수행한다. | 현재 가치 추정값으로 한 단계 최적 갱신을 수행한다. |
| 정책 선택 | 평가한 정책의 Q를 기준으로 개선한다. | 구한 Value를 기준으로 가장 좋은 행동을 선택한다. |

이 Chapter의 계산은 전이 확률 $P$와 보상 모델 $R$을 알고 사용하는 방식이다. 실제 경험에서 이 값들을 추정하거나, 표본만으로 가치를 학습하는 문제는 이후 알고리즘에서 다룬다.

![](images/img-005.png){: w="718" }

<div class="notion-gap" style="--gap: 1"></div>

### 지금까지 배운 강화학습의 수학적 구조 총정리

이번 Chapter는 Part 2의 마지막이므로 지금까지 등장한 주요 수식을 한 번에 연결한다.

> ### A. Reward
>
> $$
> r_{t+1}
> $$
>
> 한 번의 행동으로 받는 보상이다.
>
> ### B. Return
>
> $$
> G_t=r_{t+1}+\gamma G_{t+1}
> $$
>
> 현재부터 미래까지의 할인 누적 보상이다. $r\_{t+1}$은 실제로 받은 보상이고, 아래 기댓값 식의 $R\_{t+1}$은 보상 확률변수이다.
>
> ### C. State Value
>
> $$
> V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
> $$
>
> 현재 상태에서 기존 Policy를 따를 때의 기대 Return이다. (정책이 바뀌면 V도 바뀜)
>
> ### D. Action Value
>
> $$
> Q^\pi(s,a)=\mathbb E_\pi[G_t\mid S_t=s,A_t=a]
> $$
>
> 현재 상태에서 특정 행동을 먼저 선택하고 이후 같은 Policy를 따를 때의 기대 Return이다.
>
> ### E. Advantage
>
> $$
> A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)
> $$
>
> 기존 정책의 평균적인 행동 대비 상대적 우수성이다.
>
> ### F. Bellman Expectation Equation
>
> $$
> V^\pi(s)=\mathbb E_\pi[R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s]
> $$
>
> $$
> Q^\pi(s,a)=\mathbb E_\pi\left[R_{t+1}+\gamma Q^\pi(S_{t+1},A_{t+1})\mid S_t=s,A_t=a\right]
> $$
>
> 여기서 첫 행동은 $a$로 고정하고, 다음 행동 $A\_{t+1}$부터는 현재 정책 $\pi(\cdot\mid S\_{t+1})$를 따른다. 즉, 즉시 보상과 다음 상태·행동의 가치를 정책 및 환경의 확률에 따라 평균낸 것이다.
>
> ### G. Bellman Optimality Equation
>
> $$
> V^*(s)=\max_a\mathbb E[R_{t+1}+\gamma V^*(S_{t+1})\mid S_t=s,A_t=a]
> $$
>
> $$
> Q^*(s,a)=\mathbb E\left[R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')\mid S_t=s,A_t=a\right]
> $$
>
> 최적의 가치를 재귀적으로 표현한 것이다.
>
> ### H. Optimal Policy
>
> $$
> \pi^*(s)\in\arg\max_a Q^*(s,a)
> $$
>
> 최적 가치에 기반한 행동 결정이다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

지금까지는 강화학습이라는 문제를 정의하고, 그 문제의 최적해가 어떤 수학적 성질을 만족하는지 배웠다. 앞으로는 실제 경험으로 가치를 추정하고, 그 추정값을 이용해 정책을 학습하는 방법을 다룬다.

참고: [Optimal Control and Reinforcement Learning — Markov Decision Process](https://hankyang.seas.harvard.edu/OptimalControlReinforcementLearning/mdp.html)
