---
layout: post
title: "강화학습 수학 개념 (3) - Discount Factor, Recursive Return, Effective Horizon"
date: 2026-12-14 12:15:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, discount-factor, return, effective-horizon, credit-assignment]
description: "Chapter 12. 할인율 γ가 미래 보상의 비중을 어떻게 조절하는지, Return의 재귀식 G_t = r_{t+1} + γG_{t+1}, 할인하는 세 가지 이유(빠른 보상 선호, 유한한 Return, Bellman 수축), Effective Horizon 1/(1-γ), 그리고 할인율과 Failure Recovery·Credit Assignment의 관계를 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-math-3-discount-factor/
media_subpath: /blog/robotics/reinforcement-learning/rl-math-3-discount-factor/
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

## Chapter 12. Discount Factor (할인율)

---

지금까지 우리는 강화학습의 목적이 `Expected Return`을 최대화하는 `Policy`를 찾는 것이라고 배웠다.

그런데 `Return`을 계산할 때 우리가 직접 설정하는 중요한 `Hyperparameter`가 하나 있었다.

바로 **Discount Factor $\gamma$**이다.

이번 Chapter에서는 할인율이 미래 보상의 비중을 조절하여 Agent가 얼마나 먼 미래까지 중요하게 생각할지 결정하는 변수라는 점을 살펴본다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. Discount Factor의 직관적인 이해

---

누군가 두 가지 선택지를 제공했다고 가정한다. 나는 어떤 선택을 할 것인가?

![](images/img-001.png){: w="749" }

금액 자체는 동일하지만 지금 받는 것에 더 높은 가치를 둘 수 있다. 이 경우 A를 선택할 것이다.

그러니까 **같은 보상이라도 언제 받는지에 따라 현재의 평가가 달라지는 것**이다.

강화학습에서도 미래에 받을 Reward를 현재 시점에서 얼마나 중요하게 평가할지 정할 수 있다.

그때 사용하는 것이 `Discount Factor`이다.

| Discount Factor | 의미 |
|---|---|
| 0 | 즉각적인 보상만 고려 |
| 0.5 | 미래 보상의 중요도가 빠르게 감소 |
| 0.9 | 미래 보상도 상당히 고려 |
| 0.99 | 더 먼 미래까지 고려 |
| 1.0 | 미래 보상을 할인하지 않음 |

### 2. Discount Factor의 수학적 정의

---

Chapter 4에서 배웠던 Return을 다시 살펴본다.

보상을 할인하지 않으면 다음과 같다.

$$
G_t=r_{t+1}+r_{t+2}+r_{t+3}+\cdots
$$

할인율을 적용하면 다음과 같다.

$$
\boxed{
G_t=r_{t+1}+\gamma r_{t+2}
+\gamma^2r_{t+3}+\cdots
}
$$

에피소드가 시점 $T$에 종료되는 경우 이를 일반화하면 다음과 같다. 종료 이후 추가 보상이 없다면 $G\_T=0$이다.

$$
G_t=\sum_{k=0}^{T-t-1}\gamma^k r_{t+k+1}
$$

여기서 중요한 것은 미래로 한 단계 이동할 때마다 $\gamma$가 한 번씩 추가로 곱해진다는 것이다. 현재 행동 $a\_t$의 결과로 바로 받는 $r\_{t+1}$에는 가중치 1이 붙고, 그다음 보상부터 $\gamma$, $\gamma^2$ 순서로 반영된다. 따라서 $\gamma=0$이면 바로 다음에 받는 $r\_{t+1}$만 고려한다.

<div class="notion-gap" style="--gap: 1"></div>

#### 2.1 Recursive Return: Return의 재귀적 표현

여기서 Return을 한 단계씩 나누어 보면 중요한 관계가 나타난다. 다음 시점의 Return은 다음과 같다.

$$
G_{t+1}=r_{t+2}+\gamma r_{t+3}+\gamma^2r_{t+4}+\cdots
$$

현재 시점의 Return에서 첫 번째 보상을 따로 빼고, 나머지 항에서 $\gamma$를 묶으면 다음과 같다.

$$
\begin{aligned}
G_t
&=r_{t+1}+\gamma r_{t+2}+\gamma^2r_{t+3}+\cdots\\
&=r_{t+1}+\gamma\left(r_{t+2}+\gamma r_{t+3}+\cdots\right)\\
&=r_{t+1}+\gamma G_{t+1}
\end{aligned}
$$

$$
\boxed{G_t=r_{t+1}+\gamma G_{t+1}}
$$

그러니까 현재의 Return은 **지금 행동의 결과로 받는 보상 + 다음 시점부터의 Return을 한 번 할인한 값**이다. 이것을 Return의 재귀적 표현이라고 한다. 같은 누적 보상을 한 단계씩 나누어 표현한 것이다.

에피소드 종료 이후 추가 보상이 없다면 $G\_T=0$에서 출발하여 $G\_{T-1}$, $G\_{T-2}$ 순서로 거꾸로 계산할 수 있다. 다만 실제 $G\_{t+1}$을 아직 모른다면, 이 식만으로 현재의 실제 Return을 미리 알 수 있는 것은 아니다.

이후 Value Function을 배울 때 이 관계에 조건부 기댓값을 적용하면 Bellman Equation으로 이어진다. 따라서 이 재귀식은 이후 내용을 이해하는 중요한 연결 고리이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. 할인율에 따라 미래의 중요도가 얼마나 달라지는가?

---

여기서 0.9와 0.99의 차이가 얼마나 큰지 확인할 수 있다.

![](images/img-002.png){: w="621" }

그림의 $k$는 보상이 추가로 지연되는 단계 수이다. $k=0$은 현재 행동의 결과로 바로 받는 $r\_{t+1}$이며, 10점 보상이 $k$단계 늦어지면 $10\gamma^k$로 반영된다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 그런데 왜 굳이 미래 보상을 할인하는가?

> 크게 세 가지 이유가 있다.

![](images/img-003.png){: w="820" }

_할인율을 사용하는 세 가지 이유: (a) 같은 양의 보상을 더 빨리 받는 선택 선호, (b) 유계 보상에서 할인된 Return의 유한성, (c) 정확한 Bellman 갱신의 수축 성질. · AI 생성 도식_

#### 4.1 더 빠르게 보상을 얻는 행동을 선호하도록 만들기 위해

---

같은 양의 최종 보상 10을 현재 행동 직후에 받는 경우와, 그보다 두 단계 늦게 받는 경우를 비교한다. $\gamma=0.9$라면 바로 받는 보상은 10으로 반영되지만, 두 단계 늦게 받는 보상은 $10\gamma^2=10\times0.9^2=8.1$로 반영된다. 그러니까 다른 조건이 같다면 같은 양의 양수 보상을 더 빨리 얻는 행동을 선호하게 되는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

#### 4.2 무한히 지속되는 문제에서 Return을 유한하게 만들기 위해

이것은 할인율을 사용하는 중요한 수학적 이유이다. 보상이 $|r\_t|\le R\_{\max}$로 제한되고 $0\le\gamma<1$이면, 무한히 이어지는 문제에서도 다음이 성립한다.

$$
|G_t|\le\sum_{k=0}^{\infty}\gamma^k R_{\max}=\frac{R_{\max}}{1-\gamma}
$$

즉, 보상이 무한히 누적되더라도 할인된 Return의 크기는 유한하게 제한된다. 반면 종료 시점이 유한하고 보상이 유한한 에피소드라면 $\gamma=1$로도 Return을 계산할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

#### 4.3 수학적 계산과 학습을 안정적으로 만들기 위해

할인율이 1보다 작으면 멀리 있는 미래 보상의 영향력이 점점 작아진다.

이후 배우게 될 Bellman 연산자는 $0\le\gamma<1$에서 수축 성질을 가진다. 두 가치 함수를 각각 갱신했을 때, 결과 사이의 최대 차이가 갱신 전 차이의 $\gamma$배 이하가 된다는 것이다. 이것이 정확한 기댓값 계산에 기반한 표 형식(Tabular)의 가치 반복(Value Iteration) 등이 수렴하는 중요한 수학적 근거가 된다.

다만 이 성질을 일반적인 Neural Network 학습의 안정성으로 바로 연결할 수는 없다. 함수 근사와 샘플링, 파라미터 최적화가 추가되므로 할인율이 작다고 모든 강화학습 알고리즘이 무조건 안정적으로 학습되는 것은 아니다. 자세한 수렴 원리는 Chapter 15와 19에서 다룬다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. Effective Horizon (유효 시간 범위)

---

그렇다면 할인율이 0.99인 Agent가 중요하게 고려하는 미래의 시간 범위가 어느 정도인지 살펴볼 필요가 있다.

이를 직관적으로 설명할 때 다음 근사적 척도를 자주 사용한다.

$$
\boxed{H_{\text{eff}}\approx\frac{1}{1-\gamma}}
$$

(이 근사식은 $0\le\gamma<1$에서 사용하며, $\gamma=1$에서는 유한한 시간 범위를 제공하지 않는다.)

이를 `Effective Horizon`이라고 한다. 이 척도는 할인 가중치의 합 $\sum\_{k=0}^{\infty}\gamma^k=1/(1-\gamma)$에서 나온다. 그러니까 그 시점까지만 보고 이후 보상을 버린다는 뜻이 아니다. $\gamma=0.99$이면 $H\_{\mathrm{eff}}\approx100$이지만, 100단계 지연된 보상의 가중치도 $0.99^{100}\approx0.366$으로 여전히 남아 있다. 같은 할인율이라도 한 Timestep이 실제로 몇 초인지에 따라 물리적인 시간 범위는 달라진다.

![](images/img-004.png){: w="677" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. Discount Factor와 Failure Recovery의 관계

---

이전에 우리가 이야기했던 실패·복구 문제를 다시 살펴보자.

로봇이 사과를 잡는 데 성공했지만, 불안정하게 잡았기 때문에 몇 단계 이후에 떨어뜨렸다고 가정한다.

(실패의 원인은 사실 훨씬 이전이라는 것)

![](images/img-005.png){: w="622" }

그림의 각 점은 행동 시점이며, Reward는 그 행동의 결과로 받는 $r\_{t+1}$이다. $\gamma=0.9$이고 마지막 보상만 $-10$이면, 각 시점의 Return은 약 $-6.56,-7.29,-8.10,-9,-10$이다.

<div class="notion-gap" style="--gap: 1"></div>

여기서 주의할 문제가 있다.

> 이 예시에서 실제 실패의 원인이 처음의 불안정한 `Grasp`라고 가정했지만, 할인된 `Return`에서 낙하 패널티의 크기는 오히려 실패 직전의 시점에 더 크게 반영된다.
{: .callout .callout-brown data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

그러니까 시간상 가까운 행동 시점의 Return에 패널티가 더 크게 들어간다는 것이다. 여기서 이 시간적 가중치를 실제 인과 기여도와 혼동하면 안 된다. 패널티가 크게 반영된다는 사실만으로 그 행동이 실제 실패 원인이라고 판단할 수는 없다.

<div class="notion-gap" style="--gap: 1"></div>

> **Discount Factor는 보상의 시간적 중요도를 조절할 뿐, 어떤 행동이 실제 원인이었는지 판별하는 장치는 아니다.**
{: .callout .callout-green data-icon="💡" }

**이러한 Credit Assignment Problem은 이후 Value Function과 Advantage 등을 배우면서 더 깊게 다루어 보자.**

<div class="notion-gap" style="--gap: 1"></div>

### 7. 그렇다면 어떤 할인율을 사용하는 것이 좋은가?

---

모든 문제에 적합한 하나의 할인율은 존재하지 않는다. 풀고 있는 문제의 작업의 길이, 행동 주기, 보상 지급 방식, 학습 안정성 등을 종합적으로 고려해야 한다.

|  | 작은 γ | 큰 γ |
|---|---|---|
| 즉각적인 보상 | 상대적으로 중요 | 미래 보상과 함께 고려 |
| 먼 미래 보상 | 영향이 작음 | 영향이 큼 |
| 장기적인 계획 | 불리할 수 있음 | 유리할 수 있음 |
| Return 추정의 분산 | 낮아지는 경향 | 높아지는 경향 |
| Effective Horizon | 짧음 | 김 |
| 지연된 보상 활용 | 어려울 수 있음 | 상대적으로 유리 |

<div class="notion-gap" style="--gap: 1"></div>

### 8. 오늘의 핵심 정리

---

![](images/img-006.png){: w="746" }

<div class="notion-gap" style="--gap: 1"></div>

### 9. 재미있는 문제: 복구 시도와 포기

---

로봇에게 두 가지 선택지가 있다고 가정하자.

![](images/img-007.png){: w="726" }

할인율이 $\gamma=0.9$일 때와 $\gamma=0.5$일 때, 각각 어떤 선택지의 Return이 더 높은가? 두 경우의 Return을 직접 계산하고 선택이 달라지는 이유를 설명해보자.

![](images/img-008.png){: w="676" }

> 할인율에 따라서, 액션 B의 마지막 보상 10 에 할인율이 $\gamma^4$만큼 적용될 것이다. 이게 얼마나 큰지 작은지에 따라서, 결과가 아예 달라진다. 왜냐하면, 결국에 우리는 큰 return 을 주는 액션을 선택하기 때문이다.
{: .callout .callout-brown data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

**참고 자료**

- [RL Theory — 할인된 Return과 유효 시간 범위](https://rltheory.github.io/2024/lecture-notes/planning-in-mdps/lec1/)
- [RL Theory — Bellman 연산자의 수축 성질](https://rltheory.github.io/lecture-notes/planning-in-mdps/lec2/)
