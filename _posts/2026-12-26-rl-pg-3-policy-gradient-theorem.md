---
layout: post
title: "Policy Gradient (3) - Policy Gradient Theorem"
date: 2026-12-26 11:48:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, policy-gradient, policy-gradient-theorem, log-derivative-trick, reward-to-go, advantage]
description: "기대 Return을 높이는 방향으로 정책 파라미터를 어떻게 미분하는지 유도한다. Trajectory 분포의 의미, Log-Derivative Trick, Reward-to-go, Q-function으로 표현한 Policy Gradient Theorem, Advantage를 쓰는 이유를 숫자 예제와 PyTorch 코드로 하나씩 따라간다."
permalink: /blog/robotics/reinforcement-learning/rl-pg-3-policy-gradient-theorem/
media_subpath: /blog/robotics/reinforcement-learning/rl-pg-3-policy-gradient-theorem/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 31 | Value-based vs. Policy-based Method |
| 32 | Deterministic vs. Stochastic Policy |
| **33** | **Policy Gradient Theorem** |
| 34 | REINFORCE |
| 35 | Baseline, Bias, Variance |
| 36 | Actor-Critic |
| 37 | Advantage Actor-Critic (A2C, A3C) |
| 38 | GAE (Generalized Advantage Estimation) |

## Chapter 33. Policy Gradient Theorem

---

지난 챕터에서는 상태에서 행동을 샘플링하는 확률적 정책을 배웠다. 이번에는 **행동을 실행해서 얻은 보상을 이용해, 그 행동의 선택 확률을 어떻게 학습시키는지** 유도한다. REINFORCE, Actor-Critic, PPO로 이어지는 수학적 출발점이다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. 최종 목표는 정책의 기대 Return을 높이는 것이다

---

정책 파라미터 $\theta$를 바꾸어 로봇이 앞으로 `더 높은 누적 보상`을 얻도록 만들고 싶다.

![](images/img-001.png){: w="653" }

<div class="notion-gap" style="--gap: 1"></div>

이번 챕터에서는 $T$번 행동하는 에피소드와, 행동 $a\_t$ 이후에 받는 보상 $R\_{t+1}$을 사용한다. 그전에 실제 종료되면 이후 보상을 0으로 두어 표현할 수 있다.

여기서 J(theta) 는 Policy Objective Function (정책 목적함수)라고 부르며 다음과 같이 나타낸다.

$$
J(\theta)=\mathbb E_{\tau\sim p_\theta}
\left[\sum_{t=0}^{T-1}\gamma^tR_{t+1}\right],
\qquad
\theta^*\in\arg\max_\theta J(\theta)
$$

$\tau$는 정책을 실행해 얻은 `Trajectory`이며 $p\_\theta$는 그 `Trajectory의 분포`이다. (초기 상태와 환경의 전이·보상 규칙은 정책 파라미터에 직접 의존하지 않는다고 가정하자.)

<div class="notion-gap" style="--gap: 2"></div>

\#여기서 수학적 기호에 당황하지말자.

---

여기서 아래 기호의 뜻은 Trajectory (tau) 가 정책파라미터 theta 에 의해 결정되는 확률분포에서 샘플링 된다는 뜻이다.

$$
\tau\sim p_\theta
$$

![](images/img-002.png){: w="623" }

예를들어서 초기상태에서 같은 정책모델이어도 확률적으로 action을 선택하기 때문에, 결국에 다양한 경로에 도달할 수 있다. (위의 예시는 4개의 경로에 도달한다고 가정하자)

<div class="notion-gap" style="--gap: 1"></div>

여기서 즉,

예를 들어 첫 번째 Trajectory가 발생할 확률은

$$
p_\theta(\tau_1)=0.6\times0.8=0.48
$$

이다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-003.png){: w="603" }

<div class="notion-gap" style="--gap: 1"></div>

따라서 tau ~ p\_theta 는 위 확률분포에서 전체 경로 하나를 뽑는다는 의미이다.

<div class="notion-gap" style="--gap: 2"></div>

다시 돌아가서, 결국 아래식을 언어로 표현해보면:

$$
J(\theta)=\mathbb E_{\tau\sim p_\theta}
\left[\sum_{t=0}^{T-1}\gamma^tR_{t+1}\right],
\qquad
\theta^*\in\arg\max_\theta J(\theta)
$$

> 현재 theta 정책에 의해 다양한 경로들이 확률분포를 띠고, 그 확률분포에 대해서 경로마다 우리가 누적 기대보상 (괄호 안의 sigma)를 구할 수 있고, 그 값들의 기댓값을 구할 수 있다. 왜냐하면 경로마다 확률분포를 띠므로 무슨말인지 이해되나??
>
> 결국 그 기댓값을 최대로 하는 theta가 우리가 원하는 최적화 theta이다.
{: .callout .callout-brown data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

한편, **Gradient Ascent**의 기본 형태는 다음과 같다. $\alpha$는 `Learning Rate`이다.

$$
\theta\leftarrow\theta+\alpha\nabla_\theta J(\theta)
$$

> 여기서 다음 질문으로 넘어가게 된다.
>
> 바로 **환경에서 얻은 경험으로 $\nabla\_\theta J(\theta)$를 어떻게 계산하는가**이다.
{: .callout .callout-blue data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 2. 전문가의 정답 행동 없이 어떻게 학습할까?

---

연속 행동을 회귀하는 `Behavior Cloning`에서는 전문가 행동과 모델의 예측 행동을 비교할 수 있다. (우리가 흔히아는 텔레오퍼레이션 데이터를 모으는 이유이다.)

$$
L(\theta)=\|a_{\mathrm{pred}}-a_{\mathrm{expert}}\|^2
$$

강화학습에서는 실행한 행동과 그 결과로 받은 보상을 관측한다. 예를 들어 다음과 같은 경험이 있을 수 있다.

| 관측한 상태 | 실행한 행동 | 그 시점부터 관측한 Return |
|---|---|---|
| $s\_0$ | 앞으로 이동 | 8 |
| $s\_1$ | 그리퍼 닫기 | 9 |
| $s\_2$ | 들어 올리기 | 10 |

각 행동을 실행한 이후의 보상을 이용해 행동 선택을 평가한다.

현실 세계의 물리 현상을 정책까지 그대로 역전파하기 어려운 경우에도, 정책이 **실행한 행동을 선택할 확률**은 계산하고 미분할 수 있다. 이 성질로 보상을 정책 `Gradient`에 연결한다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. 두 행동만 있는 문제에서 출발하기

---

행동 A의 보상은 10, B의 보상은 −2이며,

한 번 선택하면 끝난다고 가정한다.

<div class="notion-gap" style="--gap: 1"></div>

A를 고를 확률이 $p$, B를 고를 확률이 $1-p$이라고 하자.

$$
J(p)=10p-2(1-p)=12p-2,
\qquad
\frac{dJ}{dp}=12
$$

$p$를 높이면 기대 보상이 커진다. 그림에서는 $p=0.6$일 때 $J=5.2$이다.

![](images/img-004.png){: w="641" }

하지만 신경망에서 학습하는 변수는 $\theta$이다. 따라서 $\theta$가 행동 확률을 바꾸고, (지금처럼 p 가 아니라) 행동 확률이 기대 Return을 바꾸는 관계를 계산해야 한다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Log-Derivative Trick

---

양수인 미분 가능한 함수 $f$에 대해 `Chain Rule`을 적용하면,

$$
\nabla_\theta\log f(\theta)
=\frac{\nabla_\theta f(\theta)}{f(\theta)}
$$

이므로 다음 관계가 성립한다.

$$
\nabla_\theta f(\theta)=f(\theta)\nabla_\theta\log f(\theta)
$$

정책의 확률에도 같은 관계를 적용할 수 있다. (f(theta) = pi\_theta (a\|s))

$$
\nabla_\theta\pi_\theta(a\mid s)
=\pi_\theta(a\mid s)\nabla_\theta\log\pi_\theta(a\mid s)
$$

이 형태로 바꾸면 **확률로 가중된 합**이 나타나므로, 현재 정책에서 샘플링한 경험의 평균으로 `Gradient`를 추정할 수 있다. 여기서는 미분과 기댓값을 교환할 수 있고 필요한 로그 확률이 정의되는 정책을 가정한다. (?????)

<div class="notion-gap" style="--gap: 1"></div>

### 5. 단일 상태에서 Policy Gradient 유도하기

---

일단 심플하게 먼저 생각해보자, 위의 하나의 트레젝토리에 대해서 분석하기 이전에, 상태가 하나이고 행동을 한 번 고르면 끝나는 문제를 푼다고 가정해보자.

여기서 우리가 행동별 기대 보상을 $R(a)$라고 두고, J(theta)를 다음과 같이 정의할 수 있다. **보상 규칙은 정책 파라미터에 직접 의존하지 않는다.(R(a) is independent wrt theta).**

$$
\begin{aligned}
J(\theta)
&=\sum_a\pi_\theta(a\mid s)R(a),\\
\nabla_\theta J(\theta)
&=\sum_aR(a)\nabla_\theta\pi_\theta(a\mid s)\\
&=\sum_a\pi_\theta(a\mid s)R(a)
\nabla_\theta\log\pi_\theta(a\mid s)\\
&=\mathbb E_{a\sim\pi_\theta(\cdot\mid s)}
\left[R(a)\nabla_\theta\log\pi_\theta(a\mid s)\right].
\end{aligned}
$$

이산 행동의 기댓값 정의 $\mathbb E[f(A)]=\sum\_aP(A=a)f(a)$를 사용한 것이다.

이제 행동을 현재 정책에서 여러 번 뽑고, 실제 보상 $r$에 로그 확률 Gradient를 곱해 평균을 낼 수 있다. 보상이 확률적이어도 행동별 평균이 $R(a)$이므로 같은 기댓값을 추정한다.

> 현재 정책 고정 → 액션 여러번 뽑아서 확률분포 뽑고 → gradient theta 추출
{: .callout .callout-blue data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 6. 여러 시점의 행동으로 확장하기

---

#### 6.1 Trajectory의 확률

접근, 파지, 들어 올리기, 배치처럼 여러 행동이 이어진다. 각 행동 뒤에 보상이 발생하므로 본문에서는 다음 순서로 표기한다.

$$
\tau=(s_0,a_0,r_1,s_1,a_1,r_2,\ldots,s_T)
$$

![](images/img-005.png){: w="641" }
_그림은 여러 로봇 사진으로 행동 순서를 설명한 예시이다. 그림의 $r\_t$는 $a\_t$ 이후에 받은 보상을 뜻하며, 본문에서는 같은 보상을 $r\_{t+1}$로 쓴다._

<div class="notion-gap" style="--gap: 1"></div>

정책이 행동을 선택하고 환경이 다음 상태와 보상을 생성하므로, 이산 공간에서 Trajectory의 확률은 다음과 같다. 연속 변수에서는 대응하는 확률밀도로 이해한다.

$$
p_\theta(\tau)
=\rho_0(s_0)\prod_{t=0}^{T-1}
\pi_\theta(a_t\mid s_t)\,
p(s_{t+1},r_{t+1}\mid s_t,a_t)
$$

<div class="notion-gap" style="--gap: 1"></div>

$\rho\_0$는 초기 상태 분포이고 $p(s',r\mid s,a)$는 환경의 전이·보상 규칙이다. 로그를 취하면 곱이 합이 되고, 정책 파라미터로 미분하면 다음과 같다. (나머지는 날라감)

$$
\nabla_\theta\log p_\theta(\tau)
=\sum_{t=0}^{T-1}\nabla_\theta\log\pi_\theta(a_t\mid s_t)
$$

환경과 초기 상태 분포는 $\theta$에 직접 의존하지 않으므로 위 미분에서 해당 항이 0이 된다. 정책에 따라 **어떤 상태를 방문할지**는 달라지며, 그 변화는 Trajectory의 정책 확률 항에 반영된다.

#### 6.2 전체 Return을 이용한 Gradient

관측한 에피소드의 할인 Return을 다음과 같이 둔다.

$$
G_0(\tau)=\sum_{t=0}^{T-1}\gamma^t r_{t+1}
$$

환경의 보상 규칙을 고정하면, 같은 Trajectory에 대한 $G\_0(\tau)$는 $\theta$에 직접 의존하지 않는다. `log-Derivative Trick을 Trajectory 분포`에 적용한다.

(정의자체가 가중평균이니까 저거 J(theta)를 이해해야한다)

$$
\begin{aligned}
\nabla_\theta J(\theta)
&=\int\nabla_\theta p_\theta(\tau)\,G_0(\tau)\,d\tau\\
&=\mathbb E_{\tau\sim p_\theta}
\left[
G_0(\tau)\sum_{t=0}^{T-1}
\nabla_\theta\log\pi_\theta(a_t\mid s_t)
\right].
\end{aligned}
$$

적분 표기는 가능한 `Trajectory` 전체에 대한 평균을 나타낸다. 이산 변수만 있다면 합으로 바꿔 쓸 수 있다. 이 식으로 환경 자체를 미분하지 않고도 경험한 보상과 정책의 로그 확률을 이용해 Gradient를 추정할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. Reward-to-go · 현재 행동 이후의 보상 사용하기

---

현재 행동은 이미 받은 보상을 바꾸지 못한다. 따라서 그 행동의 로그 확률 `Gradient`에 과거 보상을 곱한 항은 기댓값에서 0이 되고, 현재 행동부터 받은 보상만 남길 수 있다.

예를 들어 $\gamma=1$인 아래 에피소드를 보자.

| 시점 | 행동 | 행동 뒤 받은 보상 | 그 시점의 Reward-to-go |
|---|---|---|---|
| 0 | 컵에 접근 | 0 | −5 |
| 1 | 파지 성공 | +5 | −5 |
| 2 | 컵 운반 | 0 | −10 |
| 3 | 컵 낙하 | −10 | −10 |

마지막 행동의 갱신에는 앞서 받은 +5가 들어갈 필요가 없다. 현재 시점 이후의 할인 Return은,

$$
G_t=\sum_{k=t}^{T-1}\gamma^{k-t}R_{k+1}
$$

![](images/img-006.png){: w="610" }
_여기서 우리가 할인율 시차를 잘 이해해야한다_

<div class="notion-gap" style="--gap: 1"></div>

이며 Gradient는 다음과 같이 쓸 수 있다.

$$
\nabla_\theta J(\theta)=
\mathbb E_{\tau\sim p_\theta}
\left[
\sum_{t=0}^{T-1}\gamma^tG_t
\nabla_\theta\log\pi_\theta(a_t\mid s_t)
\right]
$$

여기서 바깥의 $\gamma^t$는 에피소드 시작점을 기준으로 한 할인이다. $\gamma^tG\_t$를 전개하면 이후 보상 $R\_{k+1}$의 계수가 원래 목적함수와 같은 $\gamma^k$가 된다.

Reward-to-go는 과거 보상에서 오는 불필요한 변동을 줄이는 데 쓰인다. 이 예에서는 파지 행동도 나중의 낙하를 겪었으므로 Return −5를 받는다. 장기적인 실패에 어떤 행동이 얼마나 기여했는지 판단하는 문제는 계속 남는다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. Q-function으로 표현한 Policy Gradient Theorem

---

상태가 `Markov` 성질을 만족하고, 이후 같은 정책을 따른다면,

$$
Q^{\pi_\theta}(s_t,a_t)
=\mathbb E_{\pi_\theta}[G_t\mid S_t=s_t,A_t=a_t]
$$

이다. 관측한 $G\_t$를 상태·행동에 대한 조건부 기댓값으로 바꾸어도 전체 기댓값은 같다.

$$
\boxed{
\nabla_\theta J(\theta)=
\mathbb E_{\tau\sim p_\theta}
\left[
\sum_{t=0}^{T-1}\gamma^t
Q^{\pi_\theta}(S_t,A_t)
\nabla_\theta\log\pi_\theta(A_t\mid S_t)
\right]
}
$$

이것이 이번 챕터에서 사용하는 Policy Gradient Theorem의 형태이다. $G\_t$는 한 번 경험한 Return이고, $Q^{\pi\_\theta}$는 같은 상태·행동에서 기대되는 Return이다. 논문에서는 할인된 상태 방문분포를 기댓값에 포함하여 시간 합과 할인 계수를 줄여 표기하기도 한다.

### 9. 각 항의 역할

---

| 항 | 의미 |
|---|---|
| $Q^\pi(s,a)$ 또는 $G\_t$ | 행동 이후의 보상 결과를 평가하는 가중치 |
| $\nabla\_\theta\log\pi\_\theta(a\mid s)$ | 그 행동의 로그 확률을 높이는 파라미터 방향 |

양의 평가 신호를 곱하면 해당 행동의 로그 확률을 높이는 방향으로, 음의 평가 신호를 곱하면 낮추는 방향으로 갱신한다. 이는 각 표본의 작은 Gradient 업데이트를 해석한 것이며, 여러 표본과 공유 파라미터의 효과가 실제 갱신에서 합쳐진다.

<div class="notion-gap" style="--gap: 1"></div>

### 10. 실제 숫자로 파라미터 업데이트하기

---

단일 상태에서 행동 A의 보상은 10, B의 보상은 −2라고 가정한다. 정책에는 파라미터 $\theta$ 하나가 있고, A의 확률을 Sigmoid로 정한다.

$$
p=\pi_\theta(A\mid s)=\frac{1}{1+e^{-\theta}},
\qquad
\pi_\theta(B\mid s)=1-p
$$

로그 확률 Gradient를 계산하면,

$$
\frac{d}{d\theta}\log\pi_\theta(A\mid s)=1-p,\qquad
\frac{d}{d\theta}\log\pi_\theta(B\mid s)=-p
$$

이다. $\theta=0$에서는 $p=0.5$이므로,

| 행동 | 선택 확률 | 보상 | Log-prob Gradient | 보상과 Gradient의 곱 |
|---|---|---|---|---|
| A | 0.5 | +10 | +0.5 | +5 |
| B | 0.5 | −2 | −0.5 | +1 |

두 행동을 확률로 가중평균하면 기대 Gradient는 $0.5(5)+0.5(1)=3$이다. Learning Rate가 0.1이면,

$$
\theta_{\mathrm{new}}=0+0.1\times3=0.3,
\qquad
\pi_{\theta_{\mathrm{new}}}(A\mid s)
=\frac{1}{1+e^{-0.3}}\approx0.5744
$$

![](images/img-007.png){: w="639" }

A의 선택 확률은 50%에서 약 57.4%로 올라가고, 기대 보상은 4에서 약 4.893으로 올라간다. 여기서는 가능한 두 행동을 모두 평균 내어 **`정확한 기대 Gradient`**로 한 번 갱신했다. 실제 표본을 뽑아 추정한 Gradient는 실행마다 달라질 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 11. Advantage를 사용하는 이유

---

행동 A와 B의 Q-value가 각각 10과 6이라고 하자. Q를 학습 가중치로 사용하면 두 행동의 표본 모두 양의 가중치를 받는다. 현재 정책이 두 행동을 반반 고르면 상태 가치는 8이다.

$$
V^\pi(s)=0.5(10)+0.5(6)=8,\qquad
A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)
$$

![](images/img-008.png){: w="654" }

Advantage는 같은 상태에서 정책의 평균적인 선택과 비교한 상대적 가치를 나타낸다. A는 +2, B는 −2이므로 표본을 학습할 때 어느 행동을 평균보다 더 강화할지 해석하기 쉬워진다.

상태에만 의존하는 Baseline $b(s)$를 빼면, 그 Baseline이 곱해진 Gradient의 조건부 기댓값은 다음처럼 0이다.

$$
\begin{aligned}
\mathbb E_{a\sim\pi_\theta(\cdot\mid s)}
\left[b(s)\nabla_\theta\log\pi_\theta(a\mid s)\right]
&=b(s)\sum_a\nabla_\theta\pi_\theta(a\mid s)\\
&=b(s)\nabla_\theta1=0.
\end{aligned}
$$

따라서 $V^\pi(s)$를 빼도 기대 Gradient는 유지된다.

$$
\nabla_\theta J(\theta)=
\mathbb E_{\tau\sim p_\theta}
\left[
\sum_{t=0}^{T-1}\gamma^t
A^{\pi_\theta}(S_t,A_t)
\nabla_\theta\log\pi_\theta(A_t\mid S_t)
\right]
$$

Q로 계산해도 기대 Gradient는 올바르다. Baseline은 표본 Gradient의 변동을 줄이는 데 도움을 줄 수 있고, Advantage는 상대적 가치로 학습 신호를 표현한다. 분산과 Baseline의 관계는 Chapter 35에서 더 다룬다.

<div class="notion-gap" style="--gap: 1"></div>

### 12. Python 구현

---

시점 $t=0$에서 Categorical 정책으로 행동 하나를 뽑고, 이미 추정한 Advantage로 한 번 업데이트하는 예시이다.

```py
import torch
import torch.nn as nn
from torch.distributions import Categorical

policy = nn.Sequential(
    nn.Linear(8, 128),
    nn.ReLU(),
    nn.Linear(128, 4)
)

optimizer = torch.optim.Adam(
    policy.parameters(), lr=0.001
)

state = torch.randn(8)

logits = policy(state)
dist = Categorical(logits=logits)

action = dist.sample()
log_prob = dist.log_prob(action)

# 예시: 경험으로부터 얻은 Advantage
advantage = torch.tensor(3.0)

loss = -log_prob * advantage

optimizer.zero_grad()
loss.backward()
optimizer.step()
```

핵심 Loss는 다음과 같다.

$$
L(\theta)=-\widehat A_t\log\pi_\theta(a_t\mid s_t)
$$

이번 미분에서 $\widehat A\_t$를 고정하면,

$$
\nabla_\theta L=-\widehat A_t\nabla_\theta\log\pi_\theta(a_t\mid s_t)
$$

이다. SGD로 Loss를 줄이는 갱신은 앞에서 유도한 Gradient Ascent와 일치한다. 코드에서는 Adam이 이 Gradient로 갱신량을 계산한다.

학습한 Critic으로 Advantage를 계산한다면 Actor Loss를 미분할 때 그 값은 고정하여 사용한다. 코드에서는 상수 Tensor이므로 이미 고정되어 있다. 에피소드의 시점별로 위 목적함수를 구현할 때는 앞에서 정의한 할인 가중치 $\gamma^t$도 반영한다. 이 예시는 한 시점의 갱신 구조를 보여 주며, 에피소드 수집과 Advantage 추정은 다음 알고리즘에서 연결한다.

<div class="notion-gap" style="--gap: 1"></div>

### 13. VLA와 Reward Model에 연결하기

---

관측과 지시문을 입력받는 VLA 정책을 Reward Model의 보상으로 개선하는 구성을 생각해 볼 수 있다.

![](images/img-009.png){: w="650" }

그림의 $r\_t$는 본문에서 사용하는 $r\_{t+1}$, 즉 현재 행동 뒤의 보상과 대응한다.

| 구성 요소 | 역할 |
|---|---|
| Reward Model | 관측된 전이에 보상을 부여한다. |
| Value / Q-function | 이후 Return의 기댓값을 추정한다. |
| Advantage | 현재 정책의 평균과 비교해 행동을 평가한다. |
| Policy Gradient | 행동의 로그 확률 Gradient에 평가 신호를 곱해 갱신 방향을 만든다. |

보상 모델이 주는 값으로 Return이나 Advantage를 추정한 뒤, 그 신호를 정책 학습에 사용한다. 이 구성에서는 정책을 갱신하는 동안 보상 규칙을 고정한다고 가정한다.

Diffusion·Flow Matching 기반 VLA에서는 행동의 로그 확률밀도를 계산하는 방법이 모델에 따라 달라질 수 있다. 실제 학습 목적함수와 Gradient 추정 방법은 그 생성 구조에 맞춰 정한다.

<div class="notion-gap" style="--gap: 1"></div>

### 14. 핵심 수식 연결

---

| 과정 | 사용하는 값 |
|---|---|
| 정책의 성능 정의 | $J(\theta)=\mathbb E\_{\tau\sim p\_\theta}[G\_0]$ |
| 경험에서 평가 신호 구하기 | $G\_t$, $Q^\pi(s\_t,a\_t)$ 또는 $A^\pi(s\_t,a\_t)$ |
| 행동 확률의 미분 계산 | $\nabla\_\theta\log\pi\_\theta(a\_t\mid s\_t)$ |
| Gradient 추정 | 평가 신호와 로그 확률 Gradient를 곱하고 할인 가중치를 반영해 평균 낸다. |
| 정책 파라미터 갱신 | $\theta\leftarrow\theta+\alpha\widehat{\nabla\_\theta J}$ |

정책이 실행한 경험을 이용해 기대 Return을 높이는 방향을 추정하는 과정이다.

<div class="notion-gap" style="--gap: 1"></div>

### 다음 Chapter 34. REINFORCE

에피소드를 수집하고 Return을 계산한 뒤, 실제 표본의 평균으로 정책을 업데이트하는 방법을 살펴본다.

참고 자료

- [OpenAI Spinning Up — Intro to Policy Optimization](https://spinningup.openai.com/en/latest/spinningup/rl_intro3.html)
- [OpenAI Spinning Up — Reward-to-go 유도](https://spinningup.openai.com/en/latest/spinningup/extra_pg_proof1.html)
