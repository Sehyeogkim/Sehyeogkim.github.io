---
layout: post
title: "고전 강화학습 (5) - SARSA"
date: 2026-12-16 12:10:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, sarsa, td-learning, q-function, on-policy, epsilon-greedy]
description: "TD Learning을 Q Function에 적용해 Policy까지 개선하는 SARSA를 정리한다. 이름의 의미, Bellman Expectation Equation에서 출발한 TD Target·TD Error 유도, 로봇 계산 예제, ε-greedy를 통한 Policy 개선, On-policy의 의미와 Q-learning과의 차이, 종료 상태 처리까지 다룬다."
permalink: /blog/robotics/reinforcement-learning/rl-classic-5-sarsa/
media_subpath: /blog/robotics/reinforcement-learning/rl-classic-5-sarsa/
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
| **23** | **SARSA** |
| 24 | Q-Learning |
| 25 | On-policy vs. Off-policy |

## Chapter 23. SARSA

---

지금까지 우리는 **주어진 Policy가 얼마나 좋은 Policy인지 평가하는 방법(Policy Evaluation)**을 배워 왔다.

> - Monte Carlo: 실제 에피소드의 Return을 이용한다.
> - TD Learning: 다음 State의 Value를 이용한다.
> - n-step Return: 여러 단계의 실제 Reward와 예측 Value를 이용한다.
> - TD(λ): 다양한 길이의 Return을 결합한다.
{: .callout .callout-green data-icon="💡" }

이제부터는 본격적으로 경험을 통해 **Policy 자체를 개선하는 Control(제어) 방법**을 배운다.

### 1. 왜 기존 TD Learning만으로는 부족할까?

여기서 비교하는 기존 TD Learning은 State Value를 학습하는 TD(0) Prediction이다. Chapter 21의 업데이트 식을 다시 살펴본다.

$$
V(s_t)\leftarrow V(s_t)+\alpha
\left[r_{t+1}+\gamma V(s_{t+1})-V(s_t)\right]
$$

이 식을 통해 우리는 특정 State가 얼마나 좋은 상태인지 학습할 수 있었다.

<div class="notion-gap" style="--gap: 1"></div>

로봇이 물체를 집으려는 상황을 생각해보자.

![](images/img-001.png){: w="720" }

_State Value는 현재 상태의 가치를 요약하고, Action Value는 그 상태에서 행동별 가치를 비교하는 데 사용한다. 숫자는 설명을 위한 예시이다._

여기서 로봇은 어떤 Action을 선택해야 할까? 환경의 Transition Model을 모른다면, $V(s)$만으로는 이 질문에 직접 답할 수 없다. 그래서 Chapter 14에서 배운 `Action Value Function`이 필요한 것이다.

$$
Q^\pi(s,a)=\mathbb E_\pi[G_t\mid S_t=s,A_t=a]
$$

예를 들어 오른쪽 그림과 같이 Q를 학습했다면, 이제 **B라는 행동이 가장 유리하다는 것**을 직접 판단할 수 있다.

쉽게 말해서,

> **SARSA는 기존 TD Learning의 원리를 Q Function에 적용하고, 이를 기반으로 Policy를 개선하는 알고리즘이다.**
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 2. SARSA라는 이름의 의미

SARSA는 알고리즘이 학습에 사용하는 다섯 가지 정보의 앞 글자를 따서 만든 이름이다.

![](images/img-002.png){: w="720" }

| 기호 | 의미 |
|---|---|
| $S\_t$ | 현재 State |
| $A\_t$ | 현재 선택한 Action |
| $R\_{t+1}$ | 환경으로부터 받은 Reward |
| $S\_{t+1}$ | 도달한 다음 State |
| $A\_{t+1}$ | 다음 State에서 현재 Policy로 선택한 Action |

여기서 가장 중요한 것은 마지막에 있는 **$A\_{t+1}$**이다.

> SARSA는 다음 상태의 최대 Q값을 그대로 사용하는 대신, **현재 Policy가 실제로 선택한 다음 행동**을 사용하여 학습한다.
{: .callout .callout-green data-icon="💡" }

이 차이가 다음 챕터에서 배울 Q-learning과의 근본적인 차이이다.

> 그러니까 비종료 상태에 도착하면 현재 Policy가 먼저 다음 행동을 선택하고, 그 행동의 현재 Q 추정값으로 직전의 Q를 갱신한다. 이후에는 이미 선택한 행동을 실행한다. 다음 행동을 환경에서 실행한 뒤에야 직전 Q를 갱신한다는 뜻도, 학습 내내 Policy를 고정한다는 뜻도 아니다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

### 3. SARSA의 수학적 유도

---

#### 3.1 Action Value Function의 정의

우리가 이미 알고 있는 Q Function의 정의부터 시작한다. 유도에서는 고정된 Markov Policy에 대한 참 가치 $Q^\pi$를 다룬다. 실제 SARSA에서는 이를 모르는 상태에서 추정값 Q를 갱신하고, Control에서는 Q에 따른 행동 선택 Policy도 점차 달라진다.

$$
Q^\pi(s,a)=
\mathbb E_\pi[G_t\mid S_t=s,A_t=a]
$$

즉, 현재 상태에서 특정 행동을 하고, 이후부터 Policy $\pi$를 계속 따랐을 때 얻을 수 있는 기대 Return이다.

#### 3.2 Return을 분해한다

Bellman Equation에서 배운 것처럼,

$$
G_t=R_{t+1}+\gamma G_{t+1}
$$

따라서 대입하면,

$$
Q^\pi(s,a)=
\mathbb E_\pi
\left[R_{t+1}+\gamma G_{t+1}
\mid S_t=s,A_t=a\right]
$$

#### 3.3 다음 Return의 기댓값을 Q Function으로 표현한다

다음 State에서 다음 Action을 선택했으므로,

$$
Q^\pi(s_{t+1},a_{t+1})
=
\mathbb E_\pi[G_{t+1}\mid
S_{t+1}=s_{t+1},A_{t+1}=a_{t+1}]
$$

이를 적용하면 Action Value Function에 대한 Bellman Expectation Equation을 얻는다.

$$
\boxed{
Q^\pi(s,a)=
\mathbb E_\pi
\left[
R_{t+1}+\gamma Q^\pi(S_{t+1},A_{t+1})
\mid S_t=s,A_t=a
\right]
}
$$

조금 더 엄밀하게 환경의 확률분포와 Policy의 확률분포까지 전개하면,

$$
Q^\pi(s,a)=
\sum_{s',r}p(s',r\mid s,a)
\left[
r+\gamma\sum_{a'}\pi(a'\mid s')
Q^\pi(s',a')
\right]
$$

여기에는 환경의 결과와 그 다음 상태에서의 Policy 행동 선택이 포함된다. 두 과정은 독립이 아니라 다음 State를 조건으로 연결된다.

> - **환경의 확률변수:** 어떤 상태와 보상이 발생하는가?
> - **Policy의 확률변수:** 다음 상태에서 어떤 행동을 선택하는가?
{: .callout .callout-orange data-icon="💡" }

하지만 현실에서는 환경의 정확한 확률분포를 모르는 경우가 많다.

그러므로 SARSA는 실제 경험에서 두 확률변수의 표본을 얻어서 학습하는 것이다.

#### 3.4 TD Target을 만든다

실제 관측한 하나의 Transition을 통해 다음과 같은 Target을 구성한다.

$$
\boxed{
y_t=r_{t+1}+\gamma Q(s_{t+1},a_{t+1})
}
$$

이것이 **SARSA의 TD Target**이다. 앞의 Bellman 식에서는 다음 행동을 Policy의 확률로 평균 냈지만, 실제 SARSA는 그 Policy에서 한 번 선택한 다음 행동의 Q 추정값을 사용한다.

에피소드 종료까지 기다리지 않고 기존의 Q 추정치를 활용하므로, 지난 챕터에서 배운 Bootstrapping에 해당한다.

#### 3.5 TD Error를 계산한다

$$
\boxed{
\delta_t=
r_{t+1}+\gamma Q(s_{t+1},a_{t+1})
-Q(s_t,a_t)
}
$$

- $\delta\_t>0$: TD Target이 현재 Q 추정값보다 큼
- $\delta\_t=0$: TD Target과 현재 Q 추정값이 같음
- $\delta\_t<0$: TD Target이 현재 Q 추정값보다 작음

#### 3.6 기존 Q Value를 업데이트한다

SARSA Update Equation

$$
\boxed{
Q(s_t,a_t)\leftarrow Q(s_t,a_t)+
\alpha\delta_t
}
$$

$$
\begin{aligned}
Q(s_t,a_t)\leftarrow{}&Q(s_t,a_t)\\
&+\alpha\left[r_{t+1}+\gamma Q(s_{t+1},a_{t+1})-Q(s_t,a_t)\right]
\end{aligned}
$$

이것이 SARSA의 핵심 수식이다.

기존 TD Learning과 비교하면 구조가 매우 비슷하다.

|  | TD(0) Prediction | SARSA |
|---|---|---|
| 학습 대상 | $V(s)$ | $Q(s,a)$ |
| TD Target | $r+\gamma V(s')$ | $r+\gamma Q(s',a')$ |
| 학습 단위 | Transition | 다음 Action까지 포함한 Transition |
| Bootstrapping | O | O |
| 주요 목적 | Policy 평가 | Policy 평가 및 개선 |

### 4. 로봇을 이용한 계산 예제

---

> 로봇이 컵을 집어서 바구니에 넣는 Task를 수행한다고 다음과 같은 변수들로 가정하자.
>
> - $Q(s\_t,a\_t)=5$
> - $r\_{t+1}=2$
> - $Q(s\_{t+1},a\_{t+1})=8$
> - $\gamma=0.9$
> - $\alpha=0.1$
{: .callout .callout-orange data-icon="💡" }

#### ① TD Target (예상)

$$
y_t=2+0.9\times8=9.2
$$

#### ② TD Error (예상 - real)

$$
\delta_t=9.2-5=4.2
$$

#### ③ Q Value 업데이트

$$
Q_{\text{new}}=5+0.1\times4.2
$$

$$
\boxed{Q_{\text{new}}=5.42}
$$

> 사고과정: 기존에는 컵을 잡는 행동의 가치가 5라고 생각했지만, 실제 경험과 다음 행동에 대한 예측을 결합했더니 예상보다 높은 Target을 얻었다. 그래서 5에서 5.42로 올린 것이다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 5. 그러면 Policy는 어떻게 개선되는가?

---

지금까지 설명한 내용을 보면 이런 의문이 생길 수 있다.

> Q Value를 갱신하는 과정에서 Policy는 어떻게 바뀌는가?

아주 중요한 질문이다.

SARSA에서는 일반적으로 Q Function과 ε-greedy Policy를 결합해 학습을 진행한다.

예를 들어 특정 상태에서 학습 전후의 Q Value가 다음과 같다고 가정한다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-003.png){: w="740" }

기존에는 A를 가장 많이 선택하던 Policy가 이제는 B를 가장 많이 선택하게 된다.

이를 수학적으로 표현하면,

$$
a_{\mathrm g}(s)\in\arg\max_a Q(s,a)
$$

<div class="notion-gap" style="--gap: 1"></div>

실제 학습 중에는 `Exploration`이 필요하므로 일반적으로 ε-Greedy를 사용한다.

$$
\pi(a\mid s)=\begin{cases}
1-\epsilon+\dfrac{\epsilon}{|\mathcal A|} & a=a_{\mathrm g}(s),\\
\dfrac{\epsilon}{|\mathcal A|} & a\ne a_{\mathrm g}(s).
\end{cases}
$$

여기서는 Q가 최대인 행동 $a\_{\mathrm g}(s)$가 하나이고, 탐험할 때 모든 유효한 행동 중 균등하게 선택한다고 가정한다. 무작위 선택에도 최고 Q의 행동이 포함되므로 탐험률이 $\epsilon>0$이면 그 행동의 선택 확률은 $1-\epsilon$보다 크다.

예를 들어 $\epsilon=0.1$이면,

| Action | 학습 이전 선택 확률 | 학습 이후 선택 확률 |
|---|---|---|
| A | 93.33% | 3.33% |
| B | 3.33% | 93.33% |
| C | 3.33% | 3.33% |

표의 확률은 반올림한 값이다.

즉, **별도의 Policy Neural Network를 학습하지 않더라도 Q Function의 변화에 따라 Policy를 바꿀 수 있는 구조**이다. 다만 추정한 Q를 사용하므로 매번 엄격한 성능 향상이 보장되는 것은 아니다.

이런 방식을 **Value-based Reinforcement Learning**이라고 한다.

<div class="notion-gap" style="--gap: 1"></div>

### 6. SARSA 전체 학습 구조

---

![](images/img-004.png){: w="720" }

특히 여기서 다음 Action을 선택하는 순서가 중요하다.

SARSA는 다음 State가 비종료 상태이면 현재 Policy로 $a\_{t+1}$을 먼저 선택하고, 그 행동의 Q Value로 현재 Q를 갱신한 뒤, 이미 선택한 그 행동을 다음 Timestep에서 실행한다. 갱신 후 다음 행동을 다시 뽑는 것이 아니다. 실제 종료 전이에서는 다음 행동을 선택하지 않고 Target을 받은 보상만으로 구성한다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. On-policy Learning이란 무엇인가?

---

> **SARSA는 On-policy 강화학습 알고리즘이다.**
{: .callout .callout-orange data-icon="💡" }

→ 뭔말???

<div class="notion-gap" style="--gap: 1"></div>

우선 두 가지 Policy 정의를 이해하자.

| 종류 | 정의 |
|---|---|
| Behavior Policy | 실제로 환경에서 행동하며 데이터를 수집하는 Policy |
| Target Policy | 우리가 가치 함수를 학습하고 개선하려는 Policy |

On-policy는 이 두 Policy가 동일한 경우를 의미한다.

$$
\pi_{\text{behavior}}=\pi_{\text{target}}
$$

예를 들어 다음 상태에서,

| Action | Q Value |
|---|---|
| A | 10 |
| B | 5 |
| C | -3 |

`현재 ε-greedy Policy가 Exploration 때문에 C를 선택했다고 가정한다.`

SARSA에서는 그러면 다음 상태의 Q Value를 무엇으로 사용하는가?

다음 행동의 Q를 반영하는 항에는 10이 아니라 **-3**을 사용한다. -3은 실제로 받은 Reward나 전체 TD Target 자체가 아니다.

$$
y_t=r_{t+1}+\gamma(-3)
$$

왜냐하면 실제로 자신의 Policy가 C를 선택했기 때문이다.

<div class="notion-gap" style="--gap: 1"></div>

반면 다음에 배울 Q-learning은 자신의 실제 다음 행동 선택과 관계없이 가장 높은 Q Value인 10을 사용하여 갱신한다. (그러니까 Behavior policy랑 target policy랑 다른거지)

![](images/img-005.png){: w="737" }

수식으로 비교하면,

$$
\underbrace{r+\gamma Q(s',a')}_{\text{SARSA}}
$$

$$
\underbrace{r+\gamma\max_{a'}Q(s',a')}_{\text{Q-learning}}
$$

딱 이 차이인데, 학습의 성질에는 상당히 큰 차이를 만든다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. 왜 실제로 선택한 Action을 고려하는 것이 중요할까?

---

로봇에게 물체를 장애물을 피해 운반하도록 학습시키는 경우를 생각해보면, 아래 그림과 같이 두가지 경로가 존재한다. (여기서, 지름길은 모든 행동을 완벽하게 실행한다면 더 좋은 경로일 수 있다.)

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-006.png){: w="622" }

#### 그래서 어떤 의미가 있나????

→ **SARSA는 "지금의 나로 살면 얼마나 좋은가"를, Q-learning은 "최선을 다한다면 얼마나 좋을 수 있는가"를 배워.** 행동은 둘 다 같은 ε-greedy로.

> 1. **학습 중의 안전**: 진짜 로봇처럼 학습하면서 넘어지는 게 비싼 상황이라면, 자기 실수 습관을 계산에 넣는 SARSA가 더 안전하게 행동해. 학습 도중 받는 보상도 보통 SARSA가 더 높다.
> 2. **배포 후의 성능**: 학습이 끝나면 탐험을 끄고(ε→0) greedy로만 움직인다면, Q-learning이 배운 최적 경로가 정답이야. ε를 점점 줄이면 SARSA도 결국 같은 최적 Q로 수렴해. 차이는 그 과정에서 드러난다.
> 3. **남의 데이터로도 배울 수 있나 (실전에서 제일 큰 의미)**: Q-learning은 Target에 "내가 실제로 다음에 뭘 했는지"가 필요 없고, 예전 정책이 모은 데이터, 사람 시연 데이터, replay buffer에 쌓인 과거 경험으로도 학습할 수 있다. However, SARSA는 "지금 내 정책이 고른 a′"가 필요하니까 지금 정책으로 모은 데이터만 써야 한다. (이후 챕터 25에서 세부적으로 다룰 예정)
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 9. 에피소드가 종료되는 경우

---

만약 $s\_{t+1}$이 Terminal State라면 더 이상 미래의 Reward가 없다.

따라서 미래 Q를 사용하는 Bootstrap 항을 0으로 처리하고, 다음 Action은 선택하지 않는다. 존재하지 않는 다음 행동의 Q를 따로 정의하는 것이 아니라, 학습 Target을 $y\_t=r\_{t+1}$로 두는 것이다.

업데이트 식은 다음과 같이 단순해진다.

$$
\boxed{
Q(s_t,a_t)\leftarrow Q(s_t,a_t)
+\alpha[r_{t+1}-Q(s_t,a_t)]
}
$$

예를 들어,

- 현재 Q Value = 6
- 최종 성공 Reward = 10
- Learning Rate = 0.1

이라면,

$$
Q_{\text{new}}=6+0.1(10-6)=6.4
$$

주의할 점은 실제 Task가 종료된 Terminal State와 단순히 데이터 수집 시간이 끝난 Truncation은 다르다는 것이다. 후자의 경우 원래 Task가 계속되는 것으로 정의되어 있다면 Bootstrapping을 유지할 수 있다. 이때는 리셋된 상태가 아니라 잘리기 직전의 실제 다음 State에서 Policy로 선택한 행동의 Q를 사용한다.

### 10. SARSA와 기존에 배운 알고리즘의 관계

| 알고리즘 | 학습 Target | Bootstrapping | 환경 모델 필요 |
|---|---|---|---|
| Dynamic Programming | Bellman 기댓값 | O | O |
| Monte Carlo | $G\_t$ | X | X |
| TD(0) | $r+\gamma V(s')$ | O | X |
| SARSA | $r+\gamma Q(s',a')$ | O | X |
| Q-learning | $r+\gamma\max\_{a'}Q(s',a')$ | O | X |

SARSA의 특징을 분류하면 다음과 같다.

> - Model-free
> - Value-based
> - On-policy
> - TD Learning
> - Bootstrapping
> - Control(정책 개선)
{: .callout .callout-orange data-icon="💡" }

그리고 지난 챕터에서 배웠던 n-step Return과 Eligibility Trace를 SARSA에 적용하는 것도 가능하다.

그렇게 만들어지는 알고리즘이 n-step SARSA와 SARSA(λ)이다.

참고로 유한한 Tabular MDP에서 모든 State-Action 쌍을 충분히 탐색하고, 적절한 Learning Rate와 점차 Greedy해지는 Policy 등의 수렴 조건을 만족하면 SARSA 역시 최적 Q Function에 수렴할 수 있다. 고정된 $\epsilon$으로 계속 탐색한다면 일반적인 최적 Policy로의 수렴이 보장되는 것은 아니다.

참고: [Sutton & Barto, §6.4–6.5 — SARSA와 Q-learning](https://web.stanford.edu/class/psych209/Readings/SuttonBartoRL.pdf)
