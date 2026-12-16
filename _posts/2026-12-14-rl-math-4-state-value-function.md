---
layout: post
title: "강화학습 수학 개념 (4) - State Value Function V(s)"
date: 2026-12-14 12:50:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, value-function, state-value, return, discount-factor, reward-model, action-value]
description: "현재 State가 얼마나 좋은지를 나타내는 State Value Function을 정리한다. Reward, Return, Value의 차이, 정의 V(s)=E[G_t|S_t=s], Policy와 할인율에 대한 의존성, 표본평균 추정, Value Table과 Value Network, Reward Model과의 차이, 성공 확률과 같아지는 조건까지 다루고 Action Value로 넘어간다."
permalink: /blog/robotics/reinforcement-learning/rl-math-4-state-value-function/
media_subpath: /blog/robotics/reinforcement-learning/rl-math-4-state-value-function/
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

## Chapter 13. State Value Function $V(s)$

---

드디어 Value Function(가치 함수)에 도달했다.

지금까지 배웠던 Reward, Return, 확률, 기댓값, Policy, MDP, Discount Factor가 모두 연결되는 부분이다.

이번 Chapter의 핵심 질문은 다음과 같다.

> **아직 미래에 어떤 행동을 하고 어떤 보상을 받을지 확정되지 않았는데, 현재 State가 얼마나 좋은 상태인지 어떻게 평가할 수 있는가?**
{: .callout .callout-brown data-icon="💡" }

여기서 미래 결과가 확률적이라는 것과 환경의 전이 확률 $P$를 모른다는 것은 구분해야 한다. $P$를 정확히 알아도 한 번의 실행 결과는 불확실할 수 있다. 반대로 $P$를 모르더라도 실제 경험으로 Value를 추정할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. Value의 직관적인 이해

---

로봇이 사과를 집어서 바구니에 넣는 작업을 수행한다고 가정한다.

성공하면 +10, 최종 실패하면 -5의 Reward를 받고, 중간 행동에 대한 Reward는 모두 0이다. 아래 예시는 같은 Policy를 따르고 $\gamma=1$이며, 성공 또는 실패로 종료되는 학습용 상황이다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-001.png){: w="820" }

_같은 Policy에서의 상태별 Value 비교. 성공 확률과 수치는 학습용 가정이며 할인율은 1이다. · AI 생성 도식_

<div class="notion-gap" style="--gap: 1"></div>

세 가지 State 모두 아직 작업을 완료하지 않았다. 따라서 지금까지 받은 Reward는 모두 0일 수도 있다.

그런데 이 조건에서는 State C가 State A보다 훨씬 좋은 상태라고 판단할 수 있다.

**왜냐하면 같은 Policy로 행동할 때 State C에서는 앞으로 성공할 가능성이 더 높기 때문이다.**

> 이처럼 **현재 상태에서 앞으로 얼마나 많은 누적 보상을 얻을 것으로 기대되는지를 수치로 나타낸 것**이 State Value이다. 이 예시에서 성공 확률이 각각 40%, 80%, 98%이면 Value는 $0.4(10)+0.6(-5)=1$, $0.8(10)+0.2(-5)=7$, $0.98(10)+0.02(-5)=9.7$이다.
{: .callout .callout-brown data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 2. Reward, Return, Value의 근본적인 차이

---

이제부터 우리는 세 가지를 반드시 구분해야 한다.

| 개념 | 기호 | 의미 |
|---|---|---|
| Reward | $r\_{t+1}$ | 한 번의 행동으로 받은 보상 |
| Return | $G\_t$ | 하나의 경험에서 얻은 미래 할인 누적 보상 |
| Value | $V^\pi(s\_t)$ | 현재 상태에서 기대되는 미래 할인 누적 보상 |

그러니까 Reward는 한 번의 행동 결과로 받은 보상이고, Return은 현재 시점부터 종료까지 받는 모든 보상에 할인율을 적용해서 합친 것이다. **(뿐만 아니라 에피소드 하나에 대해서가 아니라 다른 에피소드들도 모두 포함 그냥 state만 같으면 된다)**

그리고 Value는 현재 상태에서 앞으로 같은 Policy를 따를 때 기대되는 미래 할인 누적 보상이다. 상태에 따라 선택하는 행동과 이후의 경험이 달라질 수 있기 때문이다.

> State → Policy에 따른 Action 선택 → 다음 State → Reward → Return

<div class="notion-gap" style="--gap: 1"></div>

하나의 State에서 같은 Policy로 로봇을 여러 번 실행하는 경우를 생각할 수 있다. 아래는 앞의 종료 보상만 있는 상황과 별개의 복구 예시이다. $\gamma=1$이고, 중간에 사과를 떨어뜨리면 종료하지 않고 -5를 받으며, 이후 복구하여 성공하면 +10, 최종 실패하면 -5를 받는다고 가정한다. 따라서 바로 성공하면 Return이 +10, 한 번 떨어뜨린 뒤 복구하여 성공하면 +5, 바로 최종 실패하면 -5가 될 수 있다.

---

![](images/img-002.png){: w="596" }

Return은 각각의 경험마다 달라질 수 있다. 반면 Value는 특정 State와 Policy에 대해 이러한 모든 가능한 Return을 확률적으로 고려한 기댓값이다.

예를 들어 위의 세 가지 경험이 각각 60%, 30%, 10%의 확률로 발생한다면 다음과 같다.

$$
V^\pi(s)=0.6(10)+0.3(5)+0.1(-5)
$$

$$
\boxed{V^\pi(s)=7}
$$

여기서 Value가 7이라고 해서 실제로 7점의 Return을 받는다는 것은 아니다.

Chapter 8에서 배웠던 기댓값과 정확하게 동일한 원리이다.

### 3. State Value Function의 수학적 정의

---

이제 정식으로 정의하면 다음과 같다.

$$
\boxed{
V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
}
$$

수식을 하나씩 분해하면 다음과 같다.

| 기호 | 의미 |
|---|---|
| $V$ | Value Function |
| $\pi$ | 앞으로 따르게 될 Policy |
| $s$ | 평가하고자 하는 현재 State |
| $G\_t$ | 현재 시점부터의 할인 누적 보상 |
| $\mathbb E\_\pi$ | Policy와 환경에 따른 기댓값 |
| $S\_t=s$ | 현재 State가 $s$라는 조건 |

그리고 Chapter 12에서 배웠던 Return의 정의를 대입하면 다음과 같다. 여기서 대문자 $R\_{t+k+1}$은 확률변수인 보상이고, 소문자 $r\_{t+k+1}$은 실제 경험에서 관측한 값이다.

$$
\boxed{
V^\pi(s)=
\mathbb E_\pi\left[
\sum_{k=0}^{T-t-1}
\gamma^k R_{t+k+1}
\ \middle|\ S_t=s
\right]
}
$$

말로 해석하면 다음과 같다.

**현재 State가 $s$일 때, 앞으로 Policy $\pi$를 계속 따른다면 얻게 될 할인 누적 보상의 기댓값**이다.

새로운 수학적 개념이 등장한 것이 아니다. 지금까지 배웠던 Return과 조건부 기댓값을 결합한 것이다.

### 4. 왜 $V(s)$가 아니라 $V^\pi(s)$인가?

---

이번 Chapter에서 가장 중요한 부분이다.

State의 가치는 State 자체만으로 결정되지 않는다. **앞으로 어떤 Policy로 행동할 것인지에 따라서도 달라진다.**

예를 들어 완전히 동일한 환경과 State에서 두 개의 VLA 모델을 비교한다고 가정한다. 이 예시는 $\gamma=1$이며, 성공 시 +10, 실패 시 -5를 종료 상태에 진입할 때 한 번만 받고 중간 보상은 없는 경우이다.

![](images/img-003.png){: w="633" }

Policy A에 대한 State Value는 다음과 같다.

$$
V^{\pi_A}(s)=0.3(10)+0.7(-5)=-0.5
$$

Policy B에 대한 State Value는 다음과 같다.

$$
V^{\pi_B}(s)=0.9(10)+0.1(-5)=8.5
$$

즉,

$$
s_A=s_B
$$

이더라도,

$$
V^{\pi_A}(s)\neq V^{\pi_B}(s)
$$

일 수 있다.

같은 State라도 능력이 좋은 로봇에게는 유리한 상태이고, 능력이 부족한 로봇에게는 불리한 상태일 수 있다는 것이다.

이것은 이후 강화학습 과정에서 Policy가 개선되면 Value Function도 다시 평가해야 하는 이유가 된다.

### 5. Value Function은 Discount Factor에도 의존한다

---

동일한 State, 동일한 Policy, 동일한 환경이라도 할인율을 변경하면 Value가 달라질 수 있다.

다음과 같은 고정된 환경과 Policy를 생각할 수 있다.

성공하면 두 번째 행동에서 +10을 받고, 실패하면 두 번째 행동에서 -5를 받는다. 첫 번째 행동의 Reward는 항상 0이다.

![](images/img-004.png){: w="820" }

_같은 환경과 Policy에서 할인율만 달라지는 두 단계 예시. 첫 보상은 0이며 두 번째에 최종 보상을 받으므로 Value는 7γ이다. · AI 생성 도식_

성공 확률이 80%, 실패 확률이 20%로 고정되어 있다면 기대 최종 보상은 $0.8(10)+0.2(-5)=7$이다. 첫 보상이 0이고 두 번째에 최종 보상을 받으므로, 출발 상태의 Value는 $V^\pi\_\gamma(s)=7\gamma$이다.

<div class="notion-gap" style="--gap: 1"></div>

결국 State Value를 결정하는 것은 다음 요소들이다.

- 현재 State
- Agent의 Policy
- 환경의 Transition Probability
- Reward Function
- Discount Factor

Value Function은 이 모든 요소의 결과라고 생각하면 된다.

<div class="notion-gap" style="--gap: 1"></div>

### 6. 그런데 실제로 미래의 Return을 어떻게 아는가?

---

여기까지 이해하면 자연스럽게 이런 의문이 생길 수 있다.

아직 미래의 행동을 수행하지 않았고 환경의 정확한 Transition Probability도 모르는 경우, Value를 어떻게 계산할 수 있는가?

> 가장 직관적인 방법은 **동일한 State에서 같은 Policy로 여러 번 작업을 수행하고, 실제로 얻은 Return을 평균 내는 것**이다.
{: .callout .callout-purple data-icon="💡" }

예를 들어 2절의 복구 예시처럼 중간 낙하 패널티가 있고 $\gamma=1$인 별도 상황에서, 특정 State와 동일한 Policy로 다섯 번의 실험을 진행했다고 가정한다.

| Episode | 관측된 Return |
|---|---|
| 1 | +10 |
| 2 | +10 |
| 3 | -5 |
| 4 | +5 |
| 5 | +10 |

이 데이터를 이용하면 다음과 같다.

$$
\hat V^\pi(s)=\frac{10+10-5+5+10}{5}
$$

$$
\boxed{\hat V^\pi(s)=6}
$$

여기서 모자 기호가 붙은 $\hat V$는 실제 Value가 아니라 경험을 바탕으로 추정한 Value라는 뜻이다.

일반화하면 다음과 같다.

$$
\boxed{
\hat V^\pi(s)=\frac1N\sum_{i=1}^{N}G_t^{(i)}
}
$$

Chapter 8에서 직접 풀었던 표본평균 문제가 바로 이것이다.

![](images/img-005.png){: w="760" }

_같은 상태와 Policy에서 얻은 다섯 Return의 표본평균으로 Value를 추정하는 과정. · AI 생성 도식_

<div class="notion-gap" style="--gap: 1"></div>

### 7. Value Function은 어떻게 표현하는가?

---

State Value Function은 각각의 State에 대해 하나의 숫자를 반환하는 함수이다.

구현하는 방법은 크게 두 가지를 생각할 수 있다.

#### 7.1 Value Table

![](images/img-006.png){: w="620" }

_같은 Policy에 대한 상태별 Value를 저장하는 표. 종료 이후 보상이 없다면 Terminal State의 Value는 0이다._

같은 Policy에 대한 각 State의 가치를 표에 저장하는 방식이다. 종료 이후 추가 보상이 없다면 Terminal State의 Value는 0이다.

#### 7.2 Neural Network 기반 Value Function

---

그런데 실제 로봇의 State가 관절 각도, 속도, 물체 위치 등의 연속 변수로 구성되어 있다면 가능한 State의 수가 엄청나게 많아진다. 카메라 이미지를 입력으로 사용할 수도 있지만, RGB Observation만으로 환경의 완전한 State가 보장되는 것은 아니다. 관측이 불완전하면 이미지와 로봇의 고유수용성 정보, 관측 이력 등을 입력으로 미래 Return을 추정할 수 있으며, 이는 완전한 State를 조건으로 정의한 $V^\pi(s)$와 구분해야 한다.

이 경우 모든 State에 대해 표를 만드는 것은 사실상 불가능하다.

그래서 Neural Network를 활용해서 Value를 근사할 수 있다.

![](images/img-007.png){: w="566" }

여기서 $\phi$는 Value Network의 학습 가능한 파라미터이다.

우리가 이전에 배웠던 Policy Network와 비교하면 다음과 같다.

|  | Policy Network | Value Network |
|---|---|---|
| 파라미터 | $\theta$ | $\phi$ |
| 입력 | State | State |
| 출력 | Action 또는 행동 확률분포 | 하나의 스칼라 값 |
| 역할 | 행동 결정 | 현재 상태의 가치 평가 |

두 신경망은 서로 다른 역할을 수행한다.

나중에 PPO에서 배우게 될 Actor와 Critic 구조의 출발점이 바로 여기에 있다. 다만 모든 강화학습 알고리즘에 별도의 Value Network가 필요한 것은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. Value Function과 Reward Model은 무엇이 다른가? (너무나도 중요하다)

---

로봇 강화학습을 연구한다면 이 차이를 정확하게 구분해야 한다.

![](images/img-008.png){: w="569" }

사과가 낙하 이후에도 복구가 가능한 비종료 상태를 가정하며, Value +6 은 그 상태에서의 미래 보상을 예측한 임의의 추정값이다.

> 여기서 나도 헷갈렸던 부분은 Reward Model의 점수를 합쳐 Return을 계산하는 것과, Value Function이 Expected Return을 바로 예측하는 것이 어떻게 다른가 하는 점이다.
{: .callout .callout-purple data-icon="💡" }

그러니까 `Reward Model`은 사람이 정한 보상 기준에 따라 상태, 행동, 전이 또는 시퀀스를 평가하여 Reward로 사용할 점수를 만든다. 반드시 프레임별로만 점수를 매기는 것은 아니다. 이러한 보상들을 실제 경험을 따라 할인해서 더하면 그 경험의 `Return`을 계산할 수 있다. 미래 보상까지 합산하려면 실제 미래 경로를 관측하거나 환경 모델로 경로를 예측하는 등의 추가 정보가 필요하며, 현재 시점의 Reward Model 출력만으로 미래 Return을 알 수 있는 것은 아니다.

반면 `Value Function`은 현재 상태에서 특정 Policy를 앞으로 따를 때 얻게 될 할인 누적 보상의 기댓값을 추정한다. 둘 다 현재 주어진 입력으로 추론할 수 있으므로, 최종 결과를 미리 보았는지 여부로 구분하는 것은 아니다. 핵심은 무엇을 예측하도록 학습했는가이다.

(목적이 다르다)

> Reward Model의 타깃은 보상 평가 기준에 따른 점수이고, Value의 타깃은 해당 Policy에서의 미래 Expected Return이다.
{: .callout .callout-purple data-icon="💡" }

| 구분 | Reward Model | Value Network |
|---|---|---|
| 평가 대상 | 보상 기준에 따른 행동 및 상태 | 현재 상태로부터의 미래 |
| 출력 | Reward로 사용할 평가값 | Expected Return의 추정값 |
| Policy 의존성 | 반드시 의존하지 않음 | 특정 Policy에 의존 |
| 역할 | 학습 목표에 대한 보상 신호 제공 | 미래 누적 보상 예측 |

<div class="notion-gap" style="--gap: 1"></div>

### 9. Value와 성공 확률은 같은 개념인가?

---

일반적으로는 다르다. 하지만 특정 조건에서는 동일해질 수 있다.

다음과 같이 Reward를 정의했다고 가정한다.

$$
r=
\begin{cases}
1 & \text{최종 성공}\\
0 & \text{최종 실패 또는 중간 단계}
\end{cases}
$$

그리고 할인율은 $\gamma=1$이다. 성공 또는 실패로 종료되며, 성공 보상은 종료 상태로 진입할 때 한 번만 받고 그 이후 추가 보상은 없는 경우를 가정한다.

그러면 전체 Return은 성공했을 때 1, 실패했을 때 0이 된다.

$$
V^\pi(s)
=P^\pi(\text{Success}\mid s)\times1
+P^\pi(\text{Failure}\mid s)\times0
$$

따라서,

$$
\boxed{
V^\pi(s)=P^\pi(\text{Success}\mid s)
}
$$

이 조건에서는 State Value가 현재 상태에서의 최종 성공 확률과 정확히 일치한다. 여기서 비교하는 상태는 아직 종료되지 않은 상태이다.

하지만 보상 조건을 변경하면 달라진다.

| Reward 설계 | Discount Factor | Value의 의미 |
|---|---|---|
| 성공 +1, 실패 0 | 1 | 최종 성공 확률 |
| 성공 +10, 실패 0 | 1 | 성공 확률 × 10 |
| 성공 +10, 실패 -5 | 1 | 성공과 실패의 보상을 반영한 기대값 |
| 성공 +1, 실패 0 | 0.99 | 성공 확률과 성공까지 걸리는 시간을 함께 반영 |
| Dense Reward | 0.99 | 모든 미래 할인 보상의 기댓값 |

이전에 이야기했던 로봇의 $P(t)$ 기반 성공 확률 모델도 이 관점에서 생각할 수 있다.

단순한 Task Progression Rate(작업 진행률)와 최종 성공 확률은 서로 다른 개념이고, 성공 확률이 RL의 State Value와 일치하려면 위와 같은 보상 및 할인율 조건이 필요하다.

<div class="notion-gap" style="--gap: 1"></div>

### 10. Value는 과거에 받은 보상을 포함하는가?

---

현재 시점 이후에 받을 보상만 포함하며, 이미 받은 보상은 포함하지 않는다.

예를 들어 다음과 같은 `Trajectory`가 있다고 가정한다.

![](images/img-009.png){: w="570" }

<div class="notion-gap" style="--gap: 1"></div>

이 그림은 중간 보상까지 포함하는 별도의 복구 예시이다. 과거 낙하의 -5는 비종료 패널티이고, 현재 상태 $s\_2$ 이후의 보상이 +2와 +10이라면 $G\_2=2+\gamma(10)$이다. 과거에 받은 -5는 이 Return에 다시 포함하지 않는다.

이미 사과를 떨어뜨려 -5점을 받았더라도 현재 State에서 앞으로 성공할 수 있다면 Value는 높을 수 있다.

또한 최종 성공 상태에 도달해서 Episode가 완전히 종료되었고 이후에 추가 보상이 없다면 다음과 같다.

$$
V^\pi(s_{\text{terminal}})=0
$$

성공 보상 +10은 최종 상태에 진입하는 Transition에서 이미 받았고, 종료 상태에서는 더 이상 미래 Reward가 발생하지 않기 때문이다.

> 이것은 로봇 작업의 진행률과 State Value를 구분할 때도 굉장히 중요한 차이다. 작업이 완료되면 진행률은 100%이지만 종료 상태의 미래 Return은 0이다.
{: .callout .callout-purple data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 11. 오늘의 핵심 정리

![](images/img-010.png){: w="612" }

<div class="notion-gap" style="--gap: 1"></div>

### 12. 심화 질문

---

> 현재 State의 Value가 7이라는 사실을 알고 있다고 하자.
>
> 그리고 Agent가 선택할 수 있는 행동은 A, B, C 세 가지인 상황.
>
> 그런데 현재 State의 Value가 7이라는 정보만으로 A, B, C 중 어떤 행동을 선택해야 할지 알 수 있을까?
{: .callout .callout-purple data-icon="💡" }

> 내 답변: 각 Action을 선택했을 때 도달하는 다음 State에서의 Return을 비교해서 골라야 하는 것 아닌가?

최종 답변: 각 행동의 가치는 **현재 Action으로 받을 즉각적인 Reward와, 그다음부터 받을 할인 누적 보상**을 함께 고려한다.

$$
\boxed{
Q^\pi(s,a)=
\mathbb E\!\left[
R_{t+1}+\gamma V^\pi(S_{t+1})
\,\middle|\,
S_t=s,\ A_t=a
\right]
}
$$

내가 놓친 부분은, $Q^\pi(s,a)$에는 현재 행동의 즉각적인 보상 $R\_{t+1}$이 이미 포함되어 있다는 점이다.

$$
V^\pi(S_{t+1})
$$

이 부분이 바로, 다음 state에서의 기대 return을 의미한다.

<div class="notion-gap" style="--gap: 1"></div>

이후에는 같은 Policy $\pi$를 따른다고 할 때, 활용 단계에서 현재 행동을 다음과 같이 선택할 수 있다.

$$
a_{\mathrm{greedy}}\in\arg\max_a Q^\pi(s,a)
$$

탐색할 때는 이 선택과 다른 행동을 시도할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

예를 들어 현재 State의 Value가 7이라고 가정하자.

![](images/img-011.png){: w="569" }

현재 State의 Value가 7이라는 정보만으로는 어떤 행동이 좋은지 알 수 없으니, 각 Action에 대해 별도의 가치를 계산하는 것.

$$
\underbrace{V^\pi(s)}_{\text{현재 상태의 가치}}
$$

$$
\underbrace{Q^\pi(s,a)}_{\text{현재 상태에서 특정 행동의 가치}}
$$

두 개념의 차이를 표로 정리하면,

|  | State Value | Action Value |
|---|---|---|
| 기호 | $V^\pi(s)$ | $Q^\pi(s,a)$ |
| 입력 | State | State + Action |
| 질문 | 지금 상태가 얼마나 좋은가? | 지금 이 행동을 하면 얼마나 좋은가? |
| 첫 번째 행동 | Policy에 따라 선택 | 특정 Action으로 지정 |
| 이후 행동 | Policy에 따라 선택 | Policy에 따라 선택 |
| 출력 | 기대 누적 보상 | 기대 누적 보상 |

직관적으로 도달한 개념이 바로 **Action Value Function**이야.

<div class="notion-gap" style="--gap: 3"></div>

**참고 자료**

- [OpenAI Spinning Up — Value Function과 핵심 개념](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)
- [David Silver — Markov Decision Processes](https://web.stanford.edu/class/cme241/lecture_slides/david_silver_slides/MDP.pdf)
