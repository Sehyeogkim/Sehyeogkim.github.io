---
layout: post
title: "강화학습 기본 개념 (4) - Episode, Trajectory, Timestep, Exploration vs Exploitation"
date: 2026-12-13 12:20:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, episode, trajectory, timestep, exploration, exploitation, multi-armed-bandit]
description: "강화학습의 경험이 Timestep, Transition, Trajectory, Episode 단위로 어떻게 저장되는지 살펴보고, Exploration과 Exploitation의 균형(Multi-Armed Bandit, BC + RL)을 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-basics-4-episode-trajectory-exploration/
media_subpath: /blog/robotics/reinforcement-learning/rl-basics-4-episode-trajectory-exploration/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 1 | 강화학습이란 무엇인가? |
| 2 | 지도학습, 비지도학습, 강화학습의 차이 |
| 3 | Agent, Environment, State, Observation, Action |
| 4 | Reward와 Return의 차이 |
| 5 | Policy란 무엇인가? |
| 6 | Episode, Trajectory, Timestep |
| 7 | Exploration vs. Exploitation |

<div class="notion-gap" style="--gap: 1"></div>

지난시간에는 이렇게 근본중에 근본인 총 3가지 개념을 정확하게 짚고 넘어갔고,

> - reward
> - return
> - policy
{: .callout .callout-orange data-icon="💡" }

이번에는 그렇다면 **데이터는 어떤 스키마로 어떻게 저장**되는지를 중심으로 살펴보자.

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 6. Episode, Trajectory, Timestep

---

다시 말하면, 지금까지 우리는 강화학습의 동기, 기본 개념, 입력과 출력, 즉 구조에 대해서 배웠다. 이번에는 강화학습에서의 Experience가 어떤 단위로 구성되고, 어떤 데이터 형식으로 저장되는지를 살펴본다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-001.png){: w="665" }

간단하다, 하나의  Task 시작 → 끝 자체를 우리는 에피소드라고 부르고, 그 사이 timestep들마다 움직임을 경로라고 한다. 그리고 state들의 변화자체를 transition이라고 정의한다.

| 개념 | 직관적인 의미 |
|---|---|
| Timestep | 한 번의 의사결정 단계 |
| `Transition` | 한 번의 행동으로 발생한 상태 변화와 보상 |
| Trajectory | 시간 순서대로 연결된 경험의 기록 |
| Episode | 시작부터 종료까지의 한 번의 작업 시도 |

<div class="notion-gap" style="--gap: 1"></div>

### 1. Timestep

---

하나의 Timestep에서는 현재 정보를 바탕으로 행동하고, 그다음 타임스텝에서 새로운 상태와 보상을 얻는다.

![](images/img-002.png){: w="674" }

<div class="notion-gap" style="--gap: 1"></div>

여기서 주의할 점은 영상의 Frame과 Timestep이 반드시 같지는 않다는 것이다. 프레임은 영상의 한 장이고, Timestep은 우리가 정한 의사결정의 한 단계이다.

| 시스템 | 주기 예시 |
|---|---|
| 카메라 | 30 FPS |
| VLA 행동 결정 | 10 Hz |
| 로봇 저수준 제어기 | 1,000 Hz |

<div class="notion-gap" style="--gap: 1"></div>

### 2. Transition

---

알고리즘을 구현할 때 자주 등장하는 개념이다. **많은 구현에서는 경험을 Transition 단위로 저장**한다. 즉, 한 번의 행동 전후에 무슨 일이 있었는지를 묶어 놓는 것이다.

| 변수 | 저장하는 정보 |
|---|---|
| $s\_t$ | 행동하기 이전의 상태 |
| $a\_t$ | 선택한 행동 |
| $r\_{t+1}$ | 행동 결과로 받은 보상 |
| $s\_{t+1}$ | 행동한 이후의 상태 |

```py
transition = {
    "state": 10.0,
    "action": 2.0,
    "reward": 1.0,
    "next_state": 8.0,
    "terminated": False,  # 끝났는지?
    "truncated": False    # 외부 제한으로 중단됐는지?
}
```

즉, 현재 시점에서 다음 시점으로 어떻게 변했는지, 에피소드는 끝났는지 등을 저장한다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Trajectory

---

$$
\tau=(s_0,a_0,r_1,s_1,a_1,r_2,s_2,\ldots)
$$

상태, 행동, 보상이 시간 순서대로 쫙 연결된 기록을 경로, 즉 Trajectory라고 한다. 부분 관측 환경에서는 상태 대신 실제로 받은 Observation을 기록하기도 한다. 여기서 재미있는 사실은,

![](images/img-003.png){: w="663" }

<div class="notion-gap" style="--gap: 1"></div>

같은 작업을 시도하더라도 매 에피소드의 경로는 달라질 수 있다는 점이다.

![](images/img-004.png){: w="680" }

또한 Trajectory는 반드시 전체 작업의 시작부터 끝까지를 의미하는 것은 아니다. 중간의 일부 구간만 추출한 것도 부분 경로라고 할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Episode

---

에피소드는 시작부터 종료까지의 한 번의 시도이다. 그 결과는 예를 들어 다음처럼 나뉠 수 있다.

> 1. 성공
> 2. 실패
> 3. 복구 후 성공
> 4. 시간 초과
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

보통 에피소드 종료는 두 가지로 구분한다.

| 구분 | 의미 | 로봇 예시 |
|---|---|---|
| Terminated | 문제 자체의 종료 조건에 도달 | 작업 성공, 복구 불가능한 실패 |
| Truncated | 외부적인 제한으로 중단 | 최대 실행 시간 초과 |

시간 제한이 작업 자체의 종료 조건이면 `Terminated`일 수 있고, 외부에서 수집 시간을 제한한 경우라면 `Truncated`이다. 이 구분은 나중에 다음 상태의 가치를 이어서 계산할지 결정할 때 중요하다.

실제 에피소드별 데이터셋($D$) 저장은 다음과 같이 할 수 있다.

![](images/img-005.png){: w="658" }

<div class="notion-gap" style="--gap: 1"></div>

```py
transition = {
    "timestep": 120,
    "observation": {
        "rgb_image": image,
        "joint_positions": q,
        "gripper_force": force
    },
    "action": action_vector,
    "reward": -3.0,
    "next_observation": next_obs,
    "terminated": False,
    "truncated": False
}
```

<div class="notion-gap" style="--gap: 2"></div>

간단하게 기본적인 것들만 살펴보았고 강화학습 part1 기본개념 마지막 시간에는 그렇다면, 우리는 도전을 해야하는가? 안정적으로 현재 솔루션을 고집해야하는가? 라는 추상적인 질문을 가지고 들어가보자.

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 7. Exploration vs. Exploitation

---

이번 시간은 강화학습 기본 개념 중 마지막 시간이다.

> 이미 알고 있는 좋은 행동을 계속 수행하는 것이 좋은가? 아니면 실패할 위험을 감수하면서 더 좋은 행동을 찾아야 하는가?

이것이 강화학습의 근본적인 딜레마 중 하나인 **Exploration–Exploitation Dilemma**이다.

(??? 탐색과 활용은 왜 필요한가???)

<div class="notion-gap" style="--gap: 1"></div>

### 1. 직관적인 이해

---

우리가 회사 근처에서 점심을 먹는다고 가정한다. 이미 맛있게 먹어 본 식당 A가 있고, 아직 가 보지 않은 B, C가 있다고 하자.

![](images/img-006.png){: w="665" }

<div class="notion-gap" style="--gap: 1"></div>

여기서 두 가지 선택이 가능하다.

> - Exploitation (활용): 이미 아는 맛, 식당 A를 간다.
> - Exploration (탐색): B, C가 더 맛있을 수도 있으니 새로운 식당을 가 본다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

대충 감이 올 것이다. 바로 로봇에 적용해보자.

<div class="notion-gap" style="--gap: 1"></div>

### 2. 로봇에 적용하기

---

![](images/img-007.png){: w="659" }

로봇이 사과를 잡는 세 가지 방법을 학습하고 있다고 가정한다.

여기서 로봇은 지금까지의 경험으로 A가 가장 좋은 행동이라고 추정한다.

- Exploitation - 성공률이 가장 높다고 추정되는 Action A를 선택한다.
- Exploration - 경험이 부족한 Action C 등을 시도하여 새로운 정보를 얻는다.

> 여기서 중요한 것은 **현재 가장 좋다고 추정한 행동과 실제로 가장 좋은 행동은 다를 수 있다는 것**
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 3. 직접 실험하기 — Multi-Armed Bandit

---

Exploration과 Exploitation을 이해하기 위해 자주 사용되는 가장 단순한 문제가 **Multi-Armed Bandit** (다중 슬롯머신 문제)이다.

세 개의 버튼이 있고, 버튼마다 보상을 받을 확률이 다르다. 하지만 처음에는 그 확률을 알려주지 않는다.

목표는 30번의 시도 동안 최대한 많은 보상을 얻는 것이다.

![](images/img-008.png){: w="820" }

아마 처음에는 여러 버튼을 눌러보고, 이후 가장 성공률이 높아 보이는 버튼을 집중적으로 선택하게 될 것이다.

그것이 바로 Exploration과 Exploitation을 결합한 행동 방식이다.

다만 이 실험은 State가 변화하지 않는 단순화된 문제이다. 일반적인 강화학습에서는 현재 행동이 다음 State와 미래의 보상에도 영향을 미치기 때문에 더 복잡하다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Exploration을 구현하는 방법

---

> 그렇다면 컴퓨터는 언제 탐색하고 언제 활용해야 하는지 어떻게 결정하는가?

대표적인 방법들을 알아본다.

<div class="notion-gap" style="--gap: 1"></div>

#### 4.1 Greedy Policy

---

현재까지 알고 있는 가장 좋은 행동만 선택하는 방식이다.

$$
a_t=\arg\max_a \hat{q}(a)
$$

여기서 $\hat q(a)$는 지금까지의 경험으로 추정한 행동의 기대 보상이다. 나중에 `Action Value Function`을 배우면서 더 정확하게 정의할 것이다. 최대값인 행동이 여러 개면 그중 하나를 고르는 규칙도 필요하다.

<div class="notion-gap" style="--gap: 1"></div>

#### 4.2 Epsilon-Greedy Policy (ε-greedy)

---

가장 대표적이고 간단한 탐색 방법이다.

- 확률 $1-\epsilon$: 현재 가장 좋다고 알고 있는 행동을 선택한다.
- 확률 $\epsilon$: 전체 행동 중 하나를 무작위로 선택한다.

예를 들어 $\epsilon=0.3$이라면 70%의 확률로 활용하고, 30%의 확률로 무작위 탐색을 수행한다. 무작위 탐색에서도 가장 좋은 행동이 다시 뽑힐 수 있으니, 그 행동을 선택할 전체 확률은 70%보다 높아질 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

```py
import random

epsilon = 0.3

action_values = [0.7, 0.3, 0.5]

if random.random() < epsilon:
    # Exploration
    action = random.randrange(len(action_values))
else:
    # Exploitation
    action = max(
        range(len(action_values)),
        key=lambda i: action_values[i]
    )
```

<div class="notion-gap" style="--gap: 1"></div>

#### 4.3 Softmax Exploration

---

> Epsilon-Greedy에는 한 가지 단점이 있다.

무작위 탐색을 할 때 `가능성이 높은 행동과 가능성이 낮은 행동을 동일한 확률로 선택`한다는 것이다.

`Softmax` 방식은 현재 추정한 행동의 가치가 높을수록 더 높은 확률로 선택하도록 만든다.

$$
P(a)=\frac{\exp(\hat q(a)/\tau)}{\sum_b\exp(\hat q(b)/\tau)}
$$

여기서 $\tau>0$는 Temperature라는 값이다. 작을수록 높은 가치의 행동에 확률이 몰리고, 클수록 행동들을 고르게 선택하게 된다.

<div class="notion-gap" style="--gap: 1"></div>

#### 4.4 Stochastic Policy

---

Chapter 5에서 배웠던 확률적 Policy 자체를 이용해서도 탐색할 수 있다.

특히 연속적인 Action을 사용하는 로봇에서는 Gaussian Policy를 생각할 수 있다. 행동 값이 하나인 예시로 쓰면 다음과 같다.

$$
a_t\sim\mathcal N(\mu_\theta(s_t),\sigma_\theta(s_t)^2)
$$

![](images/img-009.png){: w="663" }

<div class="notion-gap" style="--gap: 1"></div>

### 5. Epsilon Decay

---

Epsilon-Greedy에서 $\epsilon$을 점점 감소시키는 방식을 **Epsilon Decay**라고 한다.

아래는 무작위 탐색 분기를 선택할 확률을 줄이는 예시이다. 모든 문제에서 이 비율이 정답인 것은 아니다.

| 학습 단계 | Exploration | Exploitation |
|---|---|---|
| 초기 | 90% | 10% |
| 중기 | 30% | 70% |
| 후기 | 5% | 95% |

(그니까 초반에는 도전적으로 하다가, 이후에 안정적으로 하는 것이다 단순하게 말하면)

<div class="notion-gap" style="--gap: 1"></div>

### 6. Behavior Cloning(BC) + RL과 Exploration의 관계

---

BC로 어느 정도 기본적인 행동을 학습시켜 놓고 RL을 수행하면 초기 탐색을 줄이는 데 도움이 될 수 있다는 이야기를 실제로 강화학습 하시는 연구원님들과 인터뷰를 했을때 굉장히 많이 들었다.

이것을 `Exploration` 관점에서 설명할 수 있다. 이미 성공에 가까운 행동에서 시작하면 유용한 경험을 얻기 쉬워지는 것이다. 그래도 BC가 놓친 상황이나 더 나은 행동을 찾으려면 탐색은 여전히 필요할 수 있다.

![](images/img-010.png){: w="667" }

### 7. 오늘의 핵심 정리

---

| 개념 | 의미 |
|---|---|
| Exploration | 새로운 행동을 시도해 정보를 얻는 것 |
| Exploitation | 현재 알고 있는 가장 유리한 행동을 활용하는 것 |
| Greedy | 현재 가장 좋다고 평가한 행동만 선택 |
| Epsilon-Greedy | 일정 확률로 무작위 행동 선택 |
| Epsilon Decay | 학습 과정에서 탐색 확률을 점진적으로 감소 |
| Softmax | 행동의 추정 가치에 따라 선택 확률을 차등 부여 |
| Temperature | 행동 선택 확률분포의 집중도를 조절 |
| Stochastic Policy | 확률분포에 따라 행동을 선택하는 정책 |

### 8. 이해도 확인

---

로봇에게 사과를 집는 세 가지 행동 방식이 있다고 가정한다.

| 행동 | 시도 횟수 | 성공 횟수 | 관측 성공률 |
|---|---|---|---|
| Action A | 100 | 80 | 80% |
| Action B | 100 | 40 | 40% |
| Action C | 1 | 1 | 100% |

(성공 시 보상은 모두 +1이고, 실패 시 보상은 0이다.)

**질문 1.** Greedy Policy라면 현재 관측 성공률을 기준으로 어떤 Action을 선택하는가?

---

> **답변.** 현재 관측 성공률이 가장 높은 Action C를 선택한다. 시도 횟수에 따른 불확실성을 별도로 고려하지 않는 Greedy Policy는 C의 추정값 1.0이 A의 0.8, B의 0.4보다 크다는 점을 기준으로 선택한다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

**질문 2.** A와 C 중 어느 행동을 더 신뢰할 수 있는가? 그리고 그 이유는 무엇인가?

> **답변.** 성공률 추정의 신뢰성은 100회 시도한 A가 더 높다고 볼 수 있다. C는 한 번의 성공만으로 100%가 나온 것이므로 불확실성이 크다. 현재 추정값이 가장 높다는 사실만으로 실제 성공률도 가장 높다고 결론 내릴 수는 없다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

**질문 3.** Epsilon-Greedy에서 $\epsilon=0.2$라면 현재 가장 좋다고 추정된 행동을 선택할 실제 확률은 얼마인가? 무작위 탐색은 세 행동 중 하나를 균등하게 선택한다고 가정한다.

> **답변.** 현재 가장 좋다고 추정된 행동은 C이다. 활용 분기에서 C를 선택하는 확률에 무작위 탐색 분기에서 C가 다시 뽑히는 확률을 더한다.
>
> $$
>
> P(C)=(1-\epsilon)+\frac{\epsilon}{3}=0.8+\frac{0.2}{3}=\frac{13}{15}\approx86.67\%
>
> $$
>
> A와 B를 선택할 확률은 각각 $\epsilon/3\approx6.67\%$이다. 따라서 80%는 활용 분기를 선택할 확률이며, C를 선택할 전체 확률은 86.67%이다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

**질문 4.** BC로 이미 성공률 90%를 달성한 VLA가 있다고 가정한다. 이 VLA를 강화학습시킬 때 Exploration을 완전히 제거해도 되는가?

> **답변.** 성공률 90%라는 수치만으로 탐색을 완전히 제거해도 된다고 판단할 수는 없다. BC가 놓친 상황에 대응하거나 더 나은 행동을 찾으려면 탐색이 필요할 수 있으므로, 탐색의 강도는 작업의 위험과 학습 목표를 고려해 정한다. 또한 $\epsilon=0$으로 설정하더라도 확률적 Policy에서 행동을 샘플링한다면 탐색이 남아 있을 수 있다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-011.png){: w="666" }
