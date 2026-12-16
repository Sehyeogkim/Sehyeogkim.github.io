---
layout: post
title: "Deep RL (5) - Double DQN, Dueling DQN & Prioritized Experience Replay"
date: 2026-12-16 18:45:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, dqn, double-dqn, dueling-dqn, prioritized-experience-replay, importance-sampling]
description: "Part 4 Deep RL의 마지막 Chapter. 기본 DQN의 목표값 계산, Q-value 표현, 경험 샘플링을 각각 바꾼 Double DQN, Dueling DQN, Prioritized Experience Replay를 정리한다. 최댓값에서 생기는 과대평가 편향, Value/Advantage Stream과 평균 빼기, Priority 기반 샘플링과 Importance Sampling 보정을 숫자 예제와 PyTorch 코드로 살펴보고, 로봇 실패·복구 데이터와의 연결까지 다룬다."
permalink: /blog/robotics/reinforcement-learning/rl-deep-5-double-dueling-dqn-per/
media_subpath: /blog/robotics/reinforcement-learning/rl-deep-5-double-dueling-dqn-per/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 26 | Function Approximation |
| 27 | Q-Table의 한계와 신경망의 필요성 |
| 28 | DQN (Deep Q-Network) |
| 29 | Experience Replay & Target Network |
| **30** | **Double DQN, Dueling DQN & Prioritized Experience Replay** |

## Chapter 30. Double DQN, Dueling DQN & Prioritized Experience Replay

---

Part 4의 마지막 챕터이다. 기본 DQN에서 **목표값을 계산하는 방법**, **Q-value를 표현하는 방법**, **학습할 경험을 뽑는 방법**을 각각 바꿔 본다.

![](images/img-001.png){: w="717" }

<div class="notion-gap" style="--gap: 1"></div>

### 1. Double DQN · Q-value는 왜 과대평가될까?

---

기본 DQN은 다음 상태에서 Target Network가 예측한 Q-value 중 최댓값을 TD Target에 넣는다. 그런데 Q-value는 오차가 있는 추정값이다. 실제 가치가 높은 행동도, 우연히 오차가 양수인 행동도 최댓값으로 선택될 수 있다.

예를 들어 행동 A와 B의 실제 Q-value가 각각 5라고 가정한다. 두 행동의 추정값이 서로 독립적으로 3 또는 7이 될 확률이 각각 50%라면, 아래 네 경우는 같은 확률로 발생한다.

| 상황 | A의 추정 Q | B의 추정 Q | 최대 Q |
|---|---|---|---|
| 1 | 3 | 3 | 3 |
| 2 | 3 | 7 | 7 |
| 3 | 7 | 3 | 7 |
| 4 | 7 | 7 | 7 |

각 행동의 추정값은 평균 5이지만, 매번 더 큰 값만 고르면 평균은 $(3+7+7+7)/4=6$이 된다. 이것이 최댓값을 취하는 과정에서 생길 수 있는 **Overestimation Bias(과대평가 편향)**이다.

$$
\mathbb E\!\left[\max_a\hat Q(s,a)\right]
\ge
\max_a\mathbb E\!\left[\hat Q(s,a)\right]
$$

### 2. Double DQN · 행동 선택과 가치 평가를 분리하기

여기서 말하는 행동 선택은 **TD Target을 만들 때 다음 상태에서 어떤 행동의 Q-value를 쓸지 정하는 과정**이다.

| 방식 | 다음 행동을 고르는 네트워크 | 그 행동의 Q-value를 읽는 네트워크 |
|---|---|---|
| DQN | Target Network | Target Network |
| Double DQN | Online Network | Target Network |

Double DQN은 기본 DQN에 이미 있던 두 네트워크에 역할을 나눠 준다. Online Network에서 우연히 높게 나온 값 때문에 행동이 선택되더라도, 그 값 자체를 Target으로 쓰는 대신 Target Network에서 같은 행동의 값을 읽는다.

### 3. Double DQN의 TD Target

Online Network에서 다음 상태의 Greedy 행동 $a\_{\mathrm{sel}}$을 하나 고른다. 여기서 Greedy는 현재 추정값을 기준으로 한 선택이다.

$$
a_{\mathrm{sel}}\in\arg\max_{a'}Q_\theta(s_{t+1},a')
$$

$$
\begin{aligned}
y_t^{\mathrm{DQN}}
&=r_{t+1}+\gamma(1-d_t)\max_{a'}Q_{\theta^-}(s_{t+1},a'),\\
y_t^{\mathrm{DDQN}}
&=r_{t+1}+\gamma(1-d_t)Q_{\theta^-}(s_{t+1},a_{\mathrm{sel}}).
\end{aligned}
$$

$d\_t$는 실제 종료 여부이다. 종료 전이에서는 두 방식 모두 보상만 Target으로 사용한다. Target Network는 Online Network의 가중치를 주기적으로 복사하므로 두 네트워크의 추정 오차는 서로 관련될 수 있다. 행동 선택과 평가를 나누면 과대평가를 완화할 수 있으며, 효과의 크기는 추정 오차에 따라 달라진다.

### 4. 실제 숫자로 비교하기

보상은 2, 할인율은 0.9이고 에피소드가 계속되는 전이라고 가정한다. 두 네트워크의 다음 상태 출력은 아래와 같다.

| 행동 | Online Q | Target Q |
|---|---|---|
| A | 6 | 8 |
| B | 9 | 5 |
| C | 4 | 3 |
| 방식 | 선택 | Target에서 읽은 Q | TD Target |
| DQN | Target의 최댓값을 내는 A | 8 | $2+0.9\times8=9.2$ |
| Double DQN | Online의 최댓값을 내는 B | 5 | $2+0.9\times5=6.5$ |

같은 전이에 같은 두 네트워크를 놓고 비교하면, Double DQN에서 읽는 값은 Target 출력 중 하나이므로 기본 DQN이 사용하는 Target 최댓값을 넘지 않는다. Online이 고른 행동도 Target에서 최대라면 두 결과는 같다. 이 예제가 보여 주는 것은 **같은 출력으로 목표값을 계산하는 방식의 차이**이다.

### 5. Dueling DQN · 상태 가치와 행동 차이를 따로 나타내기

로봇이 목표 바로 위에서 물체를 잡고 있는 상황과, 물체를 이미 떨어뜨린 상황을 생각한다. 행동 후보를 비교하기 전에, 상태 자체가 앞으로의 보상에 유리한 정도가 두 상황에서 다를 수 있다.

![](images/img-002.png){: w="820" }

_State A는 목표 위치 위에서 물체를 잡은 상태이고, State B는 물체를 그릇 밖에 떨어뜨린 상태이다. 오른쪽 장면은 설명을 위한 생성 이미지이다._

Dueling DQN은 한 상태의 여러 행동이 공통으로 가지는 기준값과, 행동마다 달라지는 값을 따로 표현한 후 합쳐서 Q-value를 만든다.

<div class="notion-gap" style="--gap: 1"></div>

### 6. Advantage Function의 의미

정책 $\pi$에서 상태 가치 $V^\pi(s)$는 그 상태부터 정책을 따를 때의 기대 Return이다. 행동 가치 $Q^\pi(s,a)$는 첫 행동을 $a$로 정하고, 그다음부터 정책을 따를 때의 기대 Return이다. 두 값의 차이가 Advantage이다.

$$
A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s),
\qquad
Q^\pi(s,a)=V^\pi(s)+A^\pi(s,a)
$$

아래 예에서는 정책이 세 행동을 같은 확률로 고른다. $Q^\pi$가 $[5,8,2]$라면 $V^\pi$는 평균인 5이고, 행동 B의 Advantage는 $8-5=3$이다.

![](images/img-003.png){: w="714" }

일반적으로 $V^\pi(s)=\sum\_a\pi(a\mid s)Q^\pi(s,a)$이므로 기준값은 정책의 행동 확률에 따라 달라진다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. Dueling DQN 아키텍처

---

상태를 입력받는 Feature Encoder를 공유한 뒤, 하나의 Q-Network 내부를 두 Stream으로 나눈다. Value Stream은 상태당 숫자 하나를, Advantage Stream은 행동당 숫자 하나를 출력한다. Aggregation Layer에서 두 결과를 합쳐 행동별 Q-value를 만든다.

![](images/img-004.png){: w="667" }

Double DQN이 **Online과 Target의 역할**을 나누는 것이라면, **Dueling은 한 네트워크 안의 출력 구조를 바꾼다**. 완성된 Q-value는 기존처럼 행동 선택이나 TD Target 계산에 사용할 수 있다.

> Q를 “이 상태가 전반적으로 얼마나 좋은가”, “여기서 어떤 행동이 상대적으로 더 좋은가”로 나눠 배우자라는 의미이다.
{: .callout .callout-brown data-icon="💡" }

> 예를들어서,
>
> **물체를 떨어뜨린 상태에서의 공통 기준값**이 $V$이고, **다시 집기와 그대로 진행하기가 그 기준보다 각각 얼마나 유리하거나 불리한지**가 Advantage.
>
> 공통 기준이 $V=2$이고, 다시 집기의 Advantage가 $+3$, 그대로 진행하기의 Advantage가 $-3$이면, 최종 Q는 각각 **5와 −1 으로 해석 된다**. 같은 실패 상태에서 출발해도, 어떤 행동을 하느냐에 따라 이후 기대 보상이 달라지는 것.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 8. Advantage의 평균을 빼는 이유

---

단순히 $Q=V+A$로 결합하면, 모든 행동의 $A$에 같은 상수를 더하고 $V$에서 그만큼 빼도 Q는 그대로이다. 그래서 행동별 출력에서 평균을 빼고, 공통 성분을 Value Stream에 맡긴다.

$$
Q_\theta(s,a)=V_\theta(s)+
\left[
A_\theta(s,a)-\frac{1}{|\mathcal A|}\sum_{a'}A_\theta(s,a')
\right]
$$

$V\_\theta(s)=5$이고 Advantage Stream 출력이 $[1,4,-2]$라면 평균이 1이어서 다음과 같이 계산된다.

| 행동 | Advantage Stream 출력 | 평균을 뺀 값 | 최종 Q |
|---|---|---|---|
| A | 1 | 0 | 5 |
| B | 4 | 3 | 8 |
| C | −2 | −3 | 2 |

이 구조에서 $V\_\theta(s)$는 **모델이 출력한 행동별 Q-value의 단순 평균**이다. 평균을 뺀 Advantage는 이 단순 평균에 대한 차이이다. 앞 절의 $A^\pi$는 정책의 확률로 가중평균한 $V^\pi(s)$를 기준으로 한다. 두 Stream은 별개의 정답을 받는 대신 최종 Q-value의 TD Loss로 함께 학습한다.

<div class="notion-gap" style="--gap: 1"></div>

### 9. PER · 모든 경험을 같은 확률로 뽑아야 할까?

---

균일 Replay는 버퍼에 전이가 $N$개 있을 때 한 번의 추출에서 각각 $1/N$의 확률을 부여한다. `PER(Prioritized Experience Replay)`는 이 확률을 바꿔, **현재 예측 Q와 TD Target의 차이가 큰 경험**을 더 자주 뽑을 수 있게 한다. (그러니까 buffer layer에서 차이가 큰 녀석들을 더 자주 뽑는다 아 이해됐다. 그러니까 학습속도에 관련된거네, 그런 녀석들은 gradient가 크고, 먼저 처리하면 빠르게 학습 할 수 있다.)

$$
<table>
<tr><td>\delta_i</td><td>=</td><td>y_i-Q_\theta(s_i,a_i)</td></tr>
</table>
$$

예를 들어 이미 잘 예측하는 정상 접근과 아직 잘 예측하지 못하는 복구 행동이 있다면, 후자의 TD Error가 더 커서 더 자주 뽑힐 수 있다. 환경의 잡음이나 잘못 기록한 보상도 큰 TD Error를 만들 수 있으므로, 큰 오차는 재학습할 후보를 고르는 신호로 이해한다.

<div class="notion-gap" style="--gap: 1"></div>

### 10. Priority와 샘플링 확률 계산

---

#### 10.1 오차를 Priority로 바꾸기

작은 양수 $\varepsilon$을 더해 오차가 0인 전이도 뽑힐 가능성을 남긴다.

$$
p_i=|\delta_i|+\varepsilon,\qquad
P(i)=\frac{p_i^{\alpha_{\mathrm{PER}}}}
{\sum_{j=1}^{N}p_j^{\alpha_{\mathrm{PER}}}}
$$

$\alpha\_{\mathrm{PER}}=0$이면 균일 샘플링이고, 1이면 Priority에 비례한다. $\alpha\_{\mathrm{PER}}$는 샘플링 강도를 조절하며 Optimizer의 Learning Rate와 역할이 다르다.

#### 10.2 예제

$\varepsilon=0.1$, $\alpha\_{\mathrm{PER}}=1$이면 Priority 합은 12이다.

| 경험 | TD Error | Priority | 한 번 뽑힐 확률 |
|---|---|---|---|
| 1 | 0.9 | 1 | 8.33% |
| 2 | −1.9 | 2 | 16.67% |
| 3 | 2.9 | 3 | 25% |
| 4 | −5.9 | 6 | 50% |

경험 4는 균일 샘플링에서 25%였던 추출 확률이 50%로 올라간다.

### 11. Importance Sampling을 쓰는 이유

---

자주 뽑히는 경험에 같은 Loss 가중치를 주면 그 경험이 학습에 더 많이 반영된다. 균일 샘플링을 기준으로 이 차이를 보정하기 위해, 경험별 Loss에 다음 가중치를 곱한다.

$$
w_i=\left(\frac{1/N}{P(i)}\right)^\beta,
\qquad
L(\theta)=\frac{1}{2B}\sum_{k=1}^{B}w_{i_k}\delta_{i_k}^{\,2}
$$

$\beta=0$이면 모든 가중치가 1이고, $\beta=1$이면 정규화하기 전 가중치로 균일 기준의 기댓값을 복원할 수 있다. 위 예에서 $\beta=1$이면 경험 4의 가중치는 $1/(4\times0.5)=0.5$, 경험 1의 가중치는 $1/(4\times(1/12))=3$이다.

구현에서는 가중치를 최대값으로 나누어 크기를 조절하기도 한다. 아래 코드는 현재 버퍼 전체에서 계산한 최대 가중치로 나눈다. 고정된 버퍼와 샘플링 확률에서는 모든 가중치를 같은 상수로 나누므로 Loss의 전체 크기가 달라진다. 여기서 보정하는 대상은 **Replay Buffer에서 전이가 뽑힐 확률**이다.

### 12. PER의 전체 학습 흐름

새 전이를 우선순위와 함께 버퍼에 넣고, 우선순위에 비례해 Batch를 뽑는다. 뽑힌 전이의 TD Error로 가중 Loss를 계산해 신경망을 학습한 뒤, 그 TD Error를 사용해 샘플의 Priority를 갱신한다.

![](images/img-005.png){: w="664" }

처음에는 아직 TD Error를 계산하지 않은 새 전이에 높은 초기 Priority를 줄 수 있다. 여러 번 학습하면서 오차가 줄어든 전이는 Priority도 낮아지고, 다른 경험이 뽑힐 상대 확률이 높아질 수 있다.

### 13. Python 구현

#### 13.1 Double DQN

```py
with torch.no_grad():

    # Online Network로 행동 선택
    next_actions = online_net(
        next_states
    ).argmax(dim=1, keepdim=True)

    # Target Network로 선택된 행동 평가
    next_q = target_net(
        next_states
    ).gather(1, next_actions).squeeze(1)

    targets = (
        rewards
        + gamma * (1 - terminated.float()) * next_q
    )
```

Online 출력에서 다음 행동의 인덱스를 고르고, Target 출력에서 같은 인덱스의 값을 가져온다. TD Target 계산은 미분을 기록하지 않는다.

#### 13.2 Dueling DQN

```py
import torch
import torch.nn as nn


class DuelingDQN(nn.Module):

    def __init__(self, state_dim, n_actions):
        super().__init__()

        self.encoder = nn.Sequential(
            nn.Linear(state_dim, 64),
            nn.ReLU()
        )

        # State Value Stream
        self.value = nn.Sequential(
            nn.Linear(64, 64),
            nn.ReLU(),
            nn.Linear(64, 1)
        )

        # Advantage Stream
        self.advantage = nn.Sequential(
            nn.Linear(64, 64),
            nn.ReLU(),
            nn.Linear(64, n_actions)
        )

    def forward(self, state):

        features = self.encoder(state)

        value = self.value(features)

        advantage = self.advantage(features)

        q_values = (
            value
            + advantage
            - advantage.mean(dim=-1, keepdim=True)
        )

        return q_values
```

Value Stream은 상태마다 스칼라 하나를, Advantage Stream은 행동 개수만큼 값을 출력한다. 평균은 각 상태의 행동 축에서 계산한다.

#### 13.3 Prioritized Experience Replay

```py
import numpy as np

priorities = np.array([1.0, 2.0, 3.0, 6.0])

alpha_per = 0.6
beta = 0.4
batch_size = 3

# Priority를 샘플링 확률로 변환
probabilities = priorities ** alpha_per
probabilities /= probabilities.sum()

# 확률에 비례하여 샘플링
indices = np.random.choice(
    len(priorities),
    size=batch_size,
    replace=True,
    p=probabilities
)

# Importance Sampling 보정 Weight
all_weights = (len(priorities) * probabilities) ** (-beta)
weights = all_weights[indices] / all_weights.max()

# indices에 해당하는 Transition을 불러와 학습
```

이 코드는 확률에 비례한 복원 추출과 표본별 가중치 계산을 보여 준다. 같은 전이가 한 Batch에 두 번 들어갈 수 있으며, 전체 학습에서는 전이별 Loss에 가중치를 적용하고 최근 TD Error로 Priority를 갱신한다.

### 14. 세 가지 기법을 하나의 DQN에 적용하기

![](images/img-006.png){: w="666" }

PER로 어떤 전이를 꺼낼지 정하고, Dueling 구조로 Q-value를 출력하고, Double DQN 방식으로 TD Target을 계산한 다음 가중 Loss로 Online Network를 갱신할 수 있다. 그림의 Target 수식은 비종료 전이의 경우이다.

### 15. Physical AI · 실패 경험을 더 자주 학습하려면?

---

정상 수행이 90%, 실패와 복구가 각각 5%인 로봇 버퍼를 가정한다. 균일 샘플링을 사용하면 전체적으로 정상 수행 데이터가 가장 자주 뽑힌다.

![](images/img-007.png){: w="666" }

PER는 실패와 복구 중 TD Error가 큰 전이를 더 자주 뽑을 수 있다. 목표가 **오차 크기와 관계없이 실패·복구를 일정 비율로 포함하는 것**이라면, 해당 Label을 기준으로 Batch를 구성하는 Failure-aware Sampling을 고려할 수 있다. 두 기준을 결합한다면 어떤 그룹에서 몇 개를 뽑고, 그 그룹 안에서 어떤 전이에 우선순위를 줄지 정해야 한다.

**다음 Part 5. Policy Gradient**

Part 4에서는 신경망으로 가치 함수를 추정하고, 그 값에서 행동 선택 규칙을 만드는 방법을 살펴봤다. Chapter 31부터는 정책 자체를 직접 학습하는 방법으로 넘어간다.
