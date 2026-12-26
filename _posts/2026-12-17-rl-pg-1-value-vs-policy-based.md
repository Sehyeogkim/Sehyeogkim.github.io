---
layout: post
title: "Policy Gradient (1) - Value-based vs. Policy-based Method"
date: 2026-12-17 16:10:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, policy-gradient, value-based, policy-based, actor-critic]
description: "Part 5 Policy Gradient의 첫 번째 글. 행동의 가치를 학습하는 Value-based Method와 정책을 직접 학습하는 Policy-based Method를 비교한다. 신경망이 무엇을 출력하는지, 연속적인 로봇 행동에 왜 정책이 필요한지 숫자 예제와 PyTorch 코드로 살펴보고, Actor-Critic과 VLA까지 연결한다."
permalink: /blog/robotics/reinforcement-learning/rl-pg-1-value-vs-policy-based/
media_subpath: /blog/robotics/reinforcement-learning/rl-pg-1-value-vs-policy-based/
math: true
---

| Chapter | 주제 |
|---|---|
| **31** | **Value-based vs. Policy-based Method** |
| 32 | Deterministic vs. Stochastic Policy |
| 33 | Policy Gradient Theorem |
| 34 | REINFORCE |
| 35 | Baseline, Bias, Variance |
| 36 | Actor-Critic |
| 37 | Advantage Actor-Critic (A2C, A3C) |
| 38 | GAE (Generalized Advantage Estimation) |

## Chapter 31. Value-based vs. Policy-based Method

---

지금까지는 행동의 가치를 학습하고 그 값에서 행동 선택 규칙을 구성하는 방법을 배웠다. 이제부터는 **정책의 파라미터를 직접 조정해서 기대 Return을 높이는 방법**을 공부한다. PPO와 로봇 강화학습을 이해하기 위해 이번 Part에서는 정책이 무엇을 출력하고 어떤 기준으로 학습되는지 연결해 본다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. 지금까지 배운 Value-based Method

---

Q-Learning과 DQN에서는 **각 상태에서 어떤 행동이 얼마나 좋은지 추정**했다. 로봇이 컵을 집으려는 상황을 생각해보자.

![](images/img-001.png){: w="684" }

이 상태에서 DQN의 출력은 행동별 `Q-value`이다. 그림의 Greedy 행동은 추정 Q-value가 가장 큰 ‘앞으로 이동’이고, 혹시나 최대값이 같은 행동이 여러 개이면 그중 하나를 선택한다.

$$
a_t\in\arg\max_a Q_\theta(s_t,a)
$$

(학습 중에는 $\epsilon$-greedy처럼 탐험을 섞을 수도 있다). 이렇게 **학습한 가치(Q)에서 행동 선택 규칙을 구성하는 방식**을 `Value-based Method`라고 한다. (그러니까. Q → 최선의 a 를 정하는 방법 자체를 value based method라고함)

<div class="notion-gap" style="--gap: 1"></div>

### 2. Policy-based Method의 등장

---

이번에는 신경망이 **각 행동을 선택할 확률**을 직접 나타낸다고 생각한다.

![](images/img-002.png){: w="680" }

$$
a_t\sim\pi_\theta(\cdot\mid s_t)
$$

이산 행동에서 $\pi\_\theta(a\mid s)$는 상태 $s$에서 행동 $a$를 선택할 확률이다. 그림에서는 앞으로 이동할 확률이 70%이며, 출력된 분포에서 행동을 샘플링한다. 학습은 좋은 결과를 기대할 수 있는 행동을 더 잘 선택하도록 정책 파라미터 $\theta$를 조정하는 과정이다.

`Policy-based` 방법은 정책을 명시적으로 학습한다. (확률분포를 출력하는 정책 외에, 상태에서 행동 벡터를 바로 출력하는 결정적 정책도 있다. 이후에 살펴보자)

<div class="notion-gap" style="--gap: 1"></div>

### 3. 신경망의 입출력 비교

---

![](images/img-003.png){: w="675" }

DQN은 행동별 가치를 출력하고 그 값에서 행동을 고른다. 그림의 확률적 Policy Network는 행동 선택 분포를 출력하고 그 분포에서 행동을 뽑는다. 신경망을 사용한다는 공통점 안에서 **무엇을 출력하고 학습하느냐**가 달라지는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 연속적인 로봇 행동에 정책을 사용하는 이유

---

End-effector의 위치와 회전을 바꾸는 행동을 다음과 같이 표현한다고 가정한다.

$$
a_t=[\Delta x,\Delta y,\Delta z,\Delta R_x,\Delta R_y,\Delta R_z]
$$

각 차원을 100개 값으로 이산화하면 조합은 $100^6=10^{12}$개, 즉 1조 개이다. 일반적인 DQN처럼 행동마다 출력 하나를 두려면 출력 규모가 지나치게 커진다.

Policy Network는 연속 행동 벡터를 직접 출력하거나, 연속 행동을 뽑을 분포의 파라미터를 출력할 수 있다. 예를 들어 행동 차원별 Gaussian의 평균과 표준편차를 나타내는 방식이다.

$$
\begin{aligned}
a_t&\sim\mathcal N\!\left(\mu_\theta(s_t),\Sigma_\theta(s_t)\right),\\
\Sigma_\theta(s)&=\operatorname{diag}
\left(\sigma_{\theta,1}^2(s),\ldots,\sigma_{\theta,6}^2(s)\right).
\end{aligned}
$$

6차원 대각 공분산 Gaussian에서는 평균 6개와 양수인 표준편차 6개, 총 12개 값으로 분포를 표현할 수 있다. 연속 행동에서 $\pi\_\theta(a\mid s)$는 확률밀도를 뜻한다. 이런 표현을 통해 정책이 큰 행동 공간에서 행동을 생성할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 수학적으로 무엇을 학습하는가?

---

두 방식의 궁극적인 목표는 **좋은 정책을 얻어 기대 Return을 높이는 것**이다. 여기서는 그 목표를 위해 **<u>직접 갱신하는 함수와 학습 기준</u>**을 비교한다.

#### 5.1 Value-based Method

Q-Learning은 현재 Q 추정치와 Bellman Target의 차이인 TD Error를 사용한다. 아래는 비종료 전이의 식이다.

$$
\begin{aligned}
\delta_t&=r_{t+1}+\gamma\max_{a'}Q(s_{t+1},a')-Q(s_t,a_t),\\
Q(s_t,a_t)&\leftarrow Q(s_t,a_t)+\alpha\delta_t.
\end{aligned}
$$

DQN은 같은 원리를 신경망의 Loss와 역전파로 구현한다. 최적 행동 가치를 근사하도록 Q-function을 학습하고, 그 추정값에서 행동 선택 규칙을 구성한다.

#### 5.2 Policy-based Method

정책 기반 방법에서는 정책 파라미터에 따른 기대 Return을 목적함수로 두고, 그 값을 높이는 방향으로 정책을 조정한다.

$$
J(\theta)=
\mathbb E_{\tau\sim p_\theta}
\left[\sum_{t=0}^{T-1}\gamma^tR_{t+1}\right]
$$

여기서 $\tau$는 정책을 실행해 얻은 Trajectory이고, $p\_\theta$는 초기 상태와 환경의 전이·보상, 정책의 행동 선택으로 정해지는 Trajectory 분포이다. 환경과 초기 상태 분포를 고정한 채 정책을 비교한다.

Gradient를 이용하는 기본적인 갱신 형태는 다음과 같다.

$$
\theta\leftarrow\theta+\alpha\nabla_\theta J(\theta)
$$

목적함수를 높이는 방향이므로 Gradient Ascent이다. 구현에서는 음의 목적함수를 Loss로 두어 Gradient Descent를 적용할 수도 있다. 이 Gradient를 경험에서 어떻게 구하는지는 Chapter 33의 Policy Gradient Theorem에서 다룬다.

### 6. 숫자로 이해하는 정책 개선

---

한 번 행동을 고르면 끝나는 간단한 문제를 생각한다. 행동 A의 기대 보상은 10, 행동 B의 기대 보상은 −2이며, 이 값들은 정책을 바꿔도 그대로라고 가정한다.

| 정책 | A 선택 확률 | B 선택 확률 | 기대 Return |
|---|---|---|---|
| 초기 정책 | 0.5 | 0.5 | $0.5(10)+0.5(-2)=4$ |
| 개선된 정책 | 0.8 | 0.2 | $0.8(10)+0.2(-2)=7.6$ |

행동별 결과가 그대로여도, **더 좋은 행동을 선택하는 확률이 올라가면 정책의 기대 Return은 높아진다.** Policy-based 학습은 이런 변화가 일어나도록 정책 파라미터를 조정한다.

### 7. Python으로 입출력 비교하기

---

#### 7.1 Value-based Network

입력은 상태 벡터 8차원이고, 출력은 행동 4개의 Q-value이다.

```py
import torch
import torch.nn as nn

q_net = nn.Sequential(
    nn.Linear(8, 128),
    nn.ReLU(),
    nn.Linear(128, 4)
)

state = torch.randn(8)
q_values = q_net(state)
action = torch.argmax(q_values).item()
```

#### 7.2 확률적 Policy Network

위 코드의 import 문과 상태 입력을 사용한다. 이번에는 행동 4개의 선택 확률을 출력하고, 그 분포에서 하나를 샘플링한다.

```py
policy_net = nn.Sequential(
    nn.Linear(8, 128),
    nn.ReLU(),
    nn.Linear(128, 4),
    nn.Softmax(dim=-1)
)

action_probs = policy_net(state)
distribution = torch.distributions.Categorical(probs=action_probs)
action = distribution.sample().item()
```

이 예제는 두 신경망의 입출력과 행동 선택을 보여 준다. 정책을 보상으로 학습시키는 코드는 Chapter 34의 REINFORCE에서 다룬다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. Actor-Critic은 어떻게 연결되는가?

---

정책을 직접 학습하면서, `그 정책의 개선을 돕는 가치 함수`도 함께 학습할 수 있다. 이것이 `Actor-Critic` 구조이다. (Q or V network와 policy를 같이 학습하는 것이고, physical intelligence의 π\*0.6 모델도 이거랑 비슷한 구조이다. Value function이 Critic 역할을 해준다. [π\*0.6: a VLA That Learns From Experience](https://arxiv.org/abs/2511.14759))

![](images/img-004.png){: w="681" }

**Actor**는 행동을 생성하는 정책을 학습하고, **Critic**은 상태나 상태·행동의 기대 Return을 추정하고, 그 평가를 **Actor를 개선하는 학습 신호**로 사용한다.

> PPO, SAC, DDPG, TD3가 Actor-Critic 구조를 활용하는 대표적인 예이다. 각 알고리즘에서 Critic을 사용하는 구체적인 방법은 이후 Chapter에서 다루어보자.
>
> → 그러니까, 강화학습에 사용되는 도구 (Critic) 도 같이 진화하는 것.
{: .callout .callout-blue data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 9. Value-based, Policy-based, Actor-Critic 비교

---

정책을 직접 학습하는 방법 안에서도 Critic을 함께 쓰는지를 구분할 수 있다. 아래에서는 Value-based, Critic을 사용하지 않는 정책 학습 예시, Actor-Critic을 나란히 비교한다.

![](images/img-005.png){: w="720" }
_가치에서 행동을 고르는 흐름, 정책 분포에서 행동을 뽑는 흐름, Critic의 평가를 Actor 학습에 사용하는 흐름을 비교한 생성 그림이다._

| 구분 | Value-based 예시 | Critic 없는 Policy-based 예시 | Actor-Critic |
|---|---|---|---|
| 학습 대상 | Q-function | 정책 | 정책과 가치 함수 |
| 행동 생성 | Q값을 기준으로 선택 | 정책에서 직접 생성 | Actor에서 생성 |
| 대표 알고리즘 | Q-Learning, DQN | 기본 REINFORCE | PPO, SAC, TD3 |
| 학습 신호 | Bellman Target과 예측의 TD Error | 샘플 Return 등을 이용한 정책 Gradient | Critic의 추정을 활용한 정책 개선 |
| 연속 행동 | 기본 DQN에서는 행동 탐색에 추가 방법이 필요하다. | 연속 행동 정책을 구성할 수 있다. | 연속 행동 Actor를 구성할 수 있다. |

<div class="notion-gap" style="--gap: 1"></div>

### 10. VLA and WAM interpretation

---

우리가 지금 다루고 있는 VLA 역시 로봇의 관측과 지시문을 입력받아 행동을 생성하는 정책으로 볼 수 있다.

$$
a_t\sim\pi_\theta(\cdot\mid o_t,l)
$$

$o\_t$는 카메라 영상과 로봇의 관측 정보이고, $l$은 Language Instruction이다. 모델에 따라 과거 관측을 함께 입력하거나 여러 시점의 행동을 `Action Chunk`로 출력할 수 있다.

| 학습 방식 | 목표 | 사용하는 학습 신호 |
|---|---|---|
| Behavior Cloning | 전문가의 행동을 모방한다. | 관측과 지시문에 대응하는 전문가 행동 |
| Policy-based RL | 기대 Return을 높인다. | 보상과 Return 또는 가치 추정에 기반한 정책 학습 신호 |

> 연구 중인 Reward Model로 로봇의 행동 결과에 보상을 부여하고, 그 보상을 이용해 VLA의 정책을 개선하는 구성을 생각할 수 있다. 구체적인 학습 방법은 모델의 행동 표현과 정책의 확률을 계산하는 방법 등에 따라 달라진다.
{: .callout .callout-blue data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

참고 자료

- [OpenAI Spinning Up — What to Learn](https://spinningup.openai.com/en/latest/spinningup/rl_intro2.html#what-to-learn)
- [OpenAI Spinning Up — Policies](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html#policies)
