---
layout: post
title: "Policy Gradient (4) - REINFORCE"
date: 2026-12-26 12:15:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, policy-gradient, reinforce, monte-carlo, on-policy, backpropagation]
description: "실제로 경험한 Return으로 정책을 직접 학습시키는 REINFORCE를 정리한다. Monte Carlo Return 계산, Loss 구성, CartPole PyTorch 구현, DQN과의 비교, 분산과 Credit Assignment 문제를 살펴보고, 수치 미분과 Backpropagation 사이에서 헷갈렸던 부분까지 숫자로 풀어본다."
permalink: /blog/robotics/reinforcement-learning/rl-pg-4-reinforce/
media_subpath: /blog/robotics/reinforcement-learning/rl-pg-4-reinforce/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 31 | Value-based vs. Policy-based Method |
| 32 | Deterministic vs. Stochastic Policy |
| 33 | Policy Gradient Theorem |
| **34** | **REINFORCE** |
| 35 | Baseline, Bias, Variance |
| 36 | Actor-Critic |
| 37 | Advantage Actor-Critic (A2C, A3C) |
| 38 | GAE (Generalized Advantage Estimation) |

## Chapter 34. REINFORCE

---

지난 Chapter 33 ([5. Policy Gradient (3)](/blog/robotics/reinforcement-learning/rl-pg-3-policy-gradient-theorem/))에서 `Policy Gradient`의 수학적 원리를 유도했다. 이번에는 실제 에피소드를 수집하여 `Policy Network`를 학습시키는 알고리즘을 공부한다.

> REINFORCE는 실제로 경험한 Return을 Q-value의 Monte Carlo 표본 추정치로 사용하여 Policy Network를 직접 학습시키는 알고리즘이다. 기본 형태에는 Q-Network, Value Network, Critic이 없다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 1. REINFORCE의 등장 배경

---

지난 챕터에서 유도한 할인된 에피소드 목적함수의 `Gradient`는 다음과 같다.

$$
\nabla_\theta J(\theta)=
\mathbb E_{\tau\sim p_\theta}
\left[\sum_{t=0}^{T-1}\gamma^t
Q^{\pi_\theta}(s_t,a_t)\nabla_\theta\log\pi_\theta(a_t\mid s_t)\right]
$$

그런데 실제 환경에서 정확한 $Q^\pi(s,a)$를 모른다. 그렇다면 별도로 Q-Network를 학습하지 않고도 정책을 업데이트할 수 있을까??

단순한 방법은 그냥 데이터 샘플을 이용하는, Chapter 20의 `Monte Carlo Method`를 이용하면 된다.

$$
Q^\pi(s_t,a_t)=\mathbb E_\pi[G_t\mid s_t,a_t]
$$

즉, 현재 정책을 실행하고 얻은 $G\_t$ 자체를 Q-value의 표본 추정치로 사용할 수 있다.

$$
\boxed{\widehat Q^\pi(s_t,a_t)=G_t}
$$

한 번 경험한 Return이 정확한 Q라는 뜻은 아니다. 동일한 상태와 행동에서 이후 현재 정책을 따르는 경험을 반복할 때 평균적으로 Q에 해당한다.

### 2. 전체 학습 구조

---

![](images/img-001.png){: w="860" }

1. 현재 **Policy Network**에서 행동을 샘플링한다: $a\_t\sim\pi\_\theta(\cdot\mid s\_t)$.
2. 환경에서 행동을 실행하고 상태, 행동, 보상 및 선택 행동의 **Log Probability**를 저장한다.
3. 에피소드가 종료되면 모든 시점의 **Monte Carlo Return**을 계산한다.
4. 각 행동의 Log Probability Gradient에 해당 Return과 할인 가중치를 곱한다.
5. Policy Network를 업데이트한다.
6. 새로운 정책으로 다시 에피소드를 수집한다.

> Policy → Action → Environment → Reward → Episode 종료 → Return 계산 → Policy Loss → Backpropagation → 새로운 Policy
{: .callout .callout-blue data-icon="🔁" }

아직 데이터를 수집하는 도중에는 정책의 파라미터를 업데이트하지 않는다. Vanilla REINFORCE는 동일한 현재 정책에서 에피소드 전체를 수집한 후 업데이트한다.

<div class="notion-gap" style="--gap: 2"></div>

### 3. 로봇 작업으로 직관적으로 이해하기

---

로봇이 컵을 집어 바구니에 넣는 에피소드를 실행한다고 가정한다. 이전 챕터와 표기를 일치시키기 위해, $r\_{t+1}$을 행동 $a\_t$ 직후 받은 보상으로 정의한다.

| 시점 | 상태 | 실행한 행동 | 받은 보상 $r\_{t+1}$ | Log Probability |
|---|---|---|---|---|
| 0 | $s\_0$ | 컵에 접근 ($a\_0$) | 0 | −1.2 |
| 1 | $s\_1$ | 컵 파지 ($a\_1$) | +2 | −0.5 |
| 2 | $s\_2$ | 컵 운반 ($a\_2$) | 0 | −0.9 |
| 3 | $s\_3$ | 바구니에 배치 ($a\_3$) | +10 | −0.3 |

여기서 **Log Probability**는 정책이 실제로 샘플링한 행동의 로그 확률이다.

$$
\log\pi_\theta(a_t\mid s_t)
$$

보상은 환경에서 얻지만, 로그 확률은 Policy Network에서 얻고 파라미터 $\theta$에 대해 미분할 수 있다.

### 4. Monte Carlo Return 계산

---

할인율을 $\gamma=0.9$로 설정한다. 각 행동 이후의 미래 누적 보상은 다음과 같다.

$$
G_t=\sum_{k=t}^{T-1}\gamma^{k-t}r_{k+1}
$$

마지막 시점부터 역순으로 계산하면 편리하다.

$$
\begin{aligned}
G_3&=10\\
G_2&=0+0.9(10)=9\\
G_1&=2+0.9(9)=10.1\\
G_0&=0+0.9(10.1)=9.09
\end{aligned}
$$

| 시점 | Reward | Return ($\gamma=0.9$) | 업데이트 가중치 $\gamma^t G\_t$ |
|---|---|---|---|
| t=0 | 0 | 9.09 | 9.09 |
| t=1 | +2 | 10.10 | 9.09 |
| t=2 | 0 | 9.00 | 7.29 |
| t=3 | +10 | 10.00 | 7.29 |

접근하는 행동에는 즉시 보상이 0이었지만, 나중에 파지와 배치에 성공했기 때문에 접근 행동도 높은 Return을 받는다. 이것이 장기적인 목표를 학습할 수 있는 이유다.

할인율이 0.8이라면 같은 에피소드에서 Return은 차례대로 6.72, 8.40, 8.00, 10.00이다. 할인율이 작을수록 먼 미래의 보상은 현재 행동의 평가에 덜 반영된다.

### 5. Policy Network는 어떻게 업데이트되는가?

---

이제 Policy Gradient Theorem의 Q-value를 실제 Return으로 대체한다.

$$
\boxed{\theta\leftarrow\theta+
\alpha\sum_{t=0}^{T-1}\gamma^tG_t
\nabla_\theta\log\pi_\theta(a_t\mid s_t)}
$$

| 요소 | 의미 |
|---|---|
| $\theta$ | Policy Network의 학습 가능한 파라미터 |
| $\alpha$ | Learning Rate |
| $G\_t$ | 실제 경험한 미래 누적 보상 |
| $\gamma^t$ | 에피소드 시작 시점을 기준으로 하는 할인 가중치 |
| $\nabla\_\theta\log\pi\_\theta(a\_t\mid s\_t)$ | 행동의 로그 확률을 높이는 파라미터 방향 |

- $G\_t>0$: 해당 행동의 로그 확률을 높이는 방향.
- $G\_t<0$: 해당 행동의 로그 확률을 낮추는 방향.
- $G\_t=0$: 그 표본은 직접적인 Policy Gradient에 기여하지 않는다.

위 해석은 한 표본의 작은 업데이트에 관한 것이다. 실제로 여러 표본과 공유된 신경망 파라미터의 영향을 합치면 개별 행동 확률의 최종 변화는 달라질 수 있다.

구현에 따라 바깥의 $\gamma^t$를 생략하는 경우도 있다. 하지만 여기서는 $J(\theta)=\mathbb E[G\_0]$라는 할인된 에피소드 목적함수를 정확히 따르므로 포함한다.

### 6. 성공 Episode와 실패 Episode 비교

---

동일한 초기 조건에서 $\gamma=1$로 가정한다.

| 비교 | Episode A: 성공 | Episode B: 실패 |
|---|---|---|
| 단계별 Reward | \[0, 0, 0, +10\] | \[0, 0, 0, −5\] |
| 단계별 Return | \[10, 10, 10, 10\] | \[−5, −5, −5, −5\] |
| 개별 행동의 학습 방향 | 로그 확률 증가 | 로그 확률 감소 |

실패 에피소드에서 접근과 파지는 정상적이었고 마지막 배치에서만 실수했을 수 있다. 그런데 마지막 실패 때문에 모든 행동이 음의 학습 신호를 받는다.

여러 에피소드를 독립적으로 수집하여 평균 내면 기대 Gradient를 추정할 수 있지만, 개별 에피소드 결과의 변동이 크기 때문에 학습 신호의 분산도 클 수 있다.

> 대표적인 한계: Credit Assignment가 어렵고 Monte Carlo Gradient의 Variance가 높을 수 있다. 올바른 행동과 실패를 유발한 행동을 단일 에피소드의 총 결과만으로 구분하기 어렵다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 7. Loss Function으로 표현하기

---

**PyTorch Optimizer**는 기본적으로 **Gradient Descent**를 수행한다. 최대화하고 싶은 **<u>Policy Gradient</u>**에 음수 부호를 붙여 최소화할 Loss를 만든다.

$$
\boxed{L(\theta)=
-\sum_{t=0}^{T-1}\gamma^tG_t
\log\pi_\theta(a_t\mid s_t)}
$$

$$
\nabla_\theta L(\theta)=
-\sum_t\gamma^tG_t\nabla_\theta\log\pi_\theta(a_t\mid s_t)
$$

이 표본 Loss는 환경 보상을 직접 미분하는 함수가 아니라 원하는 Policy Gradient를 얻기 위해 구성한 목적함수다. Return은 현재 경험에서 계산한 고정 가중치이므로 Return 자체를 통해 역전파하지 않는다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. Python / PyTorch 구현

---

CartPole의 4차원 관측과 2개의 이산 행동을 예제로 사용한다. Categorical 분포를 이용해 행동을 샘플링한다.

#### Step 1. Policy Network 생성

```py
import gymnasium as gym
import torch
import torch.nn as nn
from torch.distributions import Categorical

env = gym.make("CartPole-v1")

policy = nn.Sequential(
    nn.Linear(4, 128),
    nn.ReLU(),
    nn.Linear(128, 2)
)

optimizer = torch.optim.Adam(
    policy.parameters(), lr=0.001
)
gamma = 0.9
```

#### Step 2. 현재 Policy로 에피소드 수집

```py
def collect_episode():
    state, info = env.reset()
    log_probs = []
    rewards = []
    done = False

    while not done:
        state_tensor = torch.as_tensor(
            state, dtype=torch.float32
        )

        logits = policy(state_tensor)
        dist = Categorical(logits=logits)
        action = dist.sample()
        log_prob = dist.log_prob(action)

        state, reward, terminated, truncated, info = (
            env.step(action.item())
        )

        log_probs.append(log_prob)
        rewards.append(reward)
        done = terminated or truncated

    return log_probs, rewards
```

Action을 샘플링하고 환경에서 실행하는 과정이다. 로그 확률의 계산 그래프는 유지하며, 에피소드를 수집하는 도중에는 가중치를 업데이트하지 않는다.

#### Step 3. Monte Carlo Return 계산

```py
def compute_returns(rewards, gamma):
    returns = []
    G = 0.0

    for reward in reversed(rewards):
        G = reward + gamma * G
        returns.append(G)

    return torch.tensor(
        returns[::-1], dtype=torch.float32
    )
```

#### Step 4. Loss 계산 및 학습

```py
for episode in range(1000):
    log_probs, rewards = collect_episode()
    returns = compute_returns(rewards, gamma)
    log_probs = torch.stack(log_probs)

    discounts = gamma ** torch.arange(
        len(rewards), dtype=torch.float32
    )

    loss = -(discounts * returns * log_probs).sum()

    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

    if (episode + 1) % 50 == 0:
        print(episode + 1, sum(rewards))

env.close()
```

이 코드는 수집 → Return 계산 → Loss → Backpropagation을 반복하는, 한 에피소드 단위의 교육용 구현이다. 시간 제한으로 잘린 에피소드 역시 그 시점에 끝나는 유한 시간 문제로 취급한다. 실제 장기적인 continuing task에서는 truncation 처리에 별도의 주의가 필요하다.

### 9. On-policy인가? Off-policy인가?

---

> **Vanilla REINFORCE는 On-policy 알고리즘이다.**
{: .callout .callout-brown data-icon="💡" }

현재 정책 $\pi\_{\theta\_0}$으로 에피소드 $\tau\_0$을 수집하고, 이를 사용해 $\theta\_1$을 만든다. 다음에는 새로운 정책 $\pi\_{\theta\_1}$으로 새로운 데이터를 수집한다.

> $$
>
> \pi_{\theta_0}\to\tau_0\to\theta_1
>
> \to\pi_{\theta_1}\to\tau_1\to\theta_2
>
> $$
{: .callout .callout-orange data-icon="💡" }

DQN처럼 Replay Buffer에 저장해 둔 과거 정책의 데이터를 현재 정책에서 수집한 것처럼 그대로 재사용하면 Gradient 추정에 편향이 생길 수 있다. 정책이 바뀌면 데이터가 샘플링된 행동 및 상태 방문 분포도 바뀌기 때문이다.

<div class="notion-gap" style="--gap: 1"></div>

### 10. DQN vs REINFORCE

---

| 비교 항목 | DQN | REINFORCE |
|---|---|---|
| 학습 대상 | Q-function | Policy |
| 신경망 출력 | 행동별 Q-value | 행동 확률분포 |
| 학습 신호 | TD Target | Monte Carlo Return |
| Bootstrapping | 사용 | 사용하지 않음 |
| 에피소드 종료 | 필수 아님 | 기본적으로 필요 |
| 데이터 수집 | Off-policy | On-policy |
| Replay Buffer | 사용 | 기본적으로 미사용 |
| 연속 행동 공간 | 일반적인 DQN은 어려움 | 확률밀도를 정의할 수 있으면 가능 |

DQN은 `TD Learning`을 사용하고, REINFORCE는 `Monte Carlo Method`를 사용한다. 통상적인 가정 아래 REINFORCE의 표본 Gradient는 현재 할인 목적함수에 대해 불편 추정량이지만 분산이 높을 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 11. Physical AI / 로봇 학습에 연결하기

---

myCobot 또는 VLA 기반 로봇이 30초 동안 10Hz로 행동한다고 가정한다.

$$
30\times10=300\text{ actions per episode}
$$

100개 에피소드에서 총 30,000개의 action/reward transition을 얻을 수 있다.

마지막 성공 여부만 보상으로 사용한다면, 수백 개 행동이 모두 유사한 방향의 학습 신호를 받을 수 있어 어떤 행동이 특히 좋았는지 판단하기 어렵다. 여기서 Dense Reward Model이 의미를 가질 수 있다.

| 비교 | Sparse Reward | Dense Reward Model |
|---|---|---|
| 평가 시점 | 작업 종료 위주 | 작업 도중에도 평가 |
| 학습 신호 | 성공/실패 | 진행도 및 행동 결과 |
| Credit Assignment | 상대적으로 어려움 | 개선 가능성 |
| 주의점 | 보상 신호 부족 | 모델의 보상 오류, 편향 |

Dense Reward가 있다고 해서 REINFORCE의 높은 분산이 자동으로 제거되지는 않는다. Reward 설계와 Gradient 추정 방식은 다르다.

VLA의 경우 관측 이미지와 언어 지시를 조건으로 행동을 생성한다. 정책의 Log Probability(연속 행동은 Log Density)를 계산할 수 있어야 위의 REINFORCE 식을 그대로 적용할 수 있다. Diffusion 또는 Flow Matching 기반 Action Expert에서는 생성 구조에 맞는 추정 방법이 별도로 필요할 수 있다.

### 12. REINFORCE에서 PPO까지의 발전 과정

---

| 알고리즘 | 정책을 업데이트하는 평가 신호 | 추가된 핵심 개념 |
|---|---|---|
| REINFORCE | $G\_t$ | 직접 경험한 Return |
| REINFORCE with Baseline | $G\_t-V(s\_t)$ | 상대적 가치, 분산 완화 |
| Actor-Critic | $\widehat A\_t$ 등 | Critic 및 TD 학습 |
| PPO | $\widehat A\_t$ | Probability Ratio, Clipped Surrogate Objective |

REINFORCE가 왜 Actor-Critic, Advantage, PPO로 발전하는지 기억하는 것이 중요하다. 처음부터 Critic이 필요한 것이 아니라 실제 Return을 이용한 Policy Gradient가 출발점이다.

> 핵심: 환경에서 실제로 얻은 Return을 Q-value에 대한 Monte Carlo 표본으로 사용하여, 실행한 행동의 로그 확률 Gradient에 가중치를 부여하고 정책을 직접 최적화한다.
{: .callout .callout-blue data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 13. 내가 헷갈렸던 부분 정리

---

여기서 잊지 말아야 하는 것은 episode 한번이 실시되고, 그리고 거기서 loss값이 계산이 되고 그거를 바탕으로 가중치를 업데이트한다.

![](images/img-002.png){: w="594" }

<div class="notion-gap" style="--gap: 1"></div>

물론 실제 학습에서는 동일한 정책으로 여러 에피소드를 수집한 후 한 번에 업데이트하는 것도 가능하고,

$$
L_{\mathrm{batch}}(\theta)=\frac{1}{N}\sum_{i=1}^{N}L_i(\theta)
$$

이 경우 Gradient의 분산을 줄이는 데 훨씬 도움이 된다. (실제 아이작 랩에서 하는 여러 강화학습)

에피소드 N개를 서로 독립적으로 모았다면, 평균 낸 Gradient의 분산은 1개만 썼을 때의 1/N이 된다. 그래서 시뮬레이션 환경을 수천 개씩 병렬로 돌리는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

그리고 내가 헷갈렸던 부분이 아래의 수치 미분으로 기울기를 구한다고 착각하고있었지만 (기본적인것을 놓치고 있었다…)

![](images/img-003.png){: w="761" }

<div class="notion-gap" style="--gap: 3"></div>

그러면 왜 수치 미분으로 안 구할까?? 이유는 두 가지이다.

- **너무 비싸다.** 파라미터를 하나씩 살짝 움직여보고 Loss를 매번 다시 계산해야 한다. 위의 CartPole 정책은 파라미터가 898개밖에 안 되는데도, 업데이트 한 번에 Loss 계산을 898번 더 해야 한다. (VLA처럼 수십억 개면 그냥 불가능)
- **Episode 1의 Loss와 Episode 2의 Loss는 애초에 다른 함수이다.** 수집한 데이터가 다르기 때문이다. 그래서 $L\_2-L\_1$을 $\theta\_1-\theta\_0$으로 나눠도 기울기가 아니다.

Back propagation 임을 잊지말자. 그냥 구할 수 있었다. 정확히 말하면 log pi 의 theta에 대한 gradient를 구하는거임.

![](images/img-004.png){: w="761" }

아주 작은 숫자로 직접 해보자. e.g) 행동이 2개이고 정책의 출력이 $\pi=[0.6,\,0.4]$인데, 첫 번째 행동이 뽑혔다고 하자. Softmax의 입력인 logits $z$에 대해 미분하면 (뽑힌 행동은 1, 나머지는 0) − (확률)이 된다.

$$
\nabla_z\log\pi(a_1\mid s)=[1,\,0]-[0.6,\,0.4]=[0.4,\,-0.4]
$$

여기에 Return을 곱하면 끝이다. (할인 가중치 $\gamma^t$는 1이라고 두자)

| Return | logits를 움직이는 방향 | 의미 |
|---|---|---|
| $G\_t=10$ | $[+4,\,-4]$ | 뽑은 행동의 확률을 올린다 |
| $G\_t=-5$ | $[-2,\,+2]$ | 뽑은 행동의 확률을 내린다 |

> 즉 $G\_t$는 그냥 곱해지는 숫자(상수)이고, 미분은 log pi 에만 한다. 환경을 미분할 필요가 없는 이유가 이것이다. logits에서 theta까지는 Chain Rule로 Back propagation이 알아서 해준다.
{: .callout .callout-blue data-icon="💡" }

결론적으로 구하는 흐름도는 최종적으로 다음과 같다. 애매한 지점들을 모두 해결하였다. 이제 다음으로 넘어가자.

![](images/img-005.png){: w="745" }

<div class="notion-gap" style="--gap: 2"></div>

**다음 Chapter 35. Baseline, Bias, Variance**

왜 Return 대신 평균적인 기대 가치와 비교한 Advantage를 사용하는지 수학적으로 이해한다.
