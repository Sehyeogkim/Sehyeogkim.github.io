---
layout: post
title: "강화학습 수학 개념 (5) - Action Value Function Q(s,a)와 Advantage"
date: 2026-12-14 13:30:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, action-value, q-function, state-value, q-network, advantage]
description: "현재 State에서 특정 행동이 얼마나 좋은지를 평가하는 Action Value Function을 정리한다. V와 Q의 차이, Q의 정의와 계산, Q=E[R+γV], V=Σπ·Q 관계, Monte Carlo 추정, Q-Table과 Q-Network, Policy/Value/Q Network 비교, Advantage까지 다룬다."
permalink: /blog/robotics/reinforcement-learning/rl-math-5-action-value-function/
media_subpath: /blog/robotics/reinforcement-learning/rl-math-5-action-value-function/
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

## Chapter 14. Action Value Function $Q(s,a)$

---

지난 Chapter의 마지막 질문은 다음과 같았다.

> 각 `Action`을 선택했을 때 다음 `State`에서의 `Return`을 보고, 그것을 비교해서 골라야 하는 것 아닌가?

이것이 바로 `Action Value Function`이 등장하는 이유이다.

지난 Chapter에서 배운 State Value Function이 **현재 상태가 얼마나 좋은가**를 평가했다면, 이번에 배울 Action Value Function은 **현재 상태에서 어떤 행동이 얼마나 좋은가**를 평가한다.

이번 Chapter에서는 이 두 가치 함수의 관계를 완전히 이해하는 것이 목표이다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. 왜 State Value만으로는 부족한가?

---

로봇이 사과 앞에 있다고 가정한다.

Value Network를 통해 현재 Policy에 대한 State의 Value가 7이라고 추정했다.

그런데 로봇에게는 세 가지 행동 선택지가 있다.

![](images/img-001.png){: w="720" }

_같은 초기 상태에서 수직·왼쪽·오른쪽 접근을 선택하는 세 가지 대안이다. State Value가 7이라는 정보만으로는 행동별 Q의 순위를 알 수 없다. · AI 생성 도식_

현재 State에서 앞으로 평균적으로 7점을 얻을 수 있다는 것은 알고 있다.

하지만 이것만으로는 수직으로 접근해야 하는지, 왼쪽에서 접근해야 하는지 알 수 없다.

> 따라서 `State`에 대한 평가뿐만 아니라 각각의 `Action`에 대한 평가가 필요하다.
{: .callout .callout-pink data-icon="💡" }

이것을 `Action Value Function`이라고 하고, 일반적으로 $Q(s,a)$라고 표현한다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. State Value와 Action Value의 직관적인 차이

---

두 개념의 가장 중요한 차이는 **첫 번째 행동을 어떻게 결정하는가**에 있다.

![](images/img-002.png){: w="564" }

![](images/img-003.png){: w="564" }

| 구분 | State Value | Action Value |
|---|---|---|
| 첫 번째 Action | Policy가 선택 | 특정 Action으로 지정 |
| 두 번째 Action 이후 | Policy가 선택 | Policy가 선택 |
| 평가 대상 | 현재 State | 현재 State + Action |
| 출력 | Expected Return | Expected Return |

> **두 함수 모두 즉각 보상을 포함한 현재부터의 할인 누적 보상을 평가한다는 점은 동일하다. 첫 번째 행동에 대한 조건만 다르다.**
{: .callout .callout-purple data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 3. Action Value Function의 수학적 정의

---

지난 Chapter에서 `State Value`를 다음과 같이 정의했다.

$$
V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
$$

여기에 `Action`이라는 조건 하나를 추가하면 `Action Value Function`이 된다.

$$
\boxed{
Q^\pi(s,a)=
\mathbb E_\pi[G_t\mid S_t=s,A_t=a]
}
$$

`Return`의 정의까지 대입하면,

$$
Q^\pi(s,a)=
\mathbb E_\pi
\left[
\sum_{k=0}^{T-t-1}
\gamma^kR_{t+k+1}
\,\middle|\,S_t=s,\ A_t=a
\right]
$$

| 기호 | 의미 |
|---|---|
| $s$ | 현재 State |
| $a$ | 현재 시점에 선택하도록 지정한 Action |
| $\pi$ | 이후 행동을 결정하는 Policy |
| $G\_t$ | 현재부터의 할인 누적 보상 |
| $Q^\pi(s,a)$ | 해당 행동을 먼저 했을 때의 기대 누적 보상 |

여기서 주의할 것은 $Q^\pi(s,a)$가 앞으로 계속 Action $a$만 수행했을 때의 가치가 아니라는 것이다.

> **지금 한 번만 Action $a$를 수행하고, 그 이후에는 Policy $\pi$를 따르는 경우의 가치이다.**
{: .callout .callout-purple data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 4. Q-Value를 직접 계산하기

---

로봇에게 두 가지 사과 잡기 방법이 있다고 가정한다.

![](images/img-004.png){: w="658" }

두 행동 모두 한 번 실행한 직후 `성공하면 +10, 실패하면 -5`를 받고 Episode가 종료된다고 가정한다. 이 보상은 바로 받는 $R\_{t+1}$이므로 가중치가 1이다. 이후 보상이 없어 이 예시의 Q-Value는 할인율과 무관하다.

Action A와 B의 Q-Value는 다음과 같다.

$$
Q^\pi(s,a_A)=0.6(10)+0.4(-5)=4
$$

$$
Q^\pi(s,a_B)=0.9(10)+0.1(-5)=8.5
$$

![](images/img-005.png){: w="645" }

`따라서 이후의 추가 행동이 없는 이 문제에서는 B를 선택하는 것이 유리하다.`

<div class="notion-gap" style="--gap: 2"></div>

### 5. Q에 즉각 보상과 다음 State의 가치를 반영하기

---

실제 로봇에서는 여러 행동을 거쳐 `Episode`가 종료되는 경우가 많다. 따라서 `다음 State에서의 가치`까지 반영해야 한다.

Chapter 12에서 다음과 같은 Return의 재귀적 관계를 배웠다.

$$
G_t=R_{t+1}+\gamma G_{t+1}
$$

이 식을 Action Value Function에 대입하면 다음과 같다.

$$
Q^\pi(s,a)
=\mathbb E_\pi[G_t\mid S_t=s,A_t=a]
$$

$$
Q^\pi(s,a)=\mathbb E_\pi[
R_{t+1}+\gamma G_{t+1}
\mid S_t=s,A_t=a]
$$

첫 번째 행동 이후에는 `Policy `$\pi$를 따르기 때문에, 다음 State에서의 기대 Return을 $V^\pi(S\_{t+1})$로 표현할 수 있다.

$$
\boxed{
Q^\pi(s,a)=
\mathbb E[
R_{t+1}+\gamma V^\pi(S_{t+1})
\mid S_t=s,A_t=a]
}
$$

직관적으로 해석하면,

![](images/img-006.png){: w="638" }

즉, 좋은 Action은 반드시 지금 당장 높은 Reward를 받는 행동이 아니라, 지금 받는 Reward가 낮더라도 이후에 높은 Value를 가진 State로 이동할 수 있다면 좋은 Action일 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

여기서 현재 보상 $R\_{t+1}$의 계수는 항상 1이다. 할인율 $\gamma$가 커지면 현재 보상의 계수는 그대로이고 다음 State의 미래 가치에 붙는 가중치가 커지는 것이다. 다만 $V^\pi$ 자체도 할인율에 따라 달라질 수 있으므로, 서로 다른 할인율의 Q를 비교할 때는 이 점도 함께 고려해야 한다.

<div class="notion-gap" style="--gap: 2"></div>

> 하지만 여기서 정말정말 중요한 부분이, 같은 액션에 따라서, 펼쳐질 state가 달라질 수 있다는 것을 우리는 다루었다. (Transition Probability)
{: .callout .callout-pink data-icon="💡" }

따라서 가능한 다음 State마다 즉각 보상과 미래 가치를 계산하고, `전이 확률`로 평균 내야 한다.

![](images/img-007.png){: w="615" }

<div class="notion-gap" style="--gap: 1"></div>

할인율이 0.9라고 가정하고 실제로 Action Value 값을 구하면 다음과 같다.

$$
\begin{aligned}
Q^\pi(s,a)=&
0.8(2+0.9\times10)\\
&+0.2(-3+0.9\times5)
\end{aligned}
$$

$$
Q^\pi(s,a)=0.8(11)+0.2(1.5)
$$

$$
\boxed{Q^\pi(s,a)=9.1}
$$

<div class="notion-gap" style="--gap: 2"></div>

각 다음 State의 Value에 할인율을 곱하고 해당 전이의 즉각 보상을 더한 뒤, 전이 확률로 가중 평균하는 식으로 다음과 같이 일반화된 수학식으로 표현할 수 있다.

$$
\boxed{
Q^\pi(s,a)=
\sum_{s'}P(s'\mid s,a)
\left[R(s,a,s')+\gamma V^\pi(s')\right]
}
$$

<div class="notion-gap" style="--gap: 1"></div>

> MDP의 Transition Probability, Reward Function, Discount Factor, State Value가 전부 연결된 수식이다. 여기서 $R(s,a,s')$는 해당 전이를 조건으로 한 기대 즉각 보상이다. `실제 보상이 확률적이어도 그 조건부 기댓값을 사용한다.`
>
> $R(s,a)=\sum\_{s'}P(s'\mid s,a)R(s,a,s')$로 쓰면
>
> $Q^\pi(s,a)=R(s,a)+\gamma\sum\_{s'}P(s'\mid s,a)V^\pi(s')$이다.
>
> Q에는 즉각 보상이 이미 포함되어 있으므로, Q에 Reward를 다시 더하면 중복 계산이 된다.
{: .callout .callout-pink data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. 그렇다면 V와 Q는 어떤 관계인가?

---

이번에는 반대로 **동일한 이후 Policy $\pi$에 대한 각 Action의 Q-Value를 이미 알고 있다고 가정**한다. 아래 표는 앞 절의 사과 잡기 수치와는 별개의 예시이다.

| Action | Q-Value | 현재 Policy의 선택 확률 |
|---|---|---|
| A | 4 | 50% |
| B | 8 | 30% |
| C | 10 | 20% |

이때 현재 State의 Value를 계산하면 다음과 같다.

State Value는 첫 번째 행동도 Policy에 따라 선택하는 경우의 Expected Return이었다.

따라서 각 Q-Value에 Policy의 행동 선택 확률을 곱하여 모두 더하면 된다.

$$
V^\pi(s)=0.5(4)+0.3(8)+0.2(10)
$$

$$
\boxed{V^\pi(s)=6.4}
$$

일반화하면 다음과 같다.

$$
\boxed{
V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a)
}
$$

즉, **State Value는 각 Action Value를 현재 Policy의 행동 선택 확률로 가중 평균한 값**이다.

<iframe src="/blog/robotics/reinforcement-learning/rl-math-5-action-value-function/images/q-policy-mixture.html" title="Q와 첫 행동 선택 확률의 가중 평균" style="width:100%;height:760px;border:0" loading="lazy"></iframe>

위 실험은 첫 행동 이후의 Policy $\pi$와 그에 대한 Q를 고정하고, 첫 행동의 선택 분포 $\mu(a\mid s)$만 바꾼다. 따라서 출력은 $\sum\_a\mu(a\mid s)Q^\pi(s,a)$이며, 첫 행동도 기존 Policy와 같아 $\mu=\pi$이면 앞서 정의한 $V^\pi(s)$가 된다. Policy 전체를 바꾼 뒤에도 Q가 그대로라는 뜻은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

여기서 재미있는 사실을 발견할 수 있다.

> Q-Value가 높은 행동을 더 자주 선택하도록 Policy를 변경하면 기대 Return을 높이는 방향으로 움직일 수 있다는 것이다.
{: .callout .callout-purple data-icon="💡" }

> 이것이 이후에 배울 **Policy Improvement(정책 개선)**의 기본 아이디어이다. 다만 전체 Policy를 변경하면 미래의 행동 방식도 달라지므로 Q-Value도 다시 평가해야 한다. 유한한 상태·행동 공간과 $0\le\gamma<1$인 MDP에서 정확한 $Q^\pi$를 사용하여 모든 State에서 탐욕적으로 정책을 개선하면, 개선된 정책의 가치는 기존 정책보다 나빠지지 않는다는 정책 개선 성질이 성립한다. 추정 오차가 있는 신경망의 Q에 이 보장이 그대로 적용되는 것은 아니다.
{: .callout .callout-pink data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 7. V와 Q의 관계를 하나의 그림으로 정리하기

---

![](images/img-008.png){: w="569" }

그림에서 즉각 보상과 다음 State의 Value를 합친 값은 현재 State와 Action을 조건으로 기댓값을 취한다. 현재 State의 $V^\pi(s)$ 하나만으로 모든 Q를 알아낼 수 있다는 뜻은 아니다. 전이·보상 모델과 가능한 다음 State들의 Value를 알고 있을 때 각 Q를 계산할 수 있다.

여기서 머릿속에 지도를 그리는 것이 중요하다. 환경의 전이 확률을 고려하여 즉각 보상과 미래 가치를 합산하는 Q, 그리고 정책의 행동 선택 확률로 Q를 평균 내는 V는 서로 연결된 함수라는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. 실제 경험을 통해 Q-Value를 어떻게 추정할까?

---

이전 Chapter에서는 동일한 State에서 발생한 Return들을 평균 내어 V를 추정했다.

> Q도 마찬가지이다. 다만 이번에는 **State뿐만 아니라 첫 번째 Action까지 동일한 경험들끼리 묶어야 한다.**
{: .callout .callout-pink data-icon="💡" }

아래는 4절의 한 번에 종료되는 문제와 별개의 다단계 경험 예시이며, 표의 값은 이미 할인하여 계산한 Return이다. 다음과 같은 데이터를 얻었다고 가정한다.

| Episode | 최초 State | 최초 Action | Return |
|---|---|---|---|
| 1 | $s$ | A | 10 |
| 2 | $s$ | A | -5 |
| 3 | $s$ | A | 10 |
| 4 | $s$ | B | 10 |
| 5 | $s$ | B | 8 |
| 6 | $s$ | B | 6 |

첫 행동 이후에는 `모두 동일한 Policy`를 따랐다고 가정한다. Action A의 표본평균은 $(10-5+10)/3=5$, Action B의 표본평균은 $(10+8+6)/3=8$이다.

![](images/img-009.png){: w="602" }

일반화하면 다음과 같다.

$$
\hat Q^\pi(s,a)=
\frac{1}{N(s,a)}
\sum_{i=1}^{N(s,a)}G_t^{(i)}
$$

여기서 $N(s,a)$는 해당 State에서 해당 Action을 선택한 경험의 개수이다.

이것도 Monte Carlo 방식의 가치 추정이다. 이 표본평균은 참 Q-Value 자체가 아니라 수집한 경험으로 얻은 추정값이다.

> 중요한 것은 환경의 정확한 Transition Probability를 모르더라도 경험을 통해 Q-Value를 추정할 수 있다는 사실이다.
{: .callout .callout-pink data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 9. Q-Function은 어떻게 구현하는가?

---

#### 9.1 Q-Table

State Value Table에는 각 State에 대한 가치가 하나씩 있었다.

하지만 Q-Table에는 각각의 State에 대해 가능한 Action들의 가치가 모두 저장된다.

![](images/img-010.png){: w="564" }

State가 $N$개, Action이 $M$개라면 다음과 같다.

$$
V\in\mathbb R^N
$$

$$
Q\in\mathbb R^{N\times M}
$$

나중에 우리가 직접 구현할 Q-Learning이 이러한 Q-Table을 이용하는 대표적인 알고리즘이다.

#### 9.2 Q-Network

State나 Action의 개수가 많아지면 테이블을 만드는 것이 어려워진다. 따라서 Neural Network를 이용하여 Q-Function을 근사할 수 있다.

![](images/img-011.png){: w="561" }

![](images/img-012.png){: w="560" }

<div class="notion-gap" style="--gap: 2"></div>

### 10. Policy Network, Value Network, Q-Network의 차이

---

지금까지 등장한 세 가지 신경망의 역할을 구분하면 다음과 같다.

![](images/img-013.png){: w="570" }

| 구분 | Policy | State Value | Action Value |
|---|---|---|---|
| 함수 | $\pi\_\theta(a\mid s)$ | $V\_\phi(s)$ | $Q\_\phi(s,a)$ |
| 목적 | 행동 결정 | 상태 평가 | 행동 평가 |
| 대표 사용 알고리즘 | PPO, SAC | PPO | DQN, SAC, TD3 |

그런데 여기서 한 가지 궁금증이 생길 수 있다.

> **Q-Network가 각 행동의 가치를 모두 알고 있다면 굳이 별도의 `Policy Network`가 필요한가?**

이산적인 Action에서는 활용 단계의 행동을 다음과 같이 결정할 수 있다.

$$
a_t\in\arg\max_a Q(s_t,a)
$$

Q-Value가 가장 큰 Action을 선택하는 것이다.

이러한 방식에서는 Q-Function으로부터 Policy를 만들어 낼 수 있기 때문에 별도의 Policy Network가 반드시 필요하지 않다.

반면 연속적인 Action에서는 가능한 행동을 하나씩 나열할 수 없고 Q에 대한 최대화 자체도 어려울 수 있다. 그래서 좋은 행동을 출력하는 별도의 Actor를 학습하여 최대화를 돕는 방식도 있다. 다만 연속 Action이라고 항상 별도의 Policy Network가 필수인 것은 아니다.

이 차이가 이후에 배울 Value-based Method와 Policy-based Method, Actor-Critic Method의 출발점이다.

<div class="notion-gap" style="--gap: 1"></div>

### 11. 오늘의 핵심 정리

---

![](images/img-014.png){: w="569" }

![](images/img-015.png){: w="566" }

<div class="notion-gap" style="--gap: 2"></div>

### 12. 심화 질문 - 현재 정책의 평균보다 얼마나 좋은 행동인가?

---

어떤 State에서 같은 Policy $\pi$에 대해 다음과 같은 값을 얻었다고 가정한다.

$$
V^\pi(s)=7
$$

$$
\begin{aligned}
Q^\pi(s,a_A)&=9\\
Q^\pi(s,a_B)&=7\\
Q^\pi(s,a_C)&=3
\end{aligned}
$$

현재 Policy를 따를 때의 기대 Return과 비교하면 A는 2점 더 좋고, B는 동일하며, C는 4점 더 나쁘다고 해석할 수 있는가?

그렇다면 Policy를 학습할 때 Q-Value 자체보다, 현재 State의 Value와 Q-Value의 차이를 활용하면 어떤 장점이 있는가?

이 차이를 **Advantage Function(이점 함수)**이라고 한다.

$$
\boxed{A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)}
$$

그러니까 현재 Policy를 따랐을 때의 평균적인 기대 성과를 기준으로, 특정 Action을 먼저 선택하는 것이 얼마나 더 좋은지 나타내는 값이다.

$$
\begin{aligned}
A^\pi(s,a_A)&=9-7=+2\\
A^\pi(s,a_B)&=7-7=0\\
A^\pi(s,a_C)&=3-7=-4
\end{aligned}
$$

![](images/img-016.png){: w="563" }

#### 그런데 왜 굳이 V를 빼는가?

그냥 Q-Value를 가지고 Policy를 학습하면 안 되는가? 이를 이해하기 위해 서로 다른 두 로봇 상황을 비교한다.

![](images/img-017.png){: w="596" }

상황 A에서는 Q가 80이지만 현재 Policy로 평균 90을 기대할 수 있으므로, 그 상태의 평균보다 10점 낮은 행동이다.

$$
A^\pi(s_A,a)=80-90=-10
$$

반면 상황 B에서는 Q가 -5이지만 현재 Policy로 평균 -20을 기대하는 상태이므로, 그 상태의 평균보다 15점 높은 행동이다.

$$
A^\pi(s_B,a)=-5-(-20)=+15
$$

결국 Q의 절댓값이나 부호만으로는 그 행동이 **현재 상황에서 평균보다 좋은 선택이었는지**를 바로 판단하기 어렵다. $V^\pi(s)$를 기준점(Baseline)으로 사용하면 이 상대적인 가치를 볼 수 있다.

정확한 V와 Q를 사용하면, 현재 Policy의 선택 확률로 가중 평균한 Advantage는 0이다.

$$
\sum_a\pi(a\mid s)A^\pi(s,a)
=V^\pi(s)-V^\pi(s)=0
$$

그러니까 현재 Policy의 평균을 0으로 두고, 그보다 좋은 행동은 양수, 나쁜 행동은 음수로 표현하는 것이다.

Q를 이용한 Policy Gradient 학습도 가능하다. 다만 행동에 의존하지 않는 상태별 Baseline을 적절히 빼면, 정책 경사의 기댓값을 바꾸지 않으면서 표본으로 추정하는 학습 신호의 분산을 줄일 수 있다. 단순히 V를 뺐다는 이유만으로 모든 학습이 항상 안정되는 것은 아니며, 자세한 원리는 이후 Policy Gradient에서 다룬다.

#### 12.3 전체 개념 연결하기

| 개념 | 수식 | 의미 |
|---|---|---|
| Reward | $r\_{t+1}$ | 한 번의 행동으로 받은 보상 |
| Return | $G\_t$ | 한 경험에서 얻은 미래 할인 누적 보상 |
| State Value | $V^\pi(s)$ | 현재 상태에서 Policy $\pi$를 따를 때의 기대 할인 누적 보상 |
| Action Value | $Q^\pi(s,a)$ | 현재 행동 $a$를 먼저 선택한 뒤 Policy $\pi$를 따를 때의 기대 할인 누적 보상 |
| Advantage | $A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)$ | 현재 Policy의 평균 대비 행동의 상대적 가치 |

![](images/img-018.png){: w="562" }

**참고 자료**

- [OpenAI Spinning Up — Value Functions](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html#value-functions)
- [OpenAI Spinning Up — 강화학습 알고리즘의 구분](https://spinningup.openai.com/en/latest/spinningup/rl_intro2.html)
- [OpenAI Spinning Up — Policy Gradient의 Baseline과 Advantage](https://spinningup.openai.com/en/latest/spinningup/rl_intro3.html#baselines-in-policy-gradients)
