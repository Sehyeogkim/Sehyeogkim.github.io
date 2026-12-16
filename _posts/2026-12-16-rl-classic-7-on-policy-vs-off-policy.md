---
layout: post
title: "고전 강화학습 (7) - On-policy vs. Off-policy"
date: 2026-12-16 14:10:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, on-policy, off-policy, importance-sampling, sarsa, q-learning]
description: "Part 3 고전 강화학습의 마지막 Chapter. Behavior Policy와 Target Policy를 구분하고, SARSA와 Q-Learning으로 On-policy와 Off-policy의 정확한 정의를 정리한다. 다른 정책의 데이터를 쓸 때 생기는 분포 차이를 Importance Sampling으로 보정하는 원리와 Support 조건, 긴 Episode의 분산 문제, Physical AI 로봇 학습과의 연결까지 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-classic-7-on-policy-vs-off-policy/
media_subpath: /blog/robotics/reinforcement-learning/rl-classic-7-on-policy-vs-off-policy/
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
| **25** | **On-policy vs. Off-policy** |

## Chapter 25. On-policy vs. Off-policy

이번 챕터는 고전 강화학습의 마지막 Chapter이다.

앞서 배운 SARSA와 Q-Learning의 근본적인 차이를 이해하고, 앞으로 배울 DQN, PPO 등의 알고리즘을 구분할 수 있는 중요한 개념이다.

이번 Chapter의 목표는 다음과 같다.

- Behavior Policy와 Target Policy의 차이 이해
- On-policy와 Off-policy Learning의 정확한 정의
- 서로 다른 정책으로 수집한 데이터를 이용하여 학습할 수 있는 원리
- Importance Sampling의 기초 이해

### 1. On-policy와 Off-policy는 왜 등장했을까?

로봇을 학습시키는 두 가지 상황을 생각할 수 있다.

![](images/img-001.png){: w="720" }

두 번째 상황에서 중요한 질문이 발생한다.

> **내가 직접 수행하지 않은 행동의 경험**을 이용해서 나의 Policy를 학습할 수 있을까?

가능하다. 이것이 `Off-policy Reinforcement Learning`의 핵심적인 아이디어이다. 다만 정확한 구분 기준은 누가 데이터를 수집했느냐가 아니라, **데이터를 생성한 정책과 학습하려는 정책이 동일한가**에 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Behavior Policy와 Target Policy

먼저 두 가지 Policy를 정확하게 구분해야 한다.

- $b(a\mid s)$
  - Behavior Policy는 환경과 실제로 상호작용하고 데이터를 수집하는 정책이다.
- $\pi(a\mid s)$
  - Target Policy는 우리가 평가하거나 개선하고 싶은 정책이다.

![](images/img-002.png){: w="636" }

쉽게 말하면 다음과 같다.

- Behavior Policy: **어떤 행동을 실제로 수행하는가?**
- Target Policy: **어떤 행동 전략을 평가하고 학습하고 싶은가?**

이 둘이 동일할 수도 있고, 다를 수도 있다.

### 3. On-policy Learning

On-policy Learning은 데이터를 수집하는 정책과 평가·개선하려는 정책이 동일한 학습 방식이다.

$$
\boxed{b=\pi}
$$

![](images/img-003.png){: w="638" }

이전에 배운 SARSA가 대표적인 On-policy 알고리즘이다. 여기서 On-policy라는 말은 학습하는 동안 정책을 영구히 고정한다는 뜻이 아니다. 정책이 바뀌더라도 현재 경험을 수집하는 정책과 평가·개선하는 정책의 관계가 같은지를 보는 것이다.

#### 3.1 SARSA의 경우

$$
Q(s_t,a_t)\leftarrow Q(s_t,a_t)
+\alpha[
r_{t+1}+\gamma Q(s_{t+1},a_{t+1})
-Q(s_t,a_t)
]
$$

여기서 $a\_{t+1}$은 현재 정책에 의해 실제로 선택된 다음 행동이다.

따라서 SARSA는 현재 사용 중인 정책을 계속 따른다면 얼마나 높은 누적 보상을 받을 것인지를 학습한다.

만약 현재 정책이 $\epsilon$-greedy라면 Exploration까지 포함한 정책의 가치를 학습하는 것이다.

### 4. Off-policy Learning

Off-policy Learning은 데이터를 생성하는 정책과 학습하고자 하는 정책이 서로 다를 수 있는 학습 방식이다.

$$
\boxed{b\ne\pi\text{인 데이터로도 학습 가능}}
$$

![](images/img-004.png){: w="669" }

Off-policy는 두 정책이 매 순간 반드시 달라야 한다는 뜻이 아니라, 다른 정책에서 수집한 경험으로도 학습할 수 있다는 뜻이다.

Off-policy의 대표적인 예시가 바로 Chapter 24에서 배운 Q-Learning이다.

$$
Q(s_t,a_t)\leftarrow Q(s_t,a_t)
+\alpha[
r_{t+1}+
\gamma\max_{a'}Q(s_{t+1},a')
-Q(s_t,a_t)
]
$$

Q-Learning에서는 실제 행동을 선택할 때 $\epsilon$-greedy를 사용하더라도, 미래의 행동은 최선의 행동을 선택한다고 가정하여 가치를 학습한다.

즉,

$$
b=\epsilon\text{-greedy policy}
$$

$$
\pi=\text{greedy policy}
$$

이기 때문에 Off-policy 알고리즘인 것이다.

<div class="notion-gap" style="--gap: 1"></div>

결국 두 알고리즘의 차이는 다음과 같이 정리할 수 있다.

- SARSA: **지금 사용하고 있는 행동 전략의 가치**를 학습한다.
- Q-Learning: **최적의 행동 전략을 따른다면 얻을 수 있는 가치**를 학습한다.

두 알고리즘 모두 경험을 기반으로 학습하지만, 미래에 어떤 정책을 따른다고 가정하느냐가 다른 것이다.

### 5. 다른 정책의 데이터를 사용하는 것이 왜 문제가 될까?

여기서 수학적으로 중요한 문제가 발생한다. 동일한 State s에서 두 가지 행동이 가능하고, 행동에 따른 Reward가 다음과 같다고 가정한다. 표의 b와 π는 이 예시에서 정한 실제 행동 선택 확률이다.

| 행동 | Reward | $b(a\mid s)$ | $\pi(a\mid s)$ |
|---|---|---|---|
| A | 10 | 0.2 | 0.8 |
| B | −5 | 0.8 | 0.2 |

Behavior Policy와 Target Policy의 기대 보상은 서로 다르다.

$$
\mathbb E_b[R\mid S=s]=0.2(10)+0.8(-5)=-2
$$

$$
\mathbb E_\pi[R\mid S=s]=0.8(10)+0.2(-5)=7
$$

그러니까 Behavior Policy가 수집한 보상을 단순히 평균 내면 Target Policy의 기대 보상 7이 아니라 Behavior Policy의 기대 보상 -2를 추정하게 된다. 이처럼 행동 선택 분포가 다른 문제를 보정하는 대표적인 방법이 **Importance Sampling**이다.

### 6. Importance Sampling

#### 6.1 비율과 직관

Importance Sampling은 Behavior Policy에서 수집한 경험에 가중치를 부여하여 Target Policy의 기댓값을 추정하는 방법이다. 비율은 다음과 같다.

$$
\boxed{\rho_t=\frac{\pi(a_t\mid s_t)}{b(a_t\mid s_t)}}
$$

데이터를 만든 정책의 행동 확률을 분모에, 평가하고 싶은 정책의 행동 확률을 분자에 넣는다. 이때 b는 현재 바뀐 정책이 아니라 해당 데이터를 수집했을 당시의 Behavior Policy이다. 실제 비율을 계산하려면 이 행동 확률을 알거나 추정할 수 있어야 한다.

- $\rho>1$: Target Policy에서 더 자주 선택하는 행동이므로 가중치를 키운다.
- $\rho=1$: 두 정책의 행동 확률이 같으므로 가중치를 유지한다.
- $\rho<1$: Target Policy에서 덜 선택하는 행동이므로 가중치를 줄인다.

단, Target Policy가 선택할 수 있는 행동은 Behavior Policy에서도 선택될 가능성이 있어야 한다.

$$
\pi(a\mid s)>0\quad\Longrightarrow\quad b(a\mid s)>0
$$

이것이 필요한 Support 조건이다. Behavior Policy에서 전혀 나타날 수 없는 행동의 결과를 가중치만으로 만들어 낼 수는 없다.

#### 6.2 실제 계산

앞의 예시에서 두 행동의 비율은 다음과 같다.

$$
\rho_A=\frac{0.8}{0.2}=4,\qquad\rho_B=\frac{0.2}{0.8}=0.25
$$

Behavior Policy의 분포에서 가중 보상의 기댓값을 계산하면 다음과 같다.

$$
\begin{aligned}
\mathbb E_b[\rho R\mid S=s]
&=0.2(4)(10)+0.8(0.25)(-5)\\
&=8-1=7.
\end{aligned}
$$

정확한 확률을 사용한 이 계산은 Target Policy의 기대 보상과 일치한다. 실제로 b에서 뽑은 N개 표본으로 계산하는 $\frac1N\sum\_{i=1}^N\rho\_iR\_i$는 그 기댓값의 추정치이다. 유한한 표본평균이 매번 정확히 7이 된다는 뜻은 아니다. 확률을 데이터의 빈도로 추정하는 경우에는 그 확률 추정 오차도 구분해야 한다.

#### 6.3 수학적으로 성립하는 이유

현재 State s를 고정하고, 행동에 따른 값 f(a)를 평가한다고 가정한다. Target Policy의 기댓값을 전개한 뒤 Behavior Policy의 확률을 곱하고 나누면 다음과 같다.

$$
\begin{aligned}
\mathbb E_\pi[f(A)\mid S=s]
&=\sum_a\pi(a\mid s)f(a)\\
&=\sum_{a:b(a\mid s)>0}b(a\mid s)\frac{\pi(a\mid s)}{b(a\mid s)}f(a)\\
&=\mathbb E_b\left[\frac{\pi(A\mid s)}{b(A\mid s)}f(A)\mid S=s\right].
\end{aligned}
$$

위 Support 조건 때문에 Target Policy의 확률이 양수인 행동을 빠뜨리지 않으면서 이 변형을 할 수 있다. 따라서 다른 행동 분포에서 얻은 표본으로도 원하는 기댓값을 추정할 수 있는 것이다. 이 식은 현재 State s를 고정한 행동 분포의 보정이며, 임의의 데이터셋에서 State가 나타나는 분포까지 자동으로 보정하는 식은 아니다. 위 Reward 예시에서는 f(a)가 행동별 보상이며, 보상이 확률적이라면 같은 환경에서의 조건부 기대 보상으로 이해할 수 있다.

여기서 모든 Off-policy 알고리즘이 반드시 이런 Importance Sampling 비율을 곱해야 한다는 뜻은 아니다. 예를 들어 앞에서 배운 표 형식 Q-Learning은 최적 Bellman Target을 사용하여 다른 방식으로 학습한다.

### 7. 여러 행동으로 구성된 Episode에서는 어떻게 될까?

지금까지는 행동 하나로 끝나는 환경을 가정했지만, 실제 로봇 작업에는 여러 개의 Timestep이 존재한다.

Behavior Policy가 다음과 같은 Trajectory를 수집했다고 가정한다.

$$
\tau=(s_0,a_0,s_1,a_1,\ldots,s_T)
$$

이 Trajectory 전체의 확률 차이를 보정하려면 각 Timestep의 Importance Sampling Ratio를 곱하는 방식으로 보정할 수 있다.

$$
\boxed{
\rho_{0:T-1}
=
\prod_{t=0}^{T-1}
\frac{\pi(a_t\mid s_t)}{b(a_t\mid s_t)}
}
$$

예를 들어 세 개의 행동으로 구성된 Episode가 있다면,

| Timestep | Behavior 확률 | Target 확률 | Ratio |
|---|---|---|---|
| 0 | 0.4 | 0.8 | 2 |
| 1 | 0.2 | 0.6 | 3 |
| 2 | 0.5 | 0.5 | 1 |

전체 가중치는 다음과 같다.

$$
\rho_{0:2}=2\times3\times1=6
$$

그리고 이 가중치를 Episode의 Return에 적용할 수 있다.

$$
\mathbb E_\pi[G_0]
=
\mathbb E_b[\rho_{0:T-1}G_0]
$$

이는 두 정책이 동일한 초기 상태 분포와 환경 전이 및 보상 생성 규칙을 사용하고, 필요한 Trajectory가 Behavior Policy에서 발생할 수 있다는 조건에서 성립한다.

#### 7.1 긴 Episode에서의 가중치 문제

Episode가 길어지면 Ratio를 계속 곱하기 때문에 가중치가 지나치게 커지거나 작아질 수 있다. 일부 경험에 큰 가중치가 몰리면 추정값의 분산이 커져, 표본을 조금 바꿨을 뿐인데 결과가 크게 달라질 수 있다. 따라서 수학적으로 올바른 보정식이라는 사실과 적은 데이터로 안정적으로 추정할 수 있다는 사실은 구분해야 한다.

### 8. On-policy와 Off-policy의 장단점

| 구분 | On-policy | Off-policy |
|---|---|---|
| Behavior Policy | Target Policy와 동일 | Target Policy와 다를 수 있음 |
| 과거 데이터 재사용 | 상대적으로 제한적 | 상대적으로 용이 |
| 다른 정책의 경험 활용 | 일반적으로 직접 활용하기 어려움 | 활용 가능 |
| Sample Efficiency | 상대적으로 낮을 수 있음 | 상대적으로 높을 수 있음 |
| 분포 차이 문제 | 상대적으로 작음 | 고려해야 함 |
| 학습 안정성 | 상대적으로 관리하기 쉬움 | 알고리즘에 따라 불안정할 수 있음 |
| 대표 알고리즘 | SARSA | Q-Learning |

여기서 Sample Efficiency란 일정한 성능을 달성하기 위해 얼마나 많은 환경 상호작용이 필요한지를 의미한다.

Off-policy는 이미 수집했던 데이터를 다시 학습에 사용할 수 있으므로 Sample Efficiency 측면에서 유리할 수 있다.

하지만 Off-policy라고 해서 무조건 더 좋은 성능을 달성하는 것은 아니다. 데이터의 품질과 다양성, 정책 사이의 분포 차이도 매우 중요하다.

### 9. Physical AI 및 로봇 학습과 연결

이제 연구 중인 로봇 학습과 연결할 수 있다.

다양한 방식으로 로봇 데이터를 수집할 수 있다.

![](images/img-005.png){: w="722" }

그림은 조건이 맞는 경험을 활용할 수 있다는 예시이다. 시뮬레이터와 실제 환경의 Dynamics가 다르면, 정책의 행동 확률 비율만으로 그 환경 차이까지 자동으로 보정되는 것은 아니다.

특히 Physical AI에서는 실제 로봇을 움직이며 데이터를 얻는 비용이 크기 때문에 기존 경험을 재사용할 수 있다는 것이 굉장히 중요한 특징이다.

다만 여기서 Behavior Cloning과 Off-policy RL은 구분해야 한다.

- **Behavior Cloning:** 기존 데이터의 행동을 모방하도록 학습한다.
- **Off-policy RL:** 기존 경험을 이용하여 기대 누적 보상이 높아지도록 정책을 평가하거나 개선한다.

단순히 다른 사람이 수집한 데이터를 사용하는 것만으로 Off-policy RL이 되는 것은 아니다.

또한 Reward Model의 역할과 On-policy/Off-policy 여부도 별개의 문제이다.

예를 들어 Reward Model이 작업 진행률 점수 $p\_t$를 예측한다면, 보상을 다음과 같이 설계할 수 있다.

$$
r_{t+1}=p_{t+1}-p_t
$$

여기서 $p\_t$는 작업 진행률 점수이며 환경의 전이 확률 P와 다르다. 이런 보상을 사용하더라도, 어떤 정책으로 수집한 데이터로 어떤 정책을 평가·학습하는지에 따라 On-policy와 Off-policy를 구분한다. 이는 보상 설계의 가상 사례이며, 진행률 추정의 정확도나 실제 로봇의 학습 효과가 검증되었다는 뜻은 아니다.

### 10. 이번 챕터 핵심 요약

![](images/img-006.png){: w="730" }

그림의 $b\ne\pi$는 Off-policy의 전형적인 예시이며, 해당 알고리즘이 $b=\pi$인 경험을 사용할 수 없다는 뜻은 아니다.

데이터를 만드는 정책이 Behavior Policy이고, 평가·개선하려는 정책이 Target Policy이다.

On-policy와 Off-policy는 두 정책의 관계를 구분하며, 데이터를 수집한 사람이 누구인지만으로 결정되지 않는다.

Importance Sampling은 Support 조건 아래 분포 차이를 가중치로 보정하는 한 가지 방법이다.

참고: [Sutton & Barto, Reinforcement Learning: An Introduction, 2판 §5.5–5.6, §6.5](https://web.stanford.edu/class/psych209/Readings/SuttonBartoIPRLBook2ndEd.pdf).
