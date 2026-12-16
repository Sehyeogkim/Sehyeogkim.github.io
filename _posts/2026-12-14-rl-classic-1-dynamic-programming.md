---
layout: post
title: "고전 강화학습 (1) - Dynamic Programming"
date: 2026-12-14 19:50:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, dynamic-programming, bellman-equation, full-backup, curse-of-dimensionality]
description: "Part 3의 첫 Chapter. Dynamic Programming의 두 핵심 성질(Optimal Substructure, Overlapping Subproblems)을 정리하고, 간단한 로봇 예제로 V*와 Q*를 직접 역산해 본다. 순환 환경에서의 반복 갱신, DP가 환경 모델을 전제로 한다는 점, Full Backup과 Sample Backup의 차이, Prediction과 Control, 그리고 차원의 저주까지 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-classic-1-dynamic-programming/
media_subpath: /blog/robotics/reinforcement-learning/rl-classic-1-dynamic-programming/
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

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 17. Dynamic Programming (동적 계획법)

---

지금까지 Part 1에서는 강화학습의 기본 개념을, Part 2에서는 강화학습 문제를 수학적으로 정의하는 방법을 배웠다.

> 이제부터는 **실제로 강화학습 문제를 어떻게 해결하는가**를 배우기 시작한다.
{: .callout .callout-yellow data-icon="💡" }

첫 번째 방법이 Dynamic Programming(DP)이다. 사실 우리가 지난 두 Chapter에서 Bellman Equation을 반복적으로 계산했던 것이 이미 Dynamic Programming의 기본적인 형태였다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. Dynamic Programming이란 무엇인가?

---

Dynamic Programming은 강화학습만을 위해 만들어진 알고리즘이 아니다. 복잡한 수학적 문제를 해결하기 위한 일반적인 계산 방법이다.

핵심 아이디어는 아주 단순하다.

> **복잡한 문제를 작은 문제들로 분해하고, 이미 해결한 작은 문제의 결과를 저장하여 재활용한다.**
{: .callout .callout-yellow data-icon="💡" }

예를 들어 로봇이 출발점 A에서 목표 지점 E까지 이동한다고 가정한다.

![](images/img-001.png){: w="638" }

가능한 경로는 두 가지이다.

- A → B → D → E
- A → C → D → E

두 경로 모두 D에서 E로 이동하는 부분이 존재한다.

> 그렇다면 D에서 E로 이동하는 최적의 방법을 한 번만 계산하고 저장해 놓으면, 두 경로를 평가할 때 그 결과를 재사용할 수 있다.
{: .callout .callout-yellow data-icon="💡" }

굳이 동일한 문제를 두 번 계산할 필요가 없는 것이다.

이것이 Dynamic Programming의 가장 기본적인 발상이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Dynamic Programming이 성립하는 두 가지 핵심 성질

---

#### 2.1 Optimal Substructure (최적 부분 구조)

전체 문제의 최적해를 작은 부분 문제들의 최적해를 이용해 구성할 수 있다는 성질이다.

예를 들어 로봇이 다음 작업을 수행한다고 가정한다.

![](images/img-002.png){: w="672" }

각 단계에서 이후의 결과까지 고려한 최적의 의사결정을 내릴 수 있다면, 전체 문제의 최적해를 구성할 수 있다. 다만 각 `Subtask`를 독립적으로 최적화하면 전체 작업도 반드시 최적이라는 뜻은 아니다.

> 예를 들어 사과를 가장 빠르게 잡는 방법이 이후 운반 단계에서는 불안정한 Grasp를 만들어 낼 수도 있다.

> 그래서 `Bellman Equation`에서는 즉각적인 `Reward`뿐만 아니라 이후 `State`의 `Value`까지 고려하는 것이다.
{: .callout .callout-orange data-icon="💡" }

이것이 **Bellman's Principle of Optimality(벨만의 최적성 원리)**와 연결된다.

<div class="notion-gap" style="--gap: 1"></div>

#### 2.2 Overlapping Subproblems (중복 부분 문제)

서로 다른 경로에서 동일한 부분 문제가 반복적으로 등장한다는 성질이다.

![](images/img-003.png){: w="562" }

![](images/img-004.png){: w="560" }

강화학습에서는 서로 다른 Trajectory가 동일한 State에 도달할 수 있다.

> 그리고 그 State가 `Markov Property`를 만족하고 이후 동일한 시간불변 Policy를 따른다면, 어떤 과거 경로를 거쳐 왔는지와 관계없이 동일한 미래 가치 함수를 사용할 수 있다. 최적 제어에서는 같은 State 이후의 최적 가치도 재사용할 수 있다. 이때 환경의 전이·보상 규칙과 할인율도 같아야 한다.
{: .callout .callout-yellow data-icon="💡" }

따라서 Chapter 9에서 배웠던 Markov Property가 Dynamic Programming에서도 중요해지는 것이다. 유한한 시간 제한 때문에 남은 시간에 따라 미래 가치가 달라진다면, 남은 시간도 State에 포함해야 한다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. 직접 Dynamic Programming으로 최적해를 구하기

---

> 여기서 **DP의 핵심 원리**와 **예제의 계산 순서**를 구분해야 한다. DP의 핵심은 문제를 State별 부분 문제로 나누고, Bellman 관계로 연결하여 이미 계산한 Value를 재사용하는 것이다.
>
> 아래 예제에서 역순으로 계산하는 이유는 재사용할 미래의 Value를 먼저 구해야 하기 때문이다. $V^\*(D)$를 알아야 $V^\*(B)$와 $V^\*(C)$를 계산할 수 있고, 그 값을 알아야 $V^\*(A)$를 계산할 수 있다. 그래서 값이 정해진 Terminal부터 시작하며, 한 번 구한 $V^\*(D)$는 B와 C 양쪽의 계산에 재사용한다.
>
> 즉, **가치 재사용은 DP의 원리이고, 역순 계산은 이 예제의 의존관계에 맞춘 계산 순서**이다. 순환이 있는 환경에서는 같은 원리로 저장한 Value를 반복 갱신한다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

아래 사진과 같은 로봇 환경을 가정해보자. 모든 전이는 결정론적이고, Agent는 State A에서 두 가지 경로를 선택할 수 있다. (할인율은 $\gamma=0.9$). 처음 경로 예시의 도착지 E를 여기서는 Terminal로 표시하며, 종료 이후 추가 보상은 없다.

> 종료 이후 보상이 없어 Terminal Value가 0인 상태에서 시작하여, State D → State B와 C → State A 순서로 역산한다.
{: .callout .callout-yellow data-icon="💡" }

![](images/img-005.png){: w="575" }

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-006.png){: w="570" }

<div class="notion-gap" style="--gap: 1"></div>

여기서 계산하는 것은 최적 가치 $V^\*$와 $Q^\*$이다. $a\_B$, $a\_C$는 각각 B와 C로 이동하는 행동을 뜻하고, 뒤에서부터 계산하면 다음과 같다.

$$
V^*(\mathrm{Terminal})=0,\qquad V^*(D)=10+0.9(0)=10
$$

$$
V^*(B)=-1+0.9(10)=8,\qquad V^*(C)=2+0.9(10)=11
$$

$$
Q^*(A,a_B)=4+0.9(8)=11.2,\qquad Q^*(A,a_C)=0+0.9(11)=9.9
$$

$$
V^*(A)=\max(11.2,9.9)=11.2
$$

따라서 최적 경로는 A→B→D→Terminal이다.

<div class="notion-gap" style="--gap: 1"></div>

여기서 흥미로운 점이 있다.

State C의 Value는 11이고, State B의 Value는 8이다. 그렇다고 A에서 C로 이동하는 것이 반드시 좋은 것은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

즉각적인 Reward까지 포함하면 B로 가는 Action의 Q가 더 높기 때문이다.

| A에서 선택하는 경로 | 계산된 Action Value |
|---|---|
| A → B | **11.2** |
| A → C | 9.9 |

이처럼 Dynamic Programming과 Bellman Equation을 결합하면 미래의 최적 가치를 재사용하면서 현재의 최적 행동을 결정할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 환경이 순환하는 경우에는 어떻게 하는가?

---

실제 강화학습 환경은 대부분 위의 예시처럼 단순하지 않다. 로봇이 헛손질하면 이전 State로 돌아갈 수도 있고, 동일한 State를 여러 번 방문할 수도 있기 때문.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-007.png){: w="702" }

이 경우에는 단순히 역순으로 한 번씩 계산하는 것으로 해결하기 어렵다.

그래서 Chapter 15와 16에서 배웠던 것처럼 모든 State의 Value를 초기화하고, Bellman Equation을 반복 적용하는 방법을 사용한다.

$$
V_0(s)\rightarrow V_1(s)\rightarrow
V_2(s)\rightarrow\cdots
$$

유한한 State와 Action, 유계 보상, 할인율 $0\le\gamma<1$인 표준 MDP에서는 정확한 모델과 적절한 Bellman 갱신을 반복 적용하여 해당 가치 함수로 수렴할 수 있다. 고정 정책의 기대 Bellman 갱신은 $V^\pi$를, 행동에 최댓값을 취하는 최적 Bellman 갱신은 $V^\*$를 계산한다.

이것 역시 Dynamic Programming이다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. Dynamic Programming을 사용하려면 무엇을 알아야 하는가?

---

이번 Chapter에서 가장 중요한 부분이다.

강화학습에서 사용하는 고전적인 Dynamic Programming은 **환경의 모델을 알고 있다는 것을 전제로 한다.**

$$
\mathcal M=(\mathcal S,\mathcal A,P,R,\gamma)
$$

| MDP 구성 요소 | 필요한 정보 |
|---|---|
| State Space | 가능한 모든 State |
| Action Space | 각 State에서 가능한 Action |
| Transition Probability | 행동에 따른 다음 상태의 확률 |
| Reward Function | 각 행동 및 상태 전이의 기대 보상 |
| Discount Factor | 미래 보상의 할인 계수 |

왜냐하면 다음과 같은 계산을 수행해야 하기 때문이다.

$$
V_{k+1}(s)=\sum_a\pi(a\mid s)
\sum_{s'}P(s'\mid s,a)
[R(s,a,s')+\gamma V_k(s')]
$$

위 식은 고정된 Policy에 대한 정책 평가 갱신이다. 최적 제어에서는 정책에 대한 평균 $\sum\_a\pi(a\mid s)$ 대신 각 Action의 기대값 중 최댓값 $\max\_a$를 취한다. 따라서 환경에서 가능한 결과들을 전이 확률로 평균 내야 한다.

그런데 실제 로봇에서는 정확한 전이 확률을 모르는 경우가 많다.

예를 들어 현재 카메라 영상에서 그리퍼를 2cm 움직이면 사과를 잡을 확률이 몇 %인지 미리 알기는 어렵다.

> 그래서 이후 Monte Carlo, TD Learning, Q-Learning과 같은 방법이 필요해지는 것이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. Dynamic Programming과 실제 경험 기반 학습의 차이

---

![](images/img-008.png){: w="712" }

여기서 다루는 고전적 표 형식 `DP`에서는 환경 모델을 사용하여 가능한 모든 다음 State를 전이 확률로 평균 내어 가치를 갱신한다. 이를 **`Full Backup`**이라고 한다. 한 상태의 가능한 결과를 모두 평균 낸다는 뜻이며, 모든 상태를 반드시 동시에 갱신해야 한다는 뜻은 아니다. 정책 평가에서는 Action도 정책의 선택 확률로 평균 내고, 최적 제어에서는 각 Action의 기댓값을 비교한다.

반면 TD Learning과 같은 `경험 기반 알고리즘`은 실제로 경험한 Transition을 이용해서 가치를 갱신할 수 있다. 이를 `Sample Backup`이라고 한다. 모든 Model-based 방법이 반드시 Full Backup을 수행하는 것은 아니며, 모델에서 표본을 생성해 계산하는 방법도 있다.

| 구분 | 고전적 DP | Model-free RL |
|---|---|---|
| 정확한 환경 모델 | 필요 | 불필요 |
| 전이 표본 데이터 | 필수 아님 | 필요: 온라인·기존 데이터·시뮬레이션 등 |
| 가치 계산 | 알려진 확률을 이용 | 경험을 통해 추정 |
| 대표 방법 | Policy Iteration, Value Iteration | TD, Q-Learning, PPO |
| 기본 접근 | Planning | Learning from Experience |

> 고전적 DP는 정확한 환경 모델이 주어진 상태에서 문제를 푸는 방법이다. 실제 로봇에서는 그런 모델을 확보하기 어려운 경우가 많다. 그런데도 강화학습 커리큘럼에서 DP를 먼저 공부하는 이유는, 이후 등장하는 알고리즘들이 `DP의 Bellman 갱신 원리를 실제 경험 기반의 계산으로 확장하기 때문`이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 7. Dynamic Programming의 두 가지 핵심 작업

---

DP를 강화학습에 활용할 때 크게 두 가지 문제를 해결할 수 있다.

(목적이 다른거임: 최적의 가치, 최적의 정책모델)

![](images/img-009.png){: w="644" }

Prediction은 현재 전략이 얼마나 좋은지 알아내는 과정이고, Control은 전략 자체를 개선하는 과정이다.

그리고 이를 해결하는 대표적인 `DP 알고리즘`은 다음 세 가지이다. (이후 챕터에서 다루어보자)

| 알고리즘 | 역할 | 학습 시점 |
|---|---|---|
| Policy Evaluation | 현재 Policy의 가치 계산 | Chapter 18 |
| Policy Iteration | 정책 평가와 개선을 반복 | Chapter 19 |
| Value Iteration | 최적 가치로 직접 수렴 | Chapter 19 |

![](images/img-010.png){: w="630" }

### 8. Dynamic Programming의 한계

---

그렇다면 이렇게 좋은 방법이 있는데 왜 현대 강화학습에서는 Neural Network까지 사용하는 것일까?

핵심적인 이유 중 하나는 State와 Action의 수가 너무 많아, 모든 값을 표에 저장하고 정확하게 계산하기 어렵다는 것이다.

예를 들어 7축 로봇의 관절 각도만 고려하더라도 각 관절의 각도를 10개 구간으로 나누면 다음과 같다.

$$
\lvert\mathcal S\rvert=10^7
$$

이미 1,000만 개의 State가 만들어진다.

여기에 관절 속도 7개도 각각 10개 구간으로 나누어 포함하면 14차원이 되고 다음과 같다.

$$
\lvert\mathcal S\rvert=10^{14}
$$

모든 조합을 단순하게 세면 100조 개의 State가 만들어진다.

물체의 위치, 속도, 접촉 정보, 카메라 이미지 같은 관측 입력까지 고려하면 모든 State를 개별적으로 저장하고 계산하는 것은 사실상 불가능하다.

> 이것이 이후 Part 4에서 배울 Function Approximation과 Deep Reinforcement Learning이 필요한 이유 중 하나이다. 다만 정확한 환경 모델을 알고 있는지와 가치를 어떤 함수로 표현하는지는 별개의 문제이다. Neural Network로 가치를 근사한다고 전이 모델을 자동으로 알게 되는 것은 아니며, 알려진 모델을 활용하는 근사 DP도 가능하다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 9. 오늘의 핵심 정리

---

| 개념 | 핵심 의미 |
|---|---|
| Dynamic Programming | 부분 문제의 결과를 저장하고 재사용하는 계산 방법 |
| Optimal Substructure | 부분 문제의 최적해를 활용하여 전체 최적해 구성 |
| Overlapping Subproblems | 동일한 부분 문제가 반복적으로 등장 |
| Bellman Equation | 현재 가치와 미래 가치의 재귀적 관계 |
| Full Backup | 가능한 모든 결과를 확률적으로 고려한 가치 갱신 |
| Prediction | 주어진 Policy의 가치 평가 |
| Control | 최적의 Policy 탐색 |
| Curse of Dimensionality | 차원이 증가하면서 계산량과 상태 공간이 폭발하는 현상 |

이번 Chapter의 핵심은 다음 문장이다.

**고전적 Dynamic Programming은 알려진 환경 모델과 Bellman Equation을 이용해, 이미 계산한 미래의 가치를 재사용하면서 전체 문제를 해결하는 방법이다.**

참고: [Barto, Dynamic Programming 강의 자료](https://people.cs.umass.edu/~barto/courses/cs687/Chapter%204.pdf)
