---
layout: post
title: "고전 강화학습 (2) - Policy Evaluation & Improvement, Policy Iteration & Value Iteration"
date: 2026-12-14 19:56:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, dynamic-programming, policy-evaluation, policy-improvement, policy-iteration, value-iteration]
description: "Chapter 18–19. 현재 Policy의 가치를 계산하는 Policy Evaluation과 Q를 기준으로 Greedy하게 바꾸는 Policy Improvement, 그리고 개선이 나빠지지 않음을 보장하는 Policy Improvement Theorem을 정리한다. 두 State 로봇 예시로 Policy Iteration과 Value Iteration을 직접 계산해 비교한다."
permalink: /blog/robotics/reinforcement-learning/rl-classic-2-policy-evaluation-iteration/
media_subpath: /blog/robotics/reinforcement-learning/rl-classic-2-policy-evaluation-iteration/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 17 | Dynamic Programming |
| 18 | Policy Evaluation & Policy Improvement |
| 19 | Policy Iteration & Value Iteration |
| 20 | Monte Carlo Method |
| 21 | Temporal Difference Learning |
| 22 | Bootstrapping, n-step Return, TD(λ) |
| 23 | SARSA |
| 24 | Q-Learning |
| 25 | On-policy vs. Off-policy |

## Chapter 18. Policy Evaluation & Policy Improvement

---

지금까지 우리는 `Bellman Equation`을 이용하여 현재 State의 가치와 다음 State의 가치를 연결하는 방법을 배웠다.

이번에는 이 수학적 관계를 이용해서 **실제로 Policy를 개선하는 과정**을 배운다.

강화학습의 대표적인 접근은 다음 두 가지 과정을 반복하는 것이다.

![](images/img-001.png){: w="752" }

<div class="notion-gap" style="--gap: 1"></div>

이 구조는 이후에 배우게 될 Actor–Critic과 PPO를 이해하는 데도 중요한 토대가 된다.

> 여기서 중요한 것은 환경의 확률을 알아야 하는 범위이다. 이 글의 정확한 DP 방식으로 정책을 평가하고 $V^\pi$에서 각 행동의 Q를 계산하려면 전이 확률 $P(s'\mid s,a)$와 조건부 기대 보상 $R(s,a,s')$을 계산할 수 있어야 한다.
>
> 반면 $Q^\pi$가 이미 주어져 있다면 Greedy 행동을 고르는 연산 자체에는 환경 모델 $P,R$을 다시 사용할 필요가 없다. 환경 모델을 모르더라도 MC·TD처럼 경험의 전이 표본으로 가치를 추정하고 정책을 개선하는 방법이 있다.
{: .callout .callout-yellow data-icon="💡" }

이번 Chapter에서는 유한한 State와 Action, 제한된 보상 $|R\_{t+1}|\le R\_{\max}$, $0\le\gamma<1$인 시간불변 MDP와 시간불변 Markov Policy를 가정한다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. Policy Evaluation이란 무엇인가?

---

> Policy Evaluation(정책 평가)은 **현재 Policy를 변경하지 않고, 해당 Policy의 가치 함수를 계산하는 과정**이다.

예를 들어 우리가 BC를 이용해서 VLA 모델을 학습시켰다고 가정한다.

이 모델을 여러 상황에서 작동시켜 보면 현재 모델이 어떤 상황에서 잘 행동하고, 어떤 상황에서 어려움을 겪는지 평가할 수 있다.

| State | 현재 Policy의 Value |
|---|---|
| 사과에 접근하기 전 | 4 |
| 사과를 안정적으로 잡은 상태 | 8 |
| 사과를 떨어뜨린 상태 | 2 |
| 바구니 바로 위에 도달한 상태 | 9 |

이렇게 각 `State`에서 현재 `Policy`가 앞으로 얻을 기대 `Return`을 계산하는 것이 `Policy Evaluation`이다. 수학적으로 표현하면 다음과 같다.

$$
\boxed{\pi\longrightarrow V^\pi(s)}
$$

`Action Value`까지 평가하면 다음과 같다.

$$
\pi\longrightarrow Q^\pi(s,a)
$$

중요한 것은 **이 과정에서는 Policy 자체가 변경되지 않는다**는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Policy Evaluation의 수학적 원리

---

Chapter 15에서 배웠던 `Bellman Expectation Equation`을 다시 살펴본다.

$$
V^\pi(s)=\mathbb E_\pi[
R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s]
$$

이를 확률분포를 이용해 풀어 쓰면,

$$
\boxed{
V^\pi(s)=\sum_a\pi(a\mid s)\sum_{s'}P(s'\mid s,a)[R(s,a,s')+\gamma V^\pi(s')]
}
$$

여기서 $\pi(a\mid s)$는 현재 정책의 행동 선택 확률이고, $P(s'\mid s,a)$는 그 행동 이후 환경이 다음 상태를 만들어 내는 확률이다. 두 확률은 서로 다르다.

이 방정식을 해결하면 현재 Policy의 실제 Value를 구할 수 있다.

대표적인 계산 방법은 두 가지이다.

| 방법 | 원리 |
|---|---|
| Direct Solution | 연립방정식을 직접 해결 |
| Iterative Policy Evaluation | Bellman Equation을 반복 적용하여 수렴 |

여기서 현실적인, 두 번째 방법인 반복 계산을 자세히 살펴보자. (Direct sol 은 사실 굉장히 심플한 상황에서만 작동한다)

<div class="notion-gap" style="--gap: 1"></div>

#### 2.1 Iterative Policy Evaluation

---

처음에는 각 State의 실제 Value를 모르므로 임의의 값으로 초기화한다.

$$
V_0(s)=0
$$

그리고 다음 수식을 반복 적용하는 것이다.

$$
\boxed{
V_{k+1}(s)=
\mathbb E_\pi[R_{t+1}+\gamma V_k(S_{t+1})\mid S_t=s]
}
$$

여기서 $k$는 환경의 Timestep이 아니라 계산의 반복 횟수이다.

![](images/img-002.png){: w="699" }

유한한 State와 Action, 유계 보상, $0\le\gamma<1$인 MDP에서 시간불변 Markov Policy를 고정하고 `환경 모델에 따른 정확한 기댓값 갱신`을 반복하면 해당 정책의 실제 가치 함수로 수렴한다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Policy Improvement란 무엇인가?

---

이제 현재 Policy의 평가가 끝났다고 가정한다. 또한, **각 Action의 Q-Value도 모두 알고 있다.** 이 경우 DP에서는 평가한 $V^\pi$와 환경 모델을 이용해 각 행동의 Q를 계산할 수 있다.

$$
Q^\pi(s,a)=\sum_{s'}P(s'\mid s,a)\left[R(s,a,s')+\gamma V^\pi(s')\right]
$$

첫 행동은 $a$로 지정하고, 이후에는 현재 정책 $\pi$를 따른다는 뜻이다. 이 단계에서 환경의 전이 확률과 기대 보상이 사용된다.

| Action | 현재 선택 확률 | $Q^\pi(s,a)$ |
|---|---|---|
| A | 50% | 4 |
| B | 30% | 8 |
| C | 20% | 10 |

현재 State Value는 다음과 같다.

$$
V^\pi(s)=0.5(4)+0.3(8)+0.2(10)=6.4
$$

<div class="notion-gap" style="--gap: 1"></div>

> 여기서 우리는, C가 가장 좋은 행동이라는 것을 알고 있으니 C를 더 많이 선택하도록 Policy를 변경할 수 있다.
{: .callout .callout-yellow data-icon="💡" }

이것이 Policy Improvement(정책 개선)이다.

<div class="notion-gap" style="--gap: 1"></div>

수학적으로 가장 단순한 정책 개선 방식은 `Greedy Policy`를 선택하는 것이다.

그러니까 단순하게 Q가 가장 높은 행동 a를 고르는 것이다.

$$
\boxed{
\pi'(s)\in\arg\max_a Q^\pi(s,a)
}
$$

여기서 중요한 것은 $Q^\*$가 아니라 $Q^\pi$를 사용한다는 것이다. $\arg\max$는 최댓값을 달성하는 행동의 집합이므로, 동률이면 그중 하나를 선택하면 된다. 아래에서 $\pi'(s)$는 이렇게 고른 행동을 나타낸다.

(아직 최적의 Q를 모르더라도 현재 Policy의 Q를 이용하여 더 좋은 Policy를 만들 수 있다.)

<div class="notion-gap" style="--gap: 1"></div>

### 4. 왜 Policy Improvement를 하면 실제로 더 좋아지는가?

---

여기서 한 가지 의문이 생길 수 있다.

> 현재 Policy를 기준으로 Q를 계산했는데, 그 Q를 이용해서 Policy를 변경하면 미래의 Value도 달라진다.
{: .callout .callout-yellow data-icon="💡" }

그렇다면 새로운 Policy가 반드시 기존 Policy보다 좋다는 것을 어떻게 알 수 있을까?

이를 보장하는 수학적 정리가 **Policy Improvement Theorem(정책 개선 정리)**이다.

#### 4.1 기존 Policy의 State Value

$$
V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a)
$$

기존 State Value는 각 Action Value의 가중 평균이다.

#### 4.2 가중평균보다 최댓값이 크거나 같다

어떤 숫자들의 가중평균은 가장 큰 숫자보다 클 수 없다.

$$
\max_aQ^\pi(s,a)\geq V^\pi(s)
$$

따라서 새로운 Greedy Policy $\pi'$를 정의하면 다음이 성립한다.

$$
Q^\pi(s,\pi'(s))\geq V^\pi(s)
$$

이 관계가 모든 State에서 성립하도록 정책을 개선하는 것이다.

#### 4.3 Q를 Bellman Equation으로 표현

$$
Q^\pi(s,\pi'(s))
=
\mathbb E_{\pi'}[
R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s]
$$

그러므로 다음 부등식이 성립한다.

$$
V^\pi(s)\leq
\mathbb E_{\pi'}[
R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s]
$$

여기서 첫 행동만 새 정책 $\pi'$로 선택하고, 그 이후에는 기존 정책 $\pi$를 따른다고 생각하면 $Q^\pi(s,\pi'(s))$의 의미가 분명해진다. 이 값이 $V^\pi(s)$보다 작지 않다는 관계가 **모든 State**에서 성립한다.

> 여기서는 기존 정책으로 행동할 시점들을 앞에서부터 하나씩 새 정책으로 바꾼다고 생각하면 된다. 첫 한 번만 새 정책을 쓰고 이후 기존 정책을 따라도 기대 Return이 나빠지지 않는다. 이 관계가 모든 State에서 성립하므로, 다음 State에서도 한 번 더 새 정책을 써도 나빠지지 않는다. 그러니까 앞의 두 번, 세 번을 차례로 바꾸어도 나빠지지 않고, 결국 앞으로의 행동을 끝까지 새 정책으로 바꾸어도 나빠지지 않는 것이다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

그러니까 첫 행동 뒤에 도달한 State에서도 기존 정책으로 바로 돌아가는 대신, 한 번 더 새 정책의 행동을 선택해도 나빠지지 않는다. 다음 State의 기존 Value를 위 부등식으로 대체하는 것이다. 전이 확률과 $\gamma$가 음수가 아니므로 기댓값을 취해도 부등호 방향이 유지된다. 두 단계까지 전개하면 다음과 같다.

$$
\begin{aligned}
V^\pi(s)
&\le\mathbb E_{\pi'}[R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s]\\
&\le\mathbb E_{\pi'}[R_{t+1}+\gamma R_{t+2}+\gamma^2V^\pi(S_{t+2})\mid S_t=s]
\end{aligned}
$$

같은 논리를 $n$번 적용하면 다음 부등식을 얻는다.

$$
V^\pi(s)\le\mathbb E_{\pi'}\left[\sum_{j=0}^{n-1}\gamma^jR_{t+j+1}+\gamma^nV^\pi(S_{t+n})\mid S_t=s\right]
$$

오른쪽은 처음 $n$번의 행동은 모두 새 정책을 따르고, 그 이후에는 기존 정책의 Value를 붙인 값이다. 보상이 제한되어 있으므로 $|V^\pi(s)|\le R\_{\max}/(1-\gamma)$이며, 마지막 가치 항의 크기는 다음과 같이 제한된다.

$$
\left|\mathbb E_{\pi'}[\gamma^nV^\pi(S_{t+n})\mid S_t=s]\right|\le\frac{\gamma^nR_{\max}}{1-\gamma}\longrightarrow0
$$

0으로 가는 것은 마지막에 붙어 있던 기존 정책의 가치 항 $\gamma^nV^\pi(S\_{t+n})$뿐이다. 앞에 누적한 보상들은 그대로 남으며, 그 모든 행동은 새 정책 $\pi'$에 따라 선택되었다. 따라서 앞의 누적 보상의 기댓값은 다음과 같이 새 정책의 Value가 된다.

$$
\lim_{n\to\infty}\mathbb E_{\pi'}\left[\sum_{j=0}^{n-1}\gamma^jR_{t+j+1}\mid S_t=s\right]
=\mathbb E_{\pi'}\left[\sum_{j=0}^{\infty}\gamma^jR_{t+j+1}\mid S_t=s\right]
=V^{\pi'}(s)
$$

처음부터 $V^\pi(s)\leq$ 오른쪽이라는 부등식이 성립했다. 오른쪽 전체가 $V^{\pi'}(s)$로 수렴하므로, 양변의 극한을 취하면 다음 결론을 얻는다.

$$
\boxed{V^{\pi'}(s)\geq V^\pi(s)}
$$

이것이 `Policy Improvement Theorem`이다. 개선은 모든 State에서 나빠지지 않는다는 뜻이며, 동률인 행동만 바뀌면 가치가 그대로일 수도 있다. 한 번의 개선만으로 최적 정책에 도달한다는 뜻은 아니다.

> **현재 Policy를 정확하게 평가하고 모든 State에서 해당 Q를 기준으로 Greedy하게 개선하면, 새로운 Policy는 기존 Policy보다 나빠지지 않는다.**
{: .callout .callout-yellow data-icon="💡" }

다만 실제 Deep RL에서는 가치 함수가 정확한 값이 아니라 추정값이기 때문에 이러한 개선이 매번 보장되지는 않는다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 직접 실험하기 — Policy Evaluation & Improvement

---

직접 실험을 진행해보자, 정책 개선을 한 번만 수행해서는 최적의 Policy에 도달하지 못하는 사례를 살펴본다. A에서 포기하면 +5를 받고 종료되고, 진행하면 보상 0으로 B에 도달한다. B에서 포기하면 0, 완료하면 +10을 받고 종료된다. 종료 이후 추가 보상이 없어 Terminal Value는 0이다. 할인율은 $\gamma=0.9$로 설정한다. 여기서, 로봇이 작업을 수행하는 두 가지 State가 있다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-003.png){: w="682" }

초기 Policy는 다음과 같다.

| State | 포기할 확률 | 계속 진행 또는 완료할 확률 |
|---|---|---|
| A | 50% | 50% |
| B | 80% | 20% |

#### 5.1 첫 번째 Policy Evaluation

---

먼저 State B의 Value를 계산한다.

$$
V^{\pi_0}(B)=0.8(0)+0.2(10)=2
$$

State A에서의 각 Q는 다음과 같다.

$$
Q^{\pi_0}(A,\text{포기})=5
$$

$$
Q^{\pi_0}(A,\text{진행})=0+0.9(2)=1.8
$$

따라서 다음과 같이 계산한다.

$$
V^{\pi_0}(A)=0.5(5)+0.5(1.8)=3.4
$$

#### 5.2 첫 번째 Policy Improvement

---

각 State에서 기존 정책 $\pi\_0$에 대한 Q가 가장 높은 행동을 선택하도록 동시에 변경하여 $\pi\_1$을 만든다. 이때 A의 진행 행동을 평가하는 Q는 여전히 이후에 $\pi\_0$을 따른다는 기준으로 계산한 1.8이다.

| State | 행동별 Q | 개선된 행동 |
|---|---|---|
| A | 포기: 5 / 진행: 1.8 | `포기` |
| B | 포기: 0 / 완료: 10 | `완료` |

흥미롭게도 State A에서는 여전히 포기하는 것이 좋다고 판단한다.

왜냐하면 기존 Policy에서는 State B에 도달해도 작업을 제대로 완료할 가능성이 낮았기 때문이다.

<div class="notion-gap" style="--gap: 1"></div>

#### 5.3 두 번째 Evaluation & Improvement

---

하지만 첫 번째 Policy Improvement를 통해 State B의 행동 전략도 개선되었다.

(여기서 그러니까, 위에서 개선된 행동을 기준으로 다시 V → Q 를 계산한다)

<div class="notion-gap" style="--gap: 1"></div>

새로운 정책 $\pi\_1$은 State B에서 항상 완료 행동을 선택하므로, 포기할 확률은 0이다. $\pi\_1$이 A에서 포기하여 실제 실행에서는 B를 방문하지 않더라도, DP에서는 환경 모델을 이용해 B에서 시작했을 때의 가치를 별도로 평가할 수 있다.

$$
V^{\pi_1}(B)=10,\qquad V^{\pi_1}(A)=5
$$

따라서 A에서 계속 진행하는 행동의 Q를 다시 계산하면 다음과 같다.

$$
Q^{\pi_1}(A,\text{진행})=0.9(10)=9
$$

이제 포기하는 행동의 Q인 5보다 커졌다!!!!!

<div class="notion-gap" style="--gap: 1"></div>

따라서 두 번째 개선에서는 `State A의 Policy도 계속 진행하는 방향으로 변경`하여 $\pi\_2$를 얻는다. 새 정책은 A에서 진행하고 B에서 완료하므로 $V^{\pi\_2}(A)=9$, $V^{\pi\_2}(B)=10$이다. $Q^{\pi\_0}$로 첫 개선을 결정하는 것과, 개선된 $\pi\_1$을 다시 평가하는 것은 서로 다른 단계라는 점이 핵심이다.

<div class="notion-gap" style="--gap: 1"></div>

### 6. Advantage와 Policy Improvement의 관계

---

Chapter 14에서 배웠던 `Advantage`를 다시 살펴본다.

$$
A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)
$$

Policy Improvement를 수행할 때 굳이 Q만 비교하지 않고 Advantage를 비교해도 된다.

<div class="notion-gap" style="--gap: 1"></div>

같은 State에서는 $V^\pi(s)$가 모든 Action에 대해 동일하기 때문이다.

$$
\arg\max_a Q^\pi(s,a)
=
\arg\max_a A^\pi(s,a)
$$

우리가 이전에 배웠던 Advantage도 결국 Policy Improvement를 위한 신호로 활용할 수 있는 것이다.

다만 Greedy Policy Improvement는 가장 높은 Q의 행동으로 즉시 변경하는 방식이고, PPO 같은 알고리즘은 일반적으로 신경망을 이용해 Policy를 점진적으로 개선한다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. 그렇다면 PPO도 결국 같은 구조인가?

---

큰 틀에서는 연결된다. (PPO가 뭔지 모르는게 당연하다, 이후에 chapter에서 제대로 다룰 예정이니 이런게 있다고만 인지하고 넘어가자)

![](images/img-004.png){: w="714" }

| 구분 | Classical DP | PPO |
|---|---|---|
| 정책 평가 | 알려진 환경 모델로 계산 | 경험 기반 가치 추정 |
| 가치 표현 | Value Table 등 | 주로 Neural Network |
| 정책 개선 | Greedy Selection | Gradient 기반 최적화 |
| 정책 변화 | 즉각적인 변경 가능 | 점진적으로 업데이트 |
| 정확한 환경 모델 | 필요 | 불필요 |

즉, 우리가 지금 배우고 있는 Policy Evaluation과 Policy Improvement라는 아이디어는 현대 강화학습에도 이어지고 있다.

> 다만 PPO가 고전적 DP와 완전히 동일한 알고리즘이라는 뜻은 아니다. 평가 방식과 최적화 방식이 서로 다르며, 추정 Advantage와 Gradient로 갱신하는 PPO에 위의 정확한 Greedy 개선 보장이 그대로 적용되는 것은 아니다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 8. 오늘의 핵심 정리

---

![](images/img-005.png){: w="710" }

정확한 DP 평가에는 환경의 전이 확률과 기대 보상 모델이 필요하지만, 정확한 Q가 이미 주어졌다면 Greedy 행동 선택 자체에는 그 모델을 다시 사용할 필요가 없다. 또한 정책 개선 정리가 보장하는 것은 모든 State에서 가치가 나빠지지 않는다는 것이며, 매번 엄격하게 좋아지거나 한 번에 최적 정책이 된다는 뜻은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

이번 시간에는 Policy eval and improvement 에 대해서 이야기를 해보았고,

이제 이거를 iteratively 어떻게 다룰지를 이야기해보자.

<div class="notion-gap" style="--gap: 2"></div>

## Chapter 19. Policy Iteration & Value Iteration

---

지난 Chapter에서는 `Policy Evaluation and Improvement`라는 두 가지 개념을 배웠다.

이번에는 **이 두 가지를 이용**하여 **최적의 Policy를 찾아가는 완성된 알고리즘**을 배운다. 유한한 상태와 행동, 유계 보상, $0\leq\gamma<1$인 MDP에서 전이 확률 $P$와 기대 보상 $R$을 알고 있다고 가정한다.

> - **Policy Iteration:** Policy를 평가하고 개선하는 과정을 반복한다.
> - **Value Iteration:** 최적의 Value를 먼저 찾아낸 다음 Policy를 결정한다.
{: .callout .callout-yellow data-icon="💡" }

**두 알고리즘 모두 동일한 MDP의 최적해를 찾기 위한 방법이지만, 최적해에 도달하는 계산 방식이 다르다.**

<div class="notion-gap" style="--gap: 1"></div>

### 1. 두 알고리즘의 전체 구조

---

![](images/img-006.png){: w="668" }

**Policy Iteration**에서는 Policy를 명시적으로 관리하고 계속 변경한다. **Value Iteration**에서는 최적 Value를 향해 반복 계산하면서 별도의 Policy를 매번 저장할 필요는 없다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Policy Iteration의 작동 원리

---

그냥 simply 지난 Chapter에서 배운 두 가지 과정을 반복하는 것이다.

#### Step 1. Policy 초기화

처음에는 가장 좋은 행동이 무엇인지 모르므로 임의의 Policy를 설정한다.

$$
\pi_0(a\mid s)
$$

예를 들어 모든 State에서 가능한 Action을 균등한 확률로 선택하도록 설정할 수 있다.

#### Step 2. Policy Evaluation

현재 Policy $\pi\_i$를 고정하고 Bellman Expectation Equation을 반복적으로 계산한다. 여기서 $i$는 정책 평가와 개선을 묶은 바깥쪽 반복의 번호이고, $k$는 같은 정책을 평가하는 안쪽 반복의 번호이다.

$$
\boxed{V_{i,k+1}(s)=\sum_a\pi_i(a\mid s)\sum_{s'}P(s'\mid s,a)[R(s,a,s')+\gamma V_{i,k}(s')]}
$$

이 반복은 현재 정책의 가치 함수 $V^{\pi\_i}$를 구하는 과정이다. 현재 정책이 최적 정책인 경우에만 이 값이 $V^\*$와 일치한다.

<div class="notion-gap" style="--gap: 1"></div>

#### Step 3. Policy Improvement

---

평가한 $V^{\pi\_i}$를 이용하여 각 Action의 $Q^{\pi\_i}$를 계산한다.

$$
Q^{\pi_i}(s,a)=\sum_{s'}P(s'\mid s,a)[R(s,a,s')+\gamma V^{\pi_i}(s')]
$$

**그리고 가장 높은 Q를 가진 Action을 선택하도록 Policy를 $\pi\_{i+1}$로 변경한다.** 최대값이 같은 행동이 여러 개라면 기존 행동도 최대값인 경우 그대로 유지하는 방식으로 동률을 처리할 수 있다.

$$
\boxed{\pi_{i+1}(s)\in\arg\max_a Q^{\pi_i}(s,a)}
$$

(이전 예제에서 결국에 가장 높은 Action을 선택하도록 확률을 조정하였고, 그 이후에 V → Q 가 바뀌었다)

<div class="notion-gap" style="--gap: 2"></div>

#### Step 4. 반복

---

새로운 Policy가 생성되었으므로 다시 Evaluation을 수행한다.

$$
\pi_0\xrightarrow{\text{Evaluation}}V^{\pi_0}\xrightarrow{\text{Improvement}}\pi_1
$$

$$
\xrightarrow{\text{Evaluation}}V^{\pi_1}\xrightarrow{\text{Improvement}}\pi_2\rightarrow\cdots
$$

정확한 정책 평가를 수행하고 동률인 행동을 일관되게 처리하면 최적 Policy에 도달한다. 평가 후 Greedy하게 개선해도 정책이 변하지 않는다면 현재 정책은 최적 정책이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Policy Iteration의 계산 비용

---

여기서 한 가지 의문이 생긴다.

> **어차피 Policy Improvement를 수행하면 Policy가 바뀌는데, 매번 기존 Policy의 Value를 완벽하게 계산해야 하는가?**
{: .callout .callout-yellow data-icon="💡" }

![](images/img-007.png){: w="657" }

State가 굉장히 많다면 현재 Policy의 Value를 충분히 정확하게 계산하는 데 상당한 비용이 발생한다.

그런데 그 계산이 끝나자마자 Policy를 변경하면, 다시 Value를 계산해야 한다.

그래서 등장하는 아이디어가 **평가를 완전히 수렴시키기 전에 개선과 결합한다**는 것이다.

이것이 **`Value Iteration`**으로 이어진다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Value Iteration

---

***Policy Evaluation***에서는 다음과 같이 현재 Policy의 확률을 사용했다.

$$
V_{k+1}(s)=\sum_a\pi(a\mid s)Q_k(s,a)
$$

***Value Iteration***에서는 이 가중평균을 최댓값으로 변경한다.

$$
\boxed{V_{k+1}(s)=\max_a Q_k(s,a)}
$$

<div class="notion-gap" style="--gap: 1"></div>

여기서 $Q\_k$는 현재 추정 Value인 $V\_k$를 이용해 계산한 임시 Action Value이다.

$$
Q_k(s,a)=\sum_{s'}P(s'\mid s,a)[R(s,a,s')+\gamma V_k(s')]
$$

두 식을 결합하면,

$$
\boxed{\begin{aligned}V_{k+1}(s)=\max_a\sum_{s'}&P(s'\mid s,a)\\&[R(s,a,s')+\gamma V_k(s')]\end{aligned}}
$$

이것이 Value Iteration의 핵심 업데이트 수식이다.

Chapter 16에서 배웠던 Bellman Optimality Equation을 반복적으로 적용하는 것이다. 가장 좋은 행동은 고를 수 있지만, 다음 상태는 여전히 전이 확률에 따라 평균낸다. $k$는 환경의 시간이 아니라 가치 계산의 반복 횟수이다. 중간값 $V\_k$가 어떤 특정 정책의 실제 가치 함수와 반드시 일치하는 것은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

|  | Policy Iteration | Value Iteration |
|---|---|---|
| Value 갱신 | Policy 가중평균 | MAX |
| 평가 단계 | 현재 Policy의 가치가 수렴할 때까지 평가 | 한 번의 최적성 갱신 |
| Policy 개선 | 평가가 끝난 후 별도로 수행 | MAX 연산에 내재 |
| 반복 대상 | Policy와 Value | 주로 Value |

> 내 언어로 표현하면 Policy Iteration은 먼저 정책 $\pi\_i$를 고정하고 가치 계산을 반복하여 그 정책의 가치 함수 $V^{\pi\_i}$에 수렴시키는 것이다. 이 단계의 목표는 현재 정책의 가치이며, 그 값이 최적 가치 $V^\*$라는 보장은 없다.
>
> 그다음 평가한 가치를 이용하여 각 Action의 $Q^{\pi\_i}$를 계산하고, 가장 높은 Q에 대응하는 행동을 선택하도록 정책을 $\pi\_{i+1}$로 변경한다. 새 정책을 다시 평가하고 개선하는 과정을 반복하는 것이다.
{: .callout .callout-yellow data-icon="💡" }

> 반대로 Value Iteration은 현재 추정값 $V\_k$로부터 계산한 $Q\_k(s,a)$ 중 가장 큰 값을 골라 $V\_{k+1}(s)=\max\_a Q\_k(s,a)$로 갱신한다. 현재 정책의 행동 확률로 평균하는 대신, 매번 가장 높은 Q를 선택하는 Greedy Backup을 수행하는 것이다.
>
> 이 갱신을 반복하면 $V\_k$가 최적 가치 함수 $V^\*$로 수렴한다. 수렴한 $V^\*$와 환경 모델을 이용해 $Q^\*$를 계산하고, $\pi^\*(s)\in\arg\max\_a Q^\*(s,a)$로 최적 정책을 추출한다. 따라서 Value Iteration도 최적 정책을 얻는 알고리즘이며, 그 정책은 상태별 행동을 저장한 표로 표현할 수도 있다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

최적 State Value에서 정책을 추출하는 식을 풀어 쓰면 다음과 같다.

$$
\pi^*(s)\in\arg\max_a\sum_{s'}P(s'\mid s,a)\left[R(s,a,s')+\gamma V^*(s')\right]
$$

<div class="notion-gap" style="--gap: 1"></div>

### 5. 동일한 환경에서 두 알고리즘 비교

---

지난 Chapter에서 사용했던 로봇 환경을 그대로 사용한다. 모든 전이는 결정론적이며 $\gamma=0.9$이다. A에서 포기하면 보상 +5를 받고 종료하며, 진행하면 보상 0과 함께 B로 이동한다. B에서 포기하면 보상 0을 받고 종료하며, 완료하면 보상 +10을 받고 종료한다. 종료 상태의 가치는 0이다.

![](images/img-008.png){: w="683" }

#### 5.1 Policy Iteration (기존 예시랑 비슷)

---

초기 Policy를 다음과 같이 설정한다.

| State | 포기 | 진행 또는 완료 |
|---|---|---|
| A | 50% | 50% |
| B | 80% | 20% |

#### 첫 번째 Policy Evaluation

$$
V^{\pi_0}(B)=0.8(0)+0.2(10)=2
$$

$$
V^{\pi_0}(A)=0.5(5)+0.5(0.9\times2)=3.4
$$

#### 첫 번째 Policy Improvement

기존 정책을 기준으로 평가한 Q에 따르면 State A에서는 포기하는 것이 유리하다.

$$
Q^{\pi_0}(A,\text{포기})=5
$$

$$
Q^{\pi_0}(A,\text{진행})=1.8
$$

State B에서는 완료하는 것이 유리하다.

따라서 새로운 Policy $\pi\_1$은 A에서 포기하고 B에서 완료하는 Policy이다.

<div class="notion-gap" style="--gap: 1"></div>

#### 두 번째 Evaluation & Improvement

정책 $\pi\_1$을 다시 평가하면 다음과 같다.

$$
V^{\pi_1}(B)=10,\qquad V^{\pi_1}(A)=5
$$

따라서 A에서 진행하는 행동의 새로운 Q는,

$$
Q^{\pi_1}(A,\text{진행})=0.9(10)=9
$$

이제 포기하는 행동의 Q인 5보다 높아졌으므로 A에서도 진행하도록 정책을 $\pi\_2$로 변경한다.

정책 $\pi\_2$를 평가하면 $V^{\pi\_2}(A)=9$, $V^{\pi\_2}(B)=10$이다. 다시 Greedy하게 개선해도 행동이 변하지 않으므로 다음 최적 Policy를 얻는다.

$$
\pi^*(A)=\text{진행}
$$

$$
\pi^*(B)=\text{완료}
$$

<div class="notion-gap" style="--gap: 1"></div>

#### 5.2 Value Iteration (새로운 방법론)

---

이번에는 초기 Policy를 설정할 필요가 없다. 먼저, 모든 Value를 0으로 초기화한다.

$$
V_0(A)=V_0(B)=0
$$

아래 계산에서는 모든 상태의 값을 이전 반복의 $V\_k$에서 읽어 $V\_{k+1}$로 함께 갱신한다. 갱신한 값을 같은 반복에서 즉시 사용하는 방식이라면 중간 계산 결과는 달라질 수 있다.

#### Iteration 1

$$
V_1(A)=\max(5,0.9\times0)=5
$$

$$
V_1(B)=\max(0,10)=10
$$

#### Iteration 2

$$
V_2(A)=\max(5,0.9\times10)=9
$$

$$
V_2(B)=10
$$

#### Iteration 3

$$
V_3(A)=9,\qquad V_3(B)=10
$$

이 작은 예시에서는 정확한 계산에서 더 이상 Value가 변하지 않으므로 Bellman Optimality Equation의 고정점인 최적 Value에 도달한 것이다. 일반적인 구현에서는 수치 오차와 계산 비용을 고려하여 갱신 전후 차이가 정한 허용 오차보다 작아지면 반복을 종료한다.

그리고 최적 Value를 이용해 Policy를 추출한다. 이 예시에서는 $\pi^\*(A)=\text{진행}$, $\pi^\*(B)=\text{완료}$이다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-009.png){: w="648" }

위 그림은 가치 평가와 정책 개선의 일반적인 연결을 나타낸다. Value Iteration이 매 반복마다 별도의 정책을 끝까지 평가한다는 뜻은 아니다.

<div class="notion-gap" style="--gap: 2"></div>

### 6. 두 알고리즘의 장단점

| 구분 | Policy Iteration | Value Iteration |
|---|---|---|
| 초기화 | Policy | Value |
| 핵심 연산 | Evaluation + Improvement | Optimality Update |
| 반복 구조 | 평가와 개선의 이중 반복 | 가치 갱신 반복 |
| 한 번의 반복 비용 | 정책 평가를 포함하므로 클 수 있음 | 한 번의 가치 갱신 비용 |
| 전체 반복 횟수 | 문제와 평가 정확도에 따라 달라짐 | 문제와 허용 오차에 따라 달라짐 |
| 환경 모델 | 알려진 $P$, $R$ 필요 | 알려진 $P$, $R$ 필요 |
| 수렴 결과 | 최적 Policy와 Value | 최적 Value 및 Policy |
| Neural Network 필요 | 불필요 | 불필요 |

이 예시의 반복 횟수만으로 어느 알고리즘이 항상 빠르다고 판단할 수는 없다. Policy Iteration의 바깥쪽 반복에는 정책 평가를 위한 안쪽 계산도 포함되므로 전체 계산 비용을 함께 비교해야 한다. 두 방법 모두 Neural Network를 필수로 요구하지 않는다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. 지금까지 배운 알고리즘의 위치

![](images/img-010.png){: w="690" }

지금까지 배운 고전적 DP 계열의 알고리즘은 알려진 환경 모델을 이용하여 최적해를 구하는 Planning에 해당한다.

다음 Chapter부터는 환경의 정확한 모델을 모르는 상태에서 **경험 데이터를 통해 어떻게 학습하는가**를 배운다.

<div class="notion-gap" style="--gap: 1"></div>

참고: [Sutton & Barto, §4.2–4.4 Policy Improvement, Policy Iteration & Value Iteration](https://web.stanford.edu/class/psych209/Readings/SuttonBartoIPRLBook2ndEd.pdf), [PPO 원논문](https://arxiv.org/abs/1707.06347)
