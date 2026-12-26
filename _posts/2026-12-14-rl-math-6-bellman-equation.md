---
layout: post
title: "강화학습 수학 개념 (6) - Bellman Equation"
date: 2026-12-14 14:20:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, bellman-equation, value-function, q-function, td-error, bootstrapping, monte-carlo]
description: "Return의 재귀 관계 G_t = R_{t+1} + γG_{t+1}에서 출발해 State Value와 Action Value의 Bellman Expectation Equation을 유도한다. 순환하는 환경을 연립방정식과 반복 갱신으로 풀어보고, Monte Carlo와의 차이(Bootstrapping), TD Error가 PPO의 Advantage 추정으로 이어지는 과정까지 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-math-6-bellman-equation/
media_subpath: /blog/robotics/reinforcement-learning/rl-math-6-bellman-equation/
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

## Chapter 15. Bellman Equation (벨만 방정식)

---

드디어 강화학습의 가장 핵심적인 수학적 원리인 `Bellman Equation`에 도달했다. 사실 Bellman Equation을 이해하기 위한 모든 재료는 이미 배웠다. 이번 Chapter는 지금까지 배운 개념들을 하나의 방정식으로 연결하는 부분이라고 생각하면 된다.

<div class="notion-gap" style="--gap: 1"></div>

이번 Chapter의 핵심 질문은 다음과 같다.

> **미래의 모든 행동과 보상을 직접 계산하지 않고도, 현재 상태의 가치를 계산할 수 있을까?**
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 1. Bellman Equation은 왜 필요한가?

---

로봇이 사과를 집어서 바구니에 넣는 작업을 수행한다고 가정한다.

![](images/img-001.png){: w="571" }

우리는 지난 Chapter에서 State Value를 다음과 같이 정의했다.

$$
V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
$$

이 값을 정확히 계산하려면 가능한 미래의 Trajectory들과 각 Trajectory의 `Return`을 고려해야 한다.

<div class="notion-gap" style="--gap: 1"></div>

그런데 매 `Timestep`마다 두 갈래로 나뉘고 그 구분을 계속 유지한다고 해도 가능한 경로의 수는 기하급수적으로 증가한다.

| Timestep | 가능한 경로 수 |
|---|---|
| 1 | 2 |
| 5 | 32 |
| 10 | 1,024 |
| 20 | 1,048,576 |
| 100 | 약 $1.27\times10^{30}$ |

실제 로봇은 수백, 수천 개의 Timestep과 연속적인 Action Space를 가지기 때문에 모든 미래 경로를 직접 열거하는 것은 현실적으로 어렵다.

여기서 하나의 새로운 생각이 등장한다.

> **다음 State의 가치를 이미 알고 있다면, 그 이후의 미래를 다시 하나하나 계산할 필요가 없지 않을까?**
{: .callout .callout-yellow data-icon="💡" }

이것이 Bellman Equation의 출발점이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. 직관적인 이해

---

다음과 같은 로봇의 행동 과정이 있다고 가정한다.

![](images/img-002.png){: w="558" }

현재 State에서 다음 State로 이동할 때 Reward는 0이고, 같은 Policy에 대한 다음 State의 Value는 9이다. 여기서는 현재 전이가 결정론적이고, 할인율이 $\gamma=0.9$인 경우를 가정한다.

그러면 현재 State의 Value는 다음과 같다.

$$
V^\pi(s_0)=0+0.9\times9=8.1
$$

이렇게 바로 계산할 수 있다.

그러니까 그 이후에 어떤 행동을 하고 어떤 `Reward`를 받는지 다시 하나하나 계산할 필요가 없는 것이다. 같은 Policy를 따를 때의 미래 정보가 다음 State의 Value인 9에 이미 포함되어 있기 때문이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Bellman Equation의 수학적 유도

---

이번에는 방정식을 처음부터 직접 유도해보자.

#### 3.1 Return의 정의

---

Chapter 12에서 배웠던 Discounted Return이다.

$$
G_t=R_{t+1}+\gamma R_{t+2}
+\gamma^2R_{t+3}+\cdots
$$

첫 번째 Reward를 제외하고 $\gamma$를 밖으로 묶으면 다음과 같다.

$$
G_t=R_{t+1}+\gamma
\left(R_{t+2}+\gamma R_{t+3}+\cdots\right)
$$

괄호 안에 있는 부분에 주목할 필요가 있다.

바로 다음 Timestep의 `Return`인 $G\_{t+1}$이다.

$$
\boxed{G_t=R_{t+1}+\gamma G_{t+1}}
$$

(여기까지는 우리가 이미 Chapter 12에서 배웠던 내용이다.)

<div class="notion-gap" style="--gap: 1"></div>

#### 3.2 State Value Function에 대입

---

Chapter 13에서 배웠던 State Value의 정의는 다음과 같다.

$$
V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
$$

여기에 방금 구한 `Return`의 관계식을 대입하면,

$$
V^\pi(s)=
\mathbb E_\pi[
R_{t+1}+\gamma G_{t+1}
\mid S_t=s]
$$

<div class="notion-gap" style="--gap: 1"></div>

#### 3.3 다음 Return을 다음 State의 Value로 표현

---

다음 State에서 앞으로 Policy $\pi$를 따른다면, 미래 Return의 조건부 기댓값은 다음과 같다.

$$
V^\pi(S_{t+1})
=\mathbb E_\pi[G_{t+1}\mid S_{t+1}]
$$

환경이 시간에 따라 변하지 않고 State가 Markov 성질을 만족하며, 현재 상태에 기반한 시간불변 Policy를 고정한다고 가정하면, 다음 State에서의 미래를 평가할 때 이전의 State와 Action을 다시 고려할 필요가 없다.

<div class="notion-gap" style="--gap: 1"></div>

조건부 기댓값을 한 단계씩 계산하는 원리를 적용하면,

$$
\boxed{
V^\pi(s)=
\mathbb E_\pi[
R_{t+1}+\gamma V^\pi(S_{t+1})
\mid S_t=s]
}
$$

이것이 **`Bellman Expectation Equation for State Value Function`**이다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 기댓값을 실제 확률로 풀어 쓰기

---

위 방정식에 있는 기댓값을 구체적으로 풀면 다음과 같다.

MDP에서는 정책의 행동 선택과 환경의 상태 전이라는 두 가지 조건부 확률분포를 배웠다.

| 확률분포 | 의미 |
|---|---|
| $\pi(a\mid s)$ | Agent가 Action을 선택할 확률 |
| $P(s'\mid s,a)$ | Environment가 Next State로 변화할 확률 |

이 둘은 독립적인 분포가 아니다. 현재 상태 $s$에서 행동 $a$를 선택하고 다음 상태 $s'$로 전이할 확률은 $\pi(a\mid s)P(s'\mid s,a)$이다. 상태와 행동이 유한한 이산 공간일 때, 두 과정을 모두 고려하면 Bellman Equation은 다음과 같다.

$$
\boxed{
V^\pi(s)=
\sum_a\pi(a\mid s)
\sum_{s'}P(s'\mid s,a)
[R(s,a,s')+\gamma V^\pi(s')]
}
$$

처음 보면 복잡하지만, 이미 Chapter 14에서 배웠던 두 수식을 합친 것이다.

#### 첫 번째 수식:

$$
V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a)
$$

#### 두 번째 수식:

$$
Q^\pi(s,a)=
\sum_{s'}P(s'\mid s,a)
[R(s,a,s')+\gamma V^\pi(s')]
$$

계산 순서는 다음과 같다.

> 1. 각 Action에서 발생할 수 있는 Next State들을 확인한다.
> 2. 각 결과의 $R+\gamma V(s')$를 계산한다.
> 3. 환경의 전이 확률로 가중평균하여 Q를 구한다.
> 4. Policy의 행동 선택 확률로 가중평균하여 V를 구한다.
{: .callout .callout-yellow data-icon="💡" }

이것이 Bellman Equation의 전체 계산 구조이다. 여기서 $R(s,a,s')$는 해당 전이를 조건으로 한 기대 즉각 보상이고, $R\_{t+1}$은 실제로 발생할 수 있는 보상을 나타내는 확률변수이다. 보상이 확률적이어도 그 조건부 기댓값을 평균 내면 위 식이 성립한다.

<div class="notion-gap" style="--gap: 1"></div>

방정식이 성립한다는 것과 Agent가 전이·보상 모델을 이미 알고 있다는 것은 다르다. 모델을 알고 있으면 기댓값을 직접 계산할 수 있고, 모르는 경우에는 실제 경험과 가치 추정값을 이용하는 방법으로 연결된다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 잠깐, 다음 State의 Value는 어떻게 아는가?

---

`Bellman Equation`을 보면 한 가지 의문이 생긴다.

$$
V^\pi(s_t)=
\mathbb E_\pi[R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s_t]
$$

현재 State의 Value를 계산하려면 다음 State의 Value를 알아야 한다.

<div class="notion-gap" style="--gap: 1"></div>

그런데 다음 State의 Value를 계산하려면 그다음 State의 Value를 알아야 한다.

> **그러면 결국 미래의 끝까지 계산해야 하는 것 아닌가?**
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 3"></div>

여기서 우리는 2가지 환경, 순환하지 않는 환경과 순환하는 환경을 살펴보아야 한다. **각 State의 Value가 서로 어떻게 의존하는지**를 확인해야 하기 때문.

- **순환하지 않는 경우:** A → B → 종료처럼 진행된다면, 종료 상태의 Value가 0이라는 사실에서 출발하여 B, A 순서로 계산할 수 있다.
- **순환하는 경우:** A → B → A로 돌아올 수 있다면, A의 Value를 계산하려고 B를 찾았는데 다시 A의 Value가 필요해진다. 이때는 연결된 Value들을 연립방정식으로 함께 풀거나, 추정값을 반복해서 갱신하여 구할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

#### 5.1 순환하지 않는 환경

---

![](images/img-003.png){: w="679" }

<div class="notion-gap" style="--gap: 1"></div>

#### 5.2 순환하는 환경

---

로봇이 사과를 잡다가 헛손질하면 다시 접근 상태로 돌아가는 환경을 생각할 수 있다.

![](images/img-004.png){: w="677" }

<div class="notion-gap" style="--gap: 1"></div>

`Policy`가 고정되어 있고 $\gamma=0.9$인 `MRP`로 단순화한 예시로 살펴보자. 성공 상태에 진입할 때 +10을 받고 종료되며, 종료 이후 추가 보상이 없으므로 그 상태의 Value는 0이다. 여기서, 만약에 로봇이 헛손질을 반복하면 A와 B를 계속 왕복하는 프로세스이다. 여기서 이제 우리는 다음과 같이 `Bellman Equation`을 이용하면 가능한 모든 미래 경로를 직접 계산하지 않아도 된다:

State A의 방정식:

$$
V(A)=0+0.9V(B)
$$

State B의 방정식:

$$
V(B)=0.6[10+0.9(0)]+0.4[-2+0.9V(A)]
$$

정리하면, (그냥 simply 연립방정식임)

$$
\boxed{
\begin{aligned}
V(A)&=0.9V(B)\\
V(B)&=5.2+0.36V(A)
\end{aligned}
}
$$

첫 번째 식을 두 번째 식에 대입하면,

$$
V(B)=5.2+0.36(0.9V(B))
$$

$$
V(B)=5.2+0.324V(B)
$$

$$
0.676V(B)=5.2
$$

따라서,

$$
\boxed{V(B)\approx7.6923}
$$

$$
\boxed{V(A)\approx6.9231}
$$

무한히 많은 가능한 미래 경로를 계산해야 하는 문제를 단 두 개의 연립방정식으로 해결한 것이다.

> **이것이 Bellman Equation의 강력한 수학적 장점이다.**
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

### 6. Bellman Equation을 반복적으로 계산하기

---

그런데 State가 두 개가 아니라 수백만 개라면 연립방정식을 직접 푸는 것도 어려울 수 있다.

그래서 또 다른 방법을 사용할 수 있다. 바로, 일단 모든 State의 Value를 0으로 초기화한 다음, Bellman Equation을 반복해서 적용하는 것이다. 여기서, 유한한 상태·행동 공간, 제한된 보상, $0\le\gamma<1$이고 정확한 기댓값 갱신을 적용하는 조건에서는 반복 횟수가 늘어남에 따라 Value가 해당 정책의 실제 Value로 수렴한다.

여기서 사용한 업데이트 방식을 일반화하면,

$$
\boxed{
V_{k+1}(s)=
\mathbb E_\pi[
R_{t+1}+\gamma V_k(S_{t+1})
\mid S_t=s]
}
$$

여기서 $k$는 환경의 Timestep이 아니라 **Value를 계산하는 반복 횟수(Iteration)**이다. 앞의 순환 예시에서 이전 반복의 두 값을 동시에 사용하면 다음과 같다.

| 반복 $k$ | $V\_k(A)$ | $V\_k(B)$ |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 0 | 5.2 |
| 2 | 4.68 | 5.2 |
| 10 | 6.8984 | 7.6648 |
| 20 | 6.9230 | 7.6922 |

> (이러한 방식은 이후 Chapter 18에서 배울 **Iterative Policy Evaluation**의 기본 원리가 되어서, 그때 다시 자세히 살펴볼 예정이다, 그냥 심플하게 반복법으로 해를 구한다고 생각하자 Ax = b행렬 방정식에서 우리가 iterative method 하는것과 동일 직접해를 구하기 어려우니)
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

여기서 연립방정식을 푸는 행렬 연산과 연결된다는 점이 중요하다. 유한한 상태 공간에서는 다음과 같이 쓸 수 있다.

$$
\mathbf v^\pi=\mathbf r_\pi+\gamma\mathbf P_\pi\mathbf v^\pi
\qquad
(\mathbf I-\gamma\mathbf P_\pi)\mathbf v^\pi=\mathbf r_\pi
$$

그러니까 선형 연립방정식을 직접 풀거나 반복 갱신으로 해를 구할 수 있는 것이다.

| 갱신 방식 | 계산에 사용하는 값 | 연결되는 반복법 |
|---|---|---|
| 동기 갱신 | 이전 반복의 Value만 사용 | Jacobi(야코비)형 |
| 제자리 갱신 | 이번 반복에서 갱신한 값도 바로 사용 | Gauss–Seidel(가우스–자이델)형 |

(수치해석 시간에 열심히 배웠었다)

<div class="notion-gap" style="--gap: 2"></div>

### 7. Q-Function에 대한 Bellman Equation

---

지금까지는 State Value에 대한 Bellman Equation을 이야기했다. 그런데 `Q-Function`도 동일한 방식으로 표현할 수 있다.

$$
Q^\pi(s,a)=
\mathbb E[
R_{t+1}+\gamma V^\pi(S_{t+1})
\mid S_t=s,A_t=a]
$$

여기에 다음 State의 Value를 Q로 표현하면 다음과 같다.

$$
V^\pi(s')=
\sum_{a'}\pi(a'\mid s')Q^\pi(s',a')
$$

이를 대입하면,

$$
\boxed{
\begin{aligned}
Q^\pi(s,a)=\mathbb E_\pi[
&R_{t+1}+\gamma Q^\pi(S_{t+1},A_{t+1})\\
&\mid S_t=s,A_t=a]
\end{aligned}
}
$$

이것이 **`Bellman Expectation Equation for Action Value Function`**이다. 여기서 다음 행동은 $A\_{t+1}\sim\pi(\cdot\mid S\_{t+1})$로 선택된다. 기댓값에는 환경의 다음 상태·보상과 Policy의 다음 행동 선택이 함께 포함된다.

![](images/img-005.png){: w="674" }

<div class="notion-gap" style="--gap: 1"></div>

그림의 재귀 관계는 확률적인 환경에서 한 번의 결과가 항상 만족하는 등식이 아니라 조건부 기댓값의 관계이다. Q의 다음 행동도 같은 Policy에 따라 평균 내며, 최댓값을 선택하는 최적 방정식과는 다르다.

| 구분 | State Value | Action Value |
|---|---|---|
| 현재 가치 | $V^\pi(s\_t)$ | $Q^\pi(s\_t,a\_t)$ |
| 즉각적인 보상 | $R\_{t+1}$ | $R\_{t+1}$ |
| 다음 가치 | $V^\pi(s\_{t+1})$ | $Q^\pi(s\_{t+1},a\_{t+1})$ |
| 미래 행동 | Policy를 따름 | Policy를 따름 |

<div class="notion-gap" style="--gap: 1"></div>

### 8. Monte Carlo와 Bellman Equation의 차이

---

이제 우리가 왜 `Bellman Equation`을 배우는지 강화학습의 실제 학습 과정과 연결할 수 있다.

지금까지 `Value`를 추정하는 가장 직관적인 방법은 `Episode`가 끝날 때까지 기다린 다음 실제 `Return`을 계산하는 것이었다. (몬테카를로 방식)

하지만 다음 State의 Value를 활용한다면 Episode가 끝날 때까지 기다리지 않고도 현재 Value를 개선할 수 있지 않을까? (Bellman eq 방식)

![](images/img-006.png){: w="674" }

여기서 실제 미래 보상을 경험한다는 것은 가능한 모든 미래 경로를 경험한다는 뜻이 아니다. 한 번의 샘플 경로를 끝까지 경험하여 그 경로의 Return을 계산한다는 뜻이다.

![](images/img-007.png){: w="679" }

<div class="notion-gap" style="--gap: 1"></div>

| 구분 | Monte Carlo | 다음 Value 활용 |
|---|---|---|
| 학습 목표 | 실제 Return | Reward + 추정된 미래 가치 |
| Episode 종료 | 일반적으로 기다림 | 기다리지 않아도 됨 |
| 미래 가치 | 실제 경험을 이용 | 현재 추정값을 이용 |
| 추정값에 대한 의존 | 없음 | 있음 |

이미 추정한 Value를 이용하여 다른 Value를 개선하는 것을 **`Bootstrapping`**이라고 한다.

> 이것이 Chapter 21에서 배울 Temporal Difference Learning(TD Learning)의 핵심 원리이다.
{: .callout .callout-yellow data-icon="💡" }

(새로운 용어에 당황하지말자, 이후에 계속해서 반복해서 정의를 설명해주니 반복해서 들으면 결국 체화된다)

<div class="notion-gap" style="--gap: 1"></div>

### 9. 이것이 PPO와는 어떤 관계가 있는가?

---

앞서 이해했던 `Advantage`를 다시 살펴본다.

$$
A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)
$$

`Bellman Equation`에 따르면 Q는 다음과 같이 표현할 수 있었다.

$$
Q^\pi(s,a)=
\mathbb E[R_{t+1}+\gamma V^\pi(S_{t+1})\mid s,a]
$$

따라서,

$$
A^\pi(s,a)=
\mathbb E[
R_{t+1}+\gamma V^\pi(S_{t+1})
-V^\pi(s)
\mid s,a]
$$

여기서 한 번의 실제 경험을 이용하여 다음 **`TD Error(시간차 오차)`**를 계산할 수 있다.

$$
\boxed{
\delta_t=
r_{t+1}+\gamma\hat V(s_{t+1})-\hat V(s_t)
}
$$

여기서, 가치 함수 $V^\pi$를 사용한 TD Error를 $\delta\_t^\pi=r\_{t+1}+\gamma V^\pi(s\_{t+1})-V^\pi(s\_t)$로 정의하고 이후 같은 정책을 따른다면 다음이 성립한다.

$$
\mathbb E_\pi[\delta_t^\pi\mid S_t=s,A_t=a]=A^\pi(s,a)
$$

<div class="notion-gap" style="--gap: 1"></div>

다만 실제 식에는 근사한 $\hat V$가 들어가므로, 한 번 계산한 TD Error가 참 `Advantage`와 같거나 그 조건부 기댓값이 항상 참 Advantage와 같다고 볼 수는 없다. PPO에서는 보통 TD Error 하나만 그대로 사용하는 대신, 여러 단계의 TD Error를 결합하는 GAE 등의 방법으로 Advantage를 추정한다.

<div class="notion-gap" style="--gap: 1"></div>

실제 종료(`Terminated`) 전이에서는 다음 상태의 미래 보상이 없으므로 `Bootstrap` 항을 0으로 처리한다. 실제 종료이면 $d\_t=1$, 그 외에는 $d\_t=0$으로 두면 다음과 같다.

$$
\delta_t=r_{t+1}+\gamma(1-d_t)\hat V(s_{t+1})-\hat V(s_t)
$$

<div class="notion-gap" style="--gap: 1"></div>

단순히 외부의 시간 제한으로 잘린 Truncated 전이는 실제 종료와 구분하여, 문제 설정에 따라 Bootstrap을 유지할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 10. 수식 총정리

---

이번 Chapter에서 가장 중요한 것은 `Bellman Equation`이 **<u>가치를 계산하기 위한 재귀적 관계</u>**라는 사실이다.

그 자체가 PPO나 Q-Learning처럼 Policy를 학습시키는 완성된 알고리즘은 아니다. 다양한 강화학습 알고리즘들이 활용하는 수학적 기반인 것이다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-008.png){: w="682" }

<div class="notion-gap" style="--gap: 1"></div>

### 참고 자료

- [OpenAI Spinning Up — Bellman Equations](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html#bellman-equations)
- [RL Theory — Bellman 갱신의 수축 성질](https://rltheory.github.io/lecture-notes/planning-in-mdps/lec2/)
- [OpenAI Spinning Up — PPO와 Advantage 추정](https://spinningup.openai.com/en/latest/algorithms/ppo.html)
