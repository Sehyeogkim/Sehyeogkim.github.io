---
layout: post
title: "Policy Gradient (2) - Deterministic vs. Stochastic Policy"
date: 2026-12-17 16:28:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, policy-gradient, deterministic-policy, stochastic-policy, gaussian-policy, exploration]
description: "같은 상태를 넣으면 항상 같은 행동을 내는 결정론적 정책과, 분포에서 행동을 샘플링하는 확률적 정책을 비교한다. Gaussian Policy의 평균과 표준편차, DQN·DDPG·PPO의 탐험 방법, PyTorch 구현과 log probability, VLA의 행동 생성 방식까지 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-pg-2-deterministic-vs-stochastic-policy/
media_subpath: /blog/robotics/reinforcement-learning/rl-pg-2-deterministic-vs-stochastic-policy/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 31 | Value-based vs. Policy-based Method |
| **32** | **Deterministic vs. Stochastic Policy** |
| 33 | Policy Gradient Theorem |
| 34 | REINFORCE |
| 35 | Baseline, Bias, Variance |
| 36 | Actor-Critic |
| 37 | Advantage Actor-Critic (A2C, A3C) |
| 38 | GAE (Generalized Advantage Estimation) |

## Chapter 32. Deterministic vs. Stochastic Policy

---

지난 챕터에서는 정책이 상태를 입력받아 행동을 생성한다는 것을 배웠다. 이번에는 **같은 상태를 반복해서 입력했을 때 정책이 행동을 어떻게 정하는지** 살펴본다.

![](images/img-001.png){: w="720" }
_각 줄은 같은 상태에서 행동을 다시 생성한 독립적인 예시이다. 왼쪽은 같은 행동을 반복하고, 오른쪽은 같은 분포에서 서로 다른 접근 행동을 샘플링한다._

<div class="notion-gap" style="--gap: 1"></div>

### 1. 직관적으로 이해하기

---

로봇이 테이블 위의 컵을 집으려는 상태 $s$를 생각한다. 정책의 파라미터와 입력을 그대로 두고, 행동 생성만 여러 번 반복한다.

> - **Deterministic Policy(결정론적 정책)**는 같은 입력에서 같은 행동을 정한다.
> - **Stochastic Policy(확률적 정책)**는 같은 입력에서 행동 분포를 정하고, 그 분포에서 행동을 샘플링한다. 따라서 실행할 때마다 행동이 달라질 수 있다.
{: .callout .callout-blue data-icon="💡" }

이 구분은 정책의 행동 생성 규칙에 대한 것이다. 실제 환경에서 같은 행동을 실행했을 때 다음 상태가 달라질 수 있는지는 환경의 전이 특성에 달려 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Deterministic Policy

---

#### 2.1 수학적 정의

결정론적 정책은 상태에서 하나의 행동으로 대응되는 함수이다.

$$
a_t=\mu_\theta(s_t)
$$

예를 들어 `End-effector`의 이동량을 미터 단위로 다음과 같이 출력한다고 가정한다.

$$
\mu_\theta(s_t)=
\begin{bmatrix}
0.02\\
0.03\\
-0.01
\end{bmatrix}
$$

| 실행 | $\Delta x$ | $\Delta y$ | $\Delta z$ |
|---|---|---|---|
| 1 | 0.02 | 0.03 | −0.01 |
| 2 | 0.02 | 0.03 | −0.01 |
| 3 | 0.02 | 0.03 | −0.01 |
| 4 | 0.02 | 0.03 | −0.01 |

동일한 입력과 고정된 파라미터를 사용하면 반복 실행해도 같은 벡터를 얻는다.

#### 2.2 특징과 탐험

행동이 일관되어 반복적인 제어를 표현하기 쉽고, 행동 분포에서 샘플링하는 단계를 거치지 않는다. 학습 중 여러 행동을 경험하려면 출력 행동에 탐험 노이즈를 더하는 등의 전략을 사용할 수 있다. 결정론적 Actor를 사용하는 대표적인 알고리즘은 DDPG와 TD3이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Stochastic Policy

---

확률적 정책은 상태마다 행동의 분포를 정의한다.

$$
a_t\sim\pi_\theta(\cdot\mid s_t)
$$

$\sim$는 오른쪽 분포에서 샘플링한다는 뜻이다. 이산 행동에서는 각 행동의 선택 확률을 나타낸다.

| 행동 | 선택 확률 |
|---|---|
| 왼쪽 이동 | 20% |
| 오른쪽 이동 | 10% |
| 앞으로 이동 | 60% |
| 그리퍼 닫기 | 10% |

연속 행동에서는 Gaussian 같은 분포로 행동을 표현할 수 있다. 1차원 Gaussian 정책의 예시는 다음과 같다.

$$
a_t\sim\mathcal N\!\left(\mu_\theta(s_t),\sigma_\theta^2(s_t)\right),
\qquad \sigma_\theta(s_t)>0
$$

연속 행동에서 $\pi\_\theta(a\mid s)$는 확률밀도를 뜻한다. 평균과 표준편차가 같아도 분포에서 새로 샘플링하면 다른 행동을 얻을 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Gaussian Policy의 평균과 표준편차

---

행동이 1차원 이동량이며 평균이 5 cm, 표준편차가 2 cm인 정책을 가정한다.

$$
\mu=0.05\text{ m},\qquad \sigma=0.02\text{ m}
$$

![](images/img-002.png){: w="720" }
_같은 입력과 고정된 파라미터에서, 결정론적 정책은 같은 이동량을 출력하고 확률적 정책은 같은 분포에서 새 이동량을 뽑는다. 숫자는 설명용 예시이다._

**평균 $\mu$**는 이 Gaussian 행동 분포의 중심이다. **표준편차 $\sigma$**는 그 중심 주위로 샘플이 얼마나 넓게 퍼지는지를 나타낸다. 그림 오른쪽의 행동 네 개는 분포에서 나올 수 있는 값을 예시로 적은 것이다.

정책의 표준편차도 학습할 수 있다. 구현에 따라 상태마다 다른 표준편차를 출력하거나, 모든 상태가 공유하는 표준편차를 학습하거나, 고정된 값을 사용할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 확률적 정책과 Exploration

---

확률적 정책을 사용하는 주요 이유 중 하나는 탐험이다. 지금 평균적으로 생성하는 행동보다 더 좋은 행동이 주변에 있을 수 있으므로, 다양한 행동을 시도하며 보상을 관측한다.

| 같은 평균에서의 비교 | 행동 샘플의 특징 |
|---|---|
| 작은 표준편차 | 현재 평균 주변에 집중된다. |
| 큰 표준편차 | 더 넓은 범위로 퍼진다. |

표준편차가 크면 다른 행동을 경험할 가능성이 커지지만, 효과적인 새 상태를 발견할지는 환경과 정책에 따라 달라진다. 이미 잘 학습한 행동의 일관성과 탐험 범위를 함께 고려해야 한다.

![](images/img-003.png){: w="645" }

방법론들 별로, Exploration 하는 방법은 위와 같다.

- DQN: ε-greedy라는 외부 전략으로 탐색
- DDPG: 결정론적 행동에 노이즈를 더해서 탐색
- PPO: 확률적 정책 자체를 통해 탐색

> 즉 결정론적이라고 exploration을 못하는게 아니다.
{: .callout .callout-blue data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. 보상으로 정책 분포를 개선하기

---

초기 정책이 다음과 같다고 가정한다.

$$
a\sim\mathcal N(2,1^2)
$$

행동을 여러 번 시도했더니 5 부근의 행동에서 높은 `Return`이 관측되었다면, 학습 신호를 이용해 그 부근의 행동이 더 자주 생성되도록 정책을 바꿀 수 있다. 예를 들어 평균이 2에서 5 쪽으로 이동할 수 있다.

학습 결과에 따라 평균과 표준편차가 함께 변한다. 표준편차는 최적화 목적과 데이터에 따라 커지거나 작아질 수 있다. 그렇다면 다음의 질문이 들 수 있다.

> > 관측한 행동과 그 보상을 이용해 신경망의 파라미터를 어떻게 조정하면, 더 좋은 행동이 자주 생성될까?
{: .callout .callout-blue data-icon="💡" }

이 질문을 수학적으로 다루는 것이 다음 챕터의 `Policy Gradient Theorem`이다.

(실제 파라미터 조정 방식)

<div class="notion-gap" style="--gap: 1"></div>

### 7. Python 구현

---

#### 7.1 Deterministic Policy

8차원 상태에서 3차원 행동 벡터를 출력하는 예시이다.

```py
import torch
import torch.nn as nn

policy = nn.Sequential(
    nn.Linear(8, 128),
    nn.ReLU(),
    nn.Linear(128, 3)
)

state = torch.randn(8)

for _ in range(3):
    action = policy(state)
    print(action)
```

루프 밖에서 한 번 만든 상태를 반복 입력하므로, 고정된 신경망은 세 번 모두 같은 행동을 출력한다.

#### 7.2 Stochastic Policy

앞 코드의 import 문을 사용한다. 아래 모델은 상태에서 평균과 표준편차를 계산하고, 행동 차원마다 독립적인 Normal 분포를 만든다. 세 차원을 함께 보면 대각 공분산 Gaussian 정책이다.

```py
from torch.distributions import Normal

class GaussianPolicy(nn.Module):
    def __init__(self):
        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(8, 128),
            nn.ReLU()
        )

        self.mean_head = nn.Linear(128, 3)
        self.std_head = nn.Linear(128, 3)

    def forward(self, state):
        h = self.network(state)

        mean = self.mean_head(h)
        log_std = self.std_head(h).clamp(-5, 2)
        std = log_std.exp()

        return Normal(mean, std)
```

모델은 log 표준편차를 출력한다. 지수함수로 변환하면 표준편차를 양수로 만들 수 있으며, 코드의 clamp는 log 표준편차 범위를 제한한다.

```py
policy = GaussianPolicy()
state = torch.randn(8)

distribution = policy(state)

for _ in range(3):
    action = distribution.sample()
    print(action)
```

이 코드는 동일한 상태에서 분포를 한 번 만들고, 그 분포로부터 세 번 샘플링한다. 따라서 평균과 표준편차를 다시 계산하지 않아도 행동이 달라질 수 있다.

#### 7.3 생성한 행동의 로그 확률밀도

```py
action = distribution.sample()

log_prob = distribution.log_prob(action).sum(-1)
```

`distribution.log_prob(action)`은 행동 차원별 로그 확률밀도를 계산한다. 세 차원을 독립으로 가정했으므로 이를 더하면 행동 벡터 전체의 로그 확률밀도가 된다. 이 값이 앞으로 Policy Gradient와 PPO의 학습식에 등장한다.

실제 로봇의 행동 범위를 적용할 때는 분포에서 뽑은 값을 유효한 제어 범위로 변환하는 과정도 함께 고려한다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. 주요 강화학습 알고리즘 비교

---

| 알고리즘 | 정책 또는 행동 선택 방식 |
|---|---|
| DQN | Q-value에서 Greedy 또는 $\epsilon$-greedy 규칙을 구성한다. |
| REINFORCE | 확률적 정책을 학습한다. |
| A2C / A3C | 일반적으로 확률적 Actor를 사용한다. |
| PPO | 일반적으로 확률적 정책으로 학습한다. |
| DDPG | 결정론적 Actor를 학습한다. |
| TD3 | 결정론적 Actor를 학습한다. |
| SAC | 확률적 Actor를 학습한다. |

DDPG와 TD3에서는 결정론적 Actor를 사용하면서 학습 중 행동에 별도의 탐험 노이즈를 더할 수 있다.

$$
a_t=\mu_\theta(s_t)+\epsilon_t
$$

여기서 $\epsilon\_t$는 행동에 더하는 노이즈이다. 정책 함수가 정하는 기본 행동과, 데이터를 수집할 때 추가하는 탐험을 구분해서 이해할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 9. Physical AI와 VLA의 행동 생성

---

VLA도 고정된 입력에서 하나의 행동을 만드는지, 여러 행동을 샘플링하는지에 따라 살펴볼 수 있다.

| 행동 생성 방식 | 구성 |
|---|---|
| Direct Regression | 관측과 지시문에서 하나의 행동 벡터를 계산한다. |
| Gaussian Policy | 평균과 표준편차로 행동 분포를 정의하고 샘플링한다. |
| Autoregressive Policy | Action Token을 순차적으로 생성한다. |
| Diffusion Policy | 초기 노이즈에서 행동이나 Action Chunk를 생성한다. |
| Flow Matching Policy | 초기 샘플을 행동이나 Action Chunk로 변환한다. |

Autoregressive 모델은 샘플링이나 Greedy decoding 같은 생성 규칙에 따라 행동이 달라질 수 있다. Diffusion과 Flow Matching에서도 초기 노이즈를 무작위로 뽑으면 같은 관측에서 다양한 행동을 만들 수 있다. 초기 노이즈와 그 이후 생성 과정을 모두 고정하면 결정론적인 실행도 가능하다.

같은 관측과 지시문에서도 유효한 로봇 행동은 여러 개일 수 있으므로, 상황에 맞는 행동 분포를 표현하는 능력이 중요하다.

<div class="notion-gap" style="--gap: 1"></div>

### 10. 핵심 정리

---

| 구분 | Deterministic | Stochastic |
|---|---|---|
| 수학적 표현 | $a=\mu\_\theta(s)$ | $a\sim\pi\_\theta(\cdot\mid s)$ |
| 고정된 상태와 파라미터 | 같은 행동을 계산한다. | 같은 분포에서 행동을 새로 뽑는다. |
| 표현 | 상태에서 행동으로의 함수 | 상태에 따른 행동 분포 |
| 탐험 | 출력 행동에 노이즈 등을 더할 수 있다. | 분포에서 다양한 행동을 뽑을 수 있다. |
| 대표적인 Actor | DDPG, TD3 | PPO, SAC |

---

### 다음 Chapter 33. Policy Gradient Theorem

샘플링한 행동과 그 결과를 바탕으로 정책 파라미터를 어떻게 갱신하는지 유도한다.

참고 자료

[OpenAI Spinning Up — Stochastic Policies](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html#stochastic-policies)
