---
layout: post
title: "고전 강화학습 (6) - Q-Learning"
date: 2026-12-16 12:48:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, q-learning, sarsa, off-policy, td-control]
description: "Q-Learning이 다음 상태의 최대 추정 Q로 TD Target을 만들어 최적 Action Value Function Q*를 학습하는 원리를 정리한다. SARSA와의 차이를 숫자 예시로 계산하고, Behavior Policy와 Target Policy를 구분해 Off-policy를 살펴본 뒤, Line world Python 예제와 Physical AI 적용 사례까지 다룬다."
permalink: /blog/robotics/reinforcement-learning/rl-classic-6-q-learning/
media_subpath: /blog/robotics/reinforcement-learning/rl-classic-6-q-learning/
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
| **24** | **Q-Learning** |
| 25 | On-policy vs. Off-policy |

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 24. Q-Learning

이번 Chapter에서는 강화학습의 중요한 알고리즘 중 하나인 **Q-Learning**을 다룬다. 이후에 배울 DQN의 직접적인 기초가 되는 알고리즘이기도 하다.

이번 Chapter의 핵심 목표는 세 가지이다.

> - Q-Learning이 어떻게 최적의 Action Value Function을 학습하는가?
> - SARSA와 Q-Learning의 근본적인 차이는 무엇인가?
> - 실제 행동과 학습에서 가정하는 행동이 어떻게 다를 수 있는가?
{: .callout .callout-orange data-icon="💡" }

### 1. Q-Learning은 왜 등장했을까?

지난 Chapter에서 배운 SARSA를 다시 살펴본다.

SARSA는 다음과 같은 데이터를 이용하여 학습했다.

$$
(s_t,a_t,r_{t+1},s_{t+1},a_{t+1})
$$

즉, 현재 행동뿐만 아니라 **다음 상태에서 실제로 선택한 행동**까지 이용해서 현재 Q-value를 갱신했다.

그런데 여기서 한 가지 의문이 생긴다.

> 우리가 탐험(Exploration)을 위해 의도적으로 좋지 않은 행동을 선택했다면, 그 행동까지 기준으로 현재 행동의 가치를 평가해야 할까?

예를 들어 로봇이 물건을 옮기는 작업을 수행한다고 가정한다.

- 현재 행동: 컵을 잡는다.
- 다음 상태: 컵을 성공적으로 잡은 상태.
- 다음 상태에서 가장 좋은 행동: 컵을 들어 올린다.
- 하지만 Exploration 때문에 로봇이 그리퍼를 열어 버리는 행동을 선택했다.

SARSA는 실제 선택한 그리퍼 열기 행동의 Q-value를 반영하여 현재 행동인 컵 잡기의 가치를 갱신한다.

Q-Learning은 여기서 다른 접근을 취한다.

> 실제로 다음에 어떤 행동을 선택하는지와 관계없이, 다음 상태에서 최선의 행동을 한다는 기준으로 현재 행동의 가치를 학습한다.

이것이 Q-Learning의 출발점이다.

### 2. SARSA와 Q-Learning의 직관적인 차이

다음과 같이 로봇이 컵을 잡은 상태에 도달했다고 가정한다.

![](images/img-001.png){: w="640" }

- **SARSA:** 실제로 그리퍼 열기를 선택했으므로 $-2$를 사용한다.
- **Q-Learning:** 가장 높은 추정 Q를 가진 컵 들어 올리기의 $8$을 사용한다.

여기서 -2와 8은 다음 행동의 Q를 반영하는 항이다. 실제로 받은 Reward나 전체 TD Target 자체를 뜻하지 않는다.

두 알고리즘 모두 현재 수행한 컵 잡기 행동의 Q-value를 업데이트하지만, 미래 가치를 추정하는 기준이 다른 것이다. SARSA는 현재 Policy가 선택한 다음 행동의 추정 Q를 사용하고, Q-Learning은 실제로 선택한 다음 행동과 무관하게 다음 상태의 최대 추정 Q를 Target에 사용한다.

### 3. Q-Learning의 정확한 정의

Q-Learning은 환경과의 상호작용을 통해 **최적의 Action Value Function $Q^\*(s,a)$** 을 직접 학습하는 Model-free 강화학습 알고리즘이다.

여기서 $Q^\*(s,a)$의 의미를 다시 살펴본다.

$$
Q^*(s,a)=\max_\pi Q^\pi(s,a)
$$

즉,

> 현재 상태 $s$에서 행동 $a$를 수행한 후, 이후에는 최적의 정책을 따른다고 가정했을 때 얻을 수 있는 기대 할인 누적 보상이다.

중요한 것은 현재 행동 $a$ 자체가 최적일 필요는 없다는 것이다. 현재 행동을 한 이후부터 최적으로 행동한다고 가정하는 것이다.

따라서 모든 상태와 행동에 대한 $Q^\*(s,a)$를 알게 된다면, 최적의 정책은 구할 수 있다.

$$
\boxed{\pi^*(s)\in\arg\max_a Q^*(s,a)}
$$

각 상태에서 최적 Q-value가 가장 높은 행동을 선택하면 된다. 동률이면 최댓값을 달성하는 행동 중 하나를 선택할 수 있다. $Q^\*$는 최적의 참 가치이고, 실제 학습에서 갱신하는 Q는 그 추정값이다. 표 형식 Q-Learning은 충분한 탐색과 적절한 학습률 등의 조건에서 이 최적 가치를 학습한다. 유한한 상태·행동과 유계 보상, $0\leq\gamma<1$인 표 형식 문제에서 모든 상태·행동 쌍을 충분히 방문하고 각 쌍의 학습률을 적절히 줄이는 조건이 필요하다. Q-Learning에서는 Behavior Policy가 고정된 탐험률로 행동하더라도 방문 조건을 만족하면 $Q^\*$를 학습할 수 있다. 실제 Behavior는 여전히 탐험할 수 있으며, 이 표 형식의 수렴 보장이 신경망 근사에 자동으로 적용되는 것은 아니다.

### 4. Q-Learning의 수학적 원리

#### 4.1 Bellman Optimality Equation 복습

Chapter 16에서 배웠던 Bellman Optimality Equation을 다시 살펴본다.

$$
Q^*(s,a)
=
\mathbb E\left[
R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')
\mid S_t=s,A_t=a
\right]
$$

의미는 다음과 같다.

$$
\text{현재 행동의 최적 가치}
=
\mathbb E[
\text{즉각적 보상}
+
\text{할인된 최적 미래 가치}
]
$$

다만 현실에서는 환경의 Transition Probability를 정확하게 알지 못하는 경우가 많다.

Chapter 21에서 배웠던 TD Learning처럼 실제로 경험한 전이를 이용하여 이 기댓값을 점진적으로 추정한다. 여기서 최댓값은 Agent가 고를 수 있는 다음 행동에만 적용한다. 환경이 만들어 내는 다음 상태와 보상은 여전히 확률에 따른 기댓값으로 고려한다.

#### 4.2 TD Target 정의

아래 기본 식들은 다음 상태가 비종료 상태인 전이에 대한 식이다. 실제 종료 전이에서는 미래 보상이 없으므로 다음 Action이나 최대 Q를 조회하지 않고 $y\_t=r\_{t+1}$로 처리한다.

Q-Learning의 TD Target은 다음과 같다.

$$
\boxed{
y_t=r_{t+1}+\gamma\max_{a'}Q(s_{t+1},a')
}
$$

여기서 현재 우리가 추정하고 있는 Q-value는 다음과 같다.

$$
Q(s_t,a_t)
$$

그러면 현재 추정치와 새로운 Target 사이의 오차를 계산할 수 있다.

#### 4.3 TD Error 계산

$$
\delta_t
=
r_{t+1}
+
\gamma\max_{a'}Q(s_{t+1},a')
-
Q(s_t,a_t)
$$

- $\delta\_t>0$: Target이 현재 Q 추정값보다 크므로 추정값을 증가시킨다.
- $\delta\_t=0$: Target과 현재 Q 추정값이 같다.
- $\delta\_t<0$: Target이 현재 Q 추정값보다 작으므로 추정값을 감소시킨다.

#### 4.4 Q-Learning Update Equation

TD Error의 부호만으로 참 가치를 과대평가했는지 과소평가했는지가 확정되는 것은 아니다. 관측한 보상과 추정 미래 가치로 구성한 Target에 대한 차이를 나타낸다.

마지막으로 Learning Rate $\alpha$만큼 Q-value를 수정한다.

$$
\boxed{\begin{aligned}
Q(s_t,a_t)\leftarrow{}&Q(s_t,a_t)\\
&+\alpha\left[r_{t+1}+\gamma\max_{a'}Q(s_{t+1},a')-Q(s_t,a_t)\right]
\end{aligned}}
$$

이 식이 이번 Chapter에서 가장 중요한 공식이다.

| 구성 요소 | 의미 |
|---|---|
| $Q(s\_t,a\_t)$ | 현재 추정하고 있는 행동 가치 |
| $r\_{t+1}$ | 실제 환경에서 받은 보상 |
| $\gamma$ | Discount Factor |
| $\max\_{a'}Q(s\_{t+1},a')$ | 다음 상태에서 가장 높은 추정 행동 가치 |
| $\alpha$ | Learning Rate |

결국 기존 TD Learning의 구조는 그대로 유지하고, 미래 가치를 계산하는 방식을 최적 행동 기준으로 바꾼 것이다.

### 5. 실제 숫자로 계산하기

현재 상태와 행동의 Q-value가 다음과 같다고 가정한다.

$$
Q(s_t,a_t)=5
$$

행동을 수행한 결과 즉각적인 보상 $2$를 받았다.

$$
r_{t+1}=2
$$

다음 상태에서는 세 가지 행동이 가능하다.

| 다음 행동 | Q-value |
|---|---|
| A | 8 |
| B | 4 |
| C | −2 |

Hyperparameter는 다음과 같다.

$$
\gamma=0.9,\qquad \alpha=0.1
$$

#### 5.1 다음 상태에서 가장 높은 Q-value 찾기

$$
\max(8,4,-2)=8
$$

#### 5.2 TD Target 계산

$$
y_t=2+0.9\times8=9.2
$$

#### 5.3 TD Error 계산

$$
\delta_t=9.2-5=4.2
$$

#### 5.4 Q-value 업데이트

$$
Q_{\text{new}}=5+0.1\times4.2
$$

$$
\boxed{Q_{\text{new}}=5.42}
$$

여기서 실제로 다음 행동 C를 선택했더라도 Q-Learning의 이번 업데이트 결과는 동일하다.

SARSA였다면 실제 선택한 행동 C의 Q-value인 $-2$를 사용한다.

$$
Q_{\text{SARSA}}
=5+0.1[2+0.9(-2)-5]
$$

$$
\boxed{Q_{\text{SARSA}}=4.52}
$$

### 6. 그렇다면 실제 행동은 어떻게 선택할까?

여기서 아주 중요한 질문이 생긴다.

Q-Learning은 학습할 때 항상 가장 높은 Q-value를 사용하니까 실제 행동도 항상 가장 좋은 행동만 선택하는 걸까?

그렇지는 않다.

Q-Learning에서도 실제 행동을 선택할 때는 일반적으로 $\epsilon$-greedy를 사용할 수 있다.

$$
a_t=\begin{cases}
\text{유효한 행동 중 균등 무작위 선택},&\text{확률 }\epsilon,\\
a_g(s_t),&\text{확률 }1-\epsilon,
\end{cases}\qquad a_g(s)\in\arg\max_a Q(s,a)
$$

예를 들어 다음과 같은 Q-table이 있다고 가정한다.

| State | Action A | Action B | Action C |
|---|---|---|---|
| $s\_1$ | 5 | 2 | 1 |
| $s\_2$ | 3 | 8 | 4 |
| $s\_3$ | 1 | 2 | 9 |

$\epsilon=0.2$이고 현재 상태가 $s\_2$라면,

- 80% 확률로 현재 Q가 가장 높은 Action B를 선택한다.
- 20% 확률로 A, B, C 중 하나를 무작위로 선택한다.

이렇게 환경을 탐험하면서 데이터를 수집한다. 무작위 선택에도 최대 Q의 행동이 포함된다. 따라서 B를 고르는 전체 확률은 $0.8+0.2/3\approx86.67\%$이고, A와 C는 각각 약 $6.67\%$이다.

그런데 수집된 데이터로 Q-value를 업데이트할 때는 다음 상태의 가장 높은 Q-value를 사용한다.

이를 정리하면 두 가지 정책을 구분하게 된다.

| 구분 | Behavior Policy | Target Policy |
|---|---|---|
| 목적 | 실제 행동 및 데이터 수집 | 최적 행동 가치 학습 |
| 행동 기준 | $\epsilon$-greedy | Greedy |
| Exploration | 존재 | 없음 |

![](images/img-002.png){: w="640" }

이처럼 실제 데이터를 수집하는 정책과 학습의 대상이 되는 정책이 다를 수 있는 방법을 **Off-policy Learning**이라고 한다.

SARSA는 On-policy Learning이고, Q-Learning은 Off-policy Learning이다.

> SARSA와 Q-Learning의 실제 탐험 비율은 같은 $\epsilon$으로 설정할 수 있다. 차이는 실제 행동을 강제로 가장 좋은 행동으로 바꾸는지 여부가 아니라, 다음 행동의 가치를 어떤 기준으로 Target에 넣는지이다. Q-Learning의 max는 학습 Target의 기준이며, 실제 행동은 여전히 Behavior Policy가 선택한다. 따라서 Q-Learning이 SARSA보다 항상 유리하다는 뜻은 아니다.
{: .callout .callout-orange data-icon="💡" }

이 부분은 Chapter 25에서 집중적으로 다룰 예정이므로 지금은 이러한 차이가 존재한다는 것까지만 이해하면 된다.

### 7. Q-Learning의 전체 학습 과정

하나의 Episode가 진행되는 과정을 살펴본다.

![](images/img-003.png){: w="640" }

위 그림은 학습 흐름을 요약한 것이다. Q-table은 학습을 시작할 때 한 번 초기화하고 Episode 사이에 유지한다. 실제 종료 전이에서는 다음 Q를 사용하지 않고 받은 보상만 Target으로 삼는다.

여기서 Monte Carlo Method와 다시 비교해 보면,

- Monte Carlo는 Episode가 끝난 후 전체 Return을 계산하여 갱신한다.
- Q-Learning은 하나의 Transition이 발생할 때마다 갱신한다.

즉, Q-Learning은 전체 Episode가 끝날 때까지 기다릴 필요가 없는 **TD Control 알고리즘**이다.

#### 7.1 Q-Learning에 필요한 데이터

$$
\boxed{(s_t,a_t,r_{t+1},s_{t+1})}
$$

SARSA와 달리 다음 상태에서 실제 선택된 $a\_{t+1}$이 업데이트에 필요하지 않다.

다음 상태에 대한 현재 Q-table만 있으면 최대 Q-value를 계산할 수 있기 때문이다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. Python 예제

---

![](images/img-004.png){: w="600" }

- State 수: 5개
- Action 수: 2개 (Left, Right)
- 일반 이동 Reward: -0.1
- 목표 도달 Reward: +1

코드에서는 S0에서 시작하여 S4에 도착하면 실제로 종료한다. S0에서 Left를 선택하면 S0에 머물고, 목표 도달 전에는 -0.1, 목표에 진입한 전이에서는 +1만 받는다.

먼저 SARSA와 Q-Learning의 Target 부분을 직접 구현해 본 뒤, 아래 예제와 비교할 수 있다. 두 알고리즘은 같은 $\epsilon=0.1$, $\gamma=0.9$, $\alpha=0.1$로 2,000개 Episode를 학습한다.

```py
# Line world. SARSA / Q-learning 공통 환경.
# states: S0 S1 S2 S3 S4
# actions: Left, Right
# gamma: 0.9   (학습 쪽에서 씀. step 안에는 안 넣음)

# 경계: S0에서 Left면 S0에 그대로 머문다.
# 종료: S4에 도착하는 순간 에피소드가 끝난다. S4에서는 행동을 고르지 않는다.
# 보상: 도착이 아닌 이동은 -0.1 (S0에 머무는 Left도 이동이므로 -0.1)
#       S3에서 Right로 S4에 들어가는 전이만 +1, 그리고 종료.

# S0(Start) -> S1 -> S2 -> S3 -> S4(Goal, terminal)

import random

ACTIONS = ("Left", "Right")
GAMMA = 0.9
ALPHA = 0.1
EPSILON = 0.1
EPISODES = 2000

#step function
def step(state, action):
    if state == 0 and action == "Left":
        return 0, -0.1, False
    elif state == 0 and action == "Right":
        return 1, -0.1, False
    elif state == 1 and action == "Left":
        return 0, -0.1, False
    elif state == 1 and action == "Right":
        return 2, -0.1, False
    elif state == 2 and action == "Left":
        return 1, -0.1, False
    elif state == 2 and action == "Right":
        return 3, -0.1, False
    elif state == 3 and action == "Left":
        return 2, -0.1, False
    elif state == 3 and action == "Right":
        return 4, 1, True
    elif state == 4:
        return 4, 0, True
    else:
        raise ValueError(f"Invalid state: {state}, action: {action}")

# reset the q
def new_q():
    return {
        state: {"Left": 0.0, "Right": 0.0}
        for state in range(4)
    }


def choose_action(state, q, epsilon):
    if random.random() < epsilon:
        return random.choice(ACTIONS)
    if q[state]["Right"] >= q[state]["Left"]:
        return "Right"
    return "Left"

# Q learning
def q_learning(episodes=EPISODES):
    q = new_q()
    for _ in range(episodes):
        state = 0
        done = False
        while not done:
            action = choose_action(state, q, EPSILON)
            next_state, reward, done = step(state, action)
            if done:
                target = reward
            else:
                target = reward + GAMMA * max(q[next_state].values())
            q[state][action] += ALPHA * (target - q[state][action])
            state = next_state
    return q

# Sarsa
def sarsa(episodes=EPISODES):
    q = new_q()
    for _ in range(episodes):
        state = 0
        action = choose_action(state, q, EPSILON)
        done = False
        while not done:
            next_state, reward, done = step(state, action)
            if done:
                target = reward
            else:
                next_action = choose_action(next_state, q, EPSILON)
                target = reward + GAMMA * q[next_state][next_action]
            q[state][action] += ALPHA * (target - q[state][action])
            state = next_state
            if not done:
                action = next_action
    return q


def show(title, q):
    print(title)
    for state in range(4):
        left = q[state]["Left"]
        right = q[state]["Right"]
        greedy = "Right" if right >= left else "Left"
        print(f"  S{state}  Left {left:7.3f}  Right {right:7.3f}  -> {greedy}")


if __name__ == "__main__":
    random.seed(0)
    show("Q-learning", q_learning())
    random.seed(0)
    show("SARSA", sarsa())

```

<div class="notion-gap" style="--gap: 2"></div>

### 9. 지금까지 배운 알고리즘 비교

| 알고리즘 | 학습 대상 | 업데이트 기준 |
|---|---|---|
| Monte Carlo Prediction | $V(s)$ | 실제 전체 Return |
| TD(0) Prediction | $V(s)$ | $r+\gamma V(s')$ |
| SARSA | $Q(s,a)$ | $r+\gamma Q(s',a')$ |
| **Q-Learning** | $Q(s,a)$ | $r+\gamma\max\_{a'}Q(s',a')$ |

### 10. Physical AI에서는 어떻게 적용될까?

**로봇 Failure Recovery**를 예시로 생각할 수 있다.

로봇이 물건을 옮기던 중 바닥에 떨어뜨렸다.

[로봇 팔 참고 이미지](https://images.openai.com/static-rsc-4/uzj-50E0v9UK4ovf0hNY9jIpgJ757l8fIDE3FRA3hlBvH5v-jlUhlcxGgzKlFFJSwQD0MjKYhnxi9VHFrDhufZspDlxxbYbz2YthW_yvo94S6xYzuysW4J-G1Wo_szGXLhn7WAKZOsIG4K45o1lInPBpssAjFdi_e-DXLlVFvHk?purpose=inline)

#### 현재 상태

현재는 물건을 떨어뜨린 실패 상태이다.

복구 행동을 선택해야 한다.

복구 행동을 다음과 같이 정의할 수 있다.

| Recovery Action | 추정 Q-value (예시) |
|---|---|
| 물건 다시 집기 | 8.5 |
| 물건을 가까운 위치로 밀기 | 5.2 |
| 기존 작업 계속 수행 | −3.0 |
| 초기 위치로 돌아가기 | 2.0 |

설명을 위한 가상의 Q-value이며 실제 실험 결과는 아니다.

이때 Q-Learning은 다양한 Recovery Action을 탐험하며, 어떤 행동이 최종적으로 높은 누적 보상을 가져오는지 학습할 수 있다.

여기서 연구 중인 Reward Model과 연결하는 가상 사례를 생각할 수도 있다.

$$
r_{t+1}=p_{t+1}-p_t
$$

여기서 $p\_t$는 가정한 작업 진행률 점수이며, 환경의 전이 확률 P와 다른 기호이다. 이처럼 진행률 변화량을 보상으로 정의했다면, Q-Learning은 단순히 현재 진행률을 가장 많이 증가시키는 행동이 아니라 **미래까지 고려했을 때 기대 누적 보상이 가장 높은 행동**을 찾는 데 사용될 수 있다.

할인율이 $\gamma=1$이고 진행률 차이만 보상으로 쓴다면, 종료까지의 합은 다음처럼 처음과 마지막 진행률의 차이가 된다.

$$
\sum_{k=t}^{T-1}(p_{k+1}-p_k)=p_T-p_t
$$

같은 진행률로 끝나는 경로들의 속도나 위험을 구분하려면 추가적인 설계가 필요하다. $\gamma<1$에서는 할인 누적 보상이 단순한 종점 차이와 달라진다.

다만 Reward 설계와 할인율에 따라 최적화되는 목표는 달라진다. 진행률 추정에 오차가 있을 수 있으며, 이런 보상이 원래 성공 목표를 그대로 보존하거나 실제 성능을 개선한다고 검증된 것은 아니다.

#### 10.1 VLA에 적용하는 경우

원리적으로는 가능하지만, 지금 배운 Tabular Q-Learning을 그대로 적용하는 것은 현실적으로 어렵다.

VLA에서는 다음과 같은 복잡한 관측 및 행동 공간을 다뤄야 하기 때문이다.

- 카메라 이미지
- 관절 각도 및 위치
- End-effector의 연속적인 이동과 회전
- 자연어 Instruction

상태와 행동의 조합이 너무 많거나 연속적이어서 Q-table을 직접 구성하기 어렵다.

반면 Orchestrator의 고수준 Skill 선택이나 제한된 Recovery Action 선택처럼 행동 공간을 이산적인 형태로 정의한다면 Q-Learning을 적용할 여지가 있다. 표를 쓰려면 상태도 다룰 수 있는 크기로 추상화해야 하며, 큰 관측 공간이 남아 있다면 별도의 함수 근사가 필요하다.

이러한 Q-table의 한계를 극복하기 위해 등장하는 개념이 이후에 배울 Function Approximation이다.

### 11. 이번 챕터 핵심 요약

![](images/img-005.png){: w="640" }

참고: [Sutton & Barto, §6.5 — Q-Learning](https://web.stanford.edu/class/psych209/Readings/SuttonBartoRL.pdf)
