---
layout: post
title: "Reinforcement Learning Part1 - Return, Value, Advantage, Policy Gradient"
date: 2026-11-05 17:00:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, return, value-function, advantage, policy-gradient, reinforce, actor-critic, ppo]
description: "로봇 강화학습의 뼈대를 처음부터 다시 잡는다. Sparse/Dense Reward, 할인된 Return G_t, 평균으로서의 Value V(s), 평균과의 차이인 Advantage, 그리고 가우시안 정책의 평균을 좋은 행동 쪽으로 옮기는 Policy Gradient(REINFORCE)까지 수식과 짧은 코드로 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-part1-return-value-advantage-policy-gradient/
media_subpath: /blog/robotics/reinforcement-learning/rl-part1-return-value-advantage-policy-gradient/
math: true
---

일단 강화학습을 안다고 생각했는데, 개념이 햇갈린다 단순히 보상함수가 높은 방향으로 가중치를 업데이트한다고 추상적으로 이해했었는데, 말그대로 추상적 이해를 하고 있었다. 이번 시간에는 robot 강화학습의 기본 개념을 수식과 짧은 코드로 하나하나 뜯어보고, 실제 학습 코드는 Part2에서 돌려보자.

<div class="notion-gap" style="--gap: 1"></div>

## 0. Introduction

---

![](images/img-001.png){: w="860" }

<div class="notion-gap" style="--gap: 2"></div>

먼저 기호부터 정리하고 가자.

- $s\_t$: 시간 $t$의 상태 (관절 각도, 카메라 이미지 등)
- $a\_t$: 시간 $t$에 정책이 고른 행동
- $r\_t$: 그 행동의 결과로 받은 보상
- $\pi\_\theta$: 정책모델 ($\theta$는 가중치)
- episode: 시작부터 성공/실패로 끝날 때까지의 한 번의 시도
- rollout: 현재 정책 $\pi\_\theta$로 환경에서 실제로 행동을 실행해보고, 그 과정의 $(s\_t, a\_t, r\_t)$를 줄줄이 기록해 모으는 것. 이렇게 모인 한 줄을 궤적(trajectory)이라고 한다. BC가 사람 시연 데이터로 학습한다면, RL은 이 rollout 데이터로 학습한다. (정책이 바뀌면 rollout도 다시 모아야 한다)

<div class="notion-gap" style="--gap: 2"></div>

쭉 정리를 하다가 이 그림이 사실 핵심 그림이라서 위로 가져와 보았다. 결국에 우리는 $\theta$를 변화시키는 게 핵심인데, 실제로 받은 Return과 평균적인 예측값의 차이인 Advantage $A\_t = G\_t - V(s\_t)$를 기준으로, $A\_t$가 양수인 행동의 확률은 올리고 음수인 행동의 확률은 내리는 방향으로 변하는게 핵심이다. 즉 "평균"이라는 기준보다 나았던 행동을 더 하게 만드는 것이다.

![](images/img-002.png){: w="633" }

<div class="notion-gap" style="--gap: 3"></div>

## 1. Reward ($r\_t$)

---

자 여기서, 로봇이 0.1초마다 행동한다고 가정하자.

- $s\_t \xrightarrow{\text{Policy}} a\_t$

즉, 정책모델이 output → action을 도출할때마다, 그것에 의해 환경은 반응하여 변할 것이다. 뿐만아니라, 보상함수 Reward function의 결과 $r\_t$가 나오게 된다.

> “강화학습은 정답 행동을 직접 알려주는 것이 아니라, 행동의 결과로 얻은 보상을 이용해 더 좋은 Policy를 학습하는 방식이다”
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

Environment가 스스로 좋은 행동인지 판단하는 게 아니라, 연구자가 미리 정의한 보상 규칙을 Environment가 계산하는 것이다. (기본적인 수동 설계 보상 기준)

예를 들어서 MuJoCo에서 로봇이 큐브를 집어 올리는 작업을 한다고 가정하자.

![](images/img-003.png){: w="720" }

<div class="notion-gap" style="--gap: 1"></div>

#### A. 먼저 성공 조건을 정의한다

---

**예를 들어 이렇게 정의할 수 있다.**

> "큐브가 테이블에서 5cm 이상 올라가고, 0.3초 동안 그 상태가 유지되면 성공이다."

MuJoCo는 물리 시뮬레이터이기 때문에 큐브의 위치와 높이를 알 수 있다.

따라서 Environment에 다음과 같은 보상 규칙을 구현할 수 있다.

$$
r_t =
\begin{cases}
1 & \text{들어 올리기 성공 시}\\
0 & \text{그 외}
\end{cases}
$$

이건 Sparse Reward(희소 보상) 방식이다.

<div class="notion-gap" style="--gap: 1"></div>

#### B. 실제 프레임별 Reward

---

10Hz로 로봇을 움직인다고 가정해 보자.

| 시간 | 로봇의 행동 | Reward |
|---|---|---|
| 0.0초 | 큐브로 접근 | 0 |
| 0.1초 | 그리퍼 내리기 | 0 |
| 0.2초 | 큐브 잡기 | 0 |
| 0.3초 | 큐브 들어 올리기 시작 | 0 |
| 0.4초 | 5cm 높이 도달 | 0 |
| 0.7초 | 0.3초 유지, 성공 판정 | +1 |

즉, 모든 프레임에서 Reward를 계산하지만, 대부분 0이고 성공 조건이 충족된 순간에만 +1을 주는 것이다.

성공 보상은 한 번만 주도록 구현했다고 가정했다.

<div class="notion-gap" style="--gap: 1"></div>

#### C. 그렇다면 매 프레임 더 자세하게 평가할 수는 없을까?

---

이걸 보통 **<u>Dense Reward(밀집 보상) </u>**설계라고 한다.

For example, 큐브에 접근하면 소량의 보상을 주고, 들어 올리면 더 큰 보상을 주도록 만들 수 있다. 이 수치들은 연구자가 설계한 예시이고, 실제로는 로봇이 보상만 편법으로 얻지 않도록(reward hacking) 신중히 설계해야 한다.

| 행동 결과 | Reward 예시 |
|---|---|
| 큐브에 가까워짐 | +0.1 |
| 큐브를 잡음 | +0.3 |
| 큐브를 들어 올림 | +1.0 |

여기서 일단 중요한 질문이 생긴다.

> Sparse Reward에서는 로봇이 100프레임 동안 행동해도 마지막에 성공하면 +1만 받는다. 그렇다면 앞의 99프레임에서 어떤 행동이 잘했고 잘못했는지를 어떻게 학습할까?

바로 이 문제가 다음에 배울 **Return, Value, Advantage** 개념으로 이어진다.

<div class="notion-gap" style="--gap: 2"></div>

## 2. Return ($G\_t$)

---

(개념들은 항상 어떤 문제를 해결하기 위해서 정의되었다)

로봇이 성공하면 +1 을 주는 경우, 이전에 단계별로 수행한 행동들은 어떻게 평가를할지에 대한 문제가 발생한 것이다.

![](images/img-004.png){: w="672" }

> Return $G\_t$는 현재 시점부터 앞으로 얻게 될 보상을 할인율 $\gamma$로 깎아서 더한 합으로 정의된다. (아주 중요하다) → $G\_t = r\_t + \gamma r\_{t+1} + \gamma^2 r\_{t+2} + \cdots$
{: .callout .callout-brown data-icon="💡" }

보통 $\gamma$는 0.95~0.99 사이를 많이 쓴다. 감각적으로는 $\frac{1}{1-\gamma}$를 "에이전트가 앞으로 내다보는 스텝 수"로 보면 된다.

10Hz 로봇이 5초(50스텝) 뒤에 성공해서 +1을 받는다고 하면, 시작 시점 $t=0$의 Return은 $G\_0 = \gamma^{49}$이 된다.

| $\gamma$ | 유효 시야 (스텝) | 10Hz 기준 | $G\_0 = \gamma^{49}$ |
|---|---|---|---|
| 0.9 | 10 | 1초 | 0.006 |
| 0.95 | 20 | 2초 | 0.081 |
| 0.99 | 100 | 10초 | 0.611 |
| 0.999 | 1000 | 100초 | 0.952 |

즉, $\gamma$가 작으면 앞쪽 행동은 성공 소식을 거의 전달받지 못하고, $\gamma$가 1에 가까우면 다 전달받지만 "언제 성공했는지"의 차이가 흐려진다. 작업 길이에 맞춰 고르는 trade-off다.

<div class="notion-gap" style="--gap: 1"></div>

하지만 최종적으로 Task를 성공했냐 못했냐를 기준으로 평가하기 때문에 단계별 액션들을 평가할때 문제가 발생한다.

예를들어서 물건을 잡는 행위를 실수하고 이후에 다시 시도해서 물건을 잡은 경우는, 성공이 늦어진 만큼 Return이 조금 작아질 뿐 여전히 양수다. 그래서 처음 실수한 행동도 "좋았다"고 강화된다. 비교할 기준이 없기 때문이다.

→ 그래서 비교 기준인 Value가 필요하고, 이게 바로 Advantage로 발전한 이유이다.

---

<div class="notion-gap" style="--gap: 3"></div>

일단 여기까지 꽤 많은 정보들이 뇌에 들어왔다. 한번 정리하고 들어가자.

### Summary so far

---

여기까지 다시 정리를 해보면 하나의 테스크에 대해서, 각 프레임별로 보상점수 $r\_t$가 있고, 여기서 어떤 시간 $t$에서 이후까지 보상점수의 할인된 합 $G\_t$를 return이라고 정의했다.

![](images/img-005.png){: w="600" }

그러니까, $G\_t$는 한번의 에피소드에서 실제로 관측한 값이고, 그 $G\_t$를 같은 정책모델을 기준으로, 여러 에피소드에 걸쳐 평균낸 기대치가 바로 추후에 나올 value $V(s\_t)$인 것이다.

<div class="notion-gap" style="--gap: 3"></div>

## 3. Value ($V\_t$) - Average of $G\_t$

---

그렇다면, 이 $G\_t$의 평균값을 우리는 구해야한다 왜??? 현재 $G\_t$가 평소보다 높은지 낮은지를 우리는 알고 싶기 때문이다.

즉 `"`**<u>`이 상태에서 평균적으로 얼마의 return을 받는가`</u>**`"`를 알아야 한다.

<div class="notion-gap" style="--gap: 1"></div>

즉 비슷한 상태에서의 평균 $G\_t$를 아래 그림처럼 구하게 된다.

![](images/img-006.png){: w="600" }

<div class="notion-gap" style="--gap: 1"></div>

정리하면, Value $V^\pi(s)$는 현재 시점 $t$의 상태가 $s$일 때, 정책 $\pi$대로 끝까지 행동해서 받을 Return의 기댓값이다.

> $V^\pi(s) = \mathbb{E}\_\pi[G\_t \mid s\_t = s]$,
>
> 여기서 $G\_t = \sum\_{k=0}^{T-t} \gamma^k r\_{t+k}$ ($t$: 현재 시점, $T$: 에피소드 끝)
{: .callout .callout-brown data-icon="💡" }

비슷하게 $Q(s,a)$는 "상태 $s$에서 행동 $a$를 하고, 그 뒤는 정책대로 했을 때" Return의 기댓값이다. V는 상태의 점수, Q는 상태+행동의 점수.

<div class="notion-gap" style="--gap: 1"></div>

#### Q. $s\_t$가 같은 경우가 없는데 어떻게 평균을내지? → 신경망이 평균을 맞히게 한다 (회귀)

---

rollout에서 모은 $(s\_t, G\_t)$ 쌍을 데이터로 삼고, 신경망 $V\_\phi(s)$를 회귀로 학습한다.

$$
L(\phi) = \mathbb{E}\left[(V_\phi(s_t) - G_t)^2\right]
$$

```py
v_pred = value_net(states)                  # V_φ(s_t)
v_loss = ((v_pred - returns) ** 2).mean()   # returns = 관측한 G_t
```

왜 이게 평균이 되냐면, $\mathbb{E}[(v - G)^2]$를 $v$에 대해 최소화하는 값이 정확히 $v = \mathbb{E}[G]$이기 때문이다. 개별 rollout의 $G$는 성공하면 높고 실패하면 0이라 들쭉날쭉하지만, MSE로 피팅하면 곡선이 자동으로 그 평균을 지나간다.

그리고 신경망은 비슷한 상태끼리 비슷한 값을 내도록 일반화하니까, 같은 상태가 반복되지 않아도 "근처 상태들의 $G$"를 모아서 평균 내는 효과가 생긴다. 흩어진 샘플 위에 매끄러운 함수를 least-squares로 피팅하는 것과 같은 그림이다.

#### 주의할 점

---

- $V$는 정책에 따라 달라진다. 정책이 좋아지면 같은 상태에서도 평균 $G$가 올라가니까, $V$도 정책과 함께 계속 다시 학습해야 한다. 그래서 `정책(actor)과 `$V$`(critic)를 같이 학습하는 구조를 actor-critic`이라고 부른다.
- 위 방식은 끝까지 가봐야 $G$를 알 수 있는 Monte Carlo 방식이라 노이즈가 크다. 그래서 $G\_t$ 대신 $r\_t + \gamma V(s\_{t+1})$를 목표값으로 쓰는 TD(Temporal Difference) 방식이 있다. → Part2에서 정리

<div class="notion-gap" style="--gap: 3"></div>

## 4. Advantage = $G\_t - V$

---

> Advantage는 "이번 행동이 이 상태의 평균보다 얼마나 나았나"이다. $A(s,a) = Q(s,a) - V(s)$, 실제로는 $Q$ 대신 관측한 Return을 써서 $A\_t = G\_t - V(s\_t)$
{: .callout .callout-brown data-icon="💡" }

앞에서 말한 "실수하고 재시도해도 결국 성공하면 실수가 벌을 안 받는" 예시로 보자. 큐브 앞 상태 $s$에서 두 행동이 반반으로 나온다고 가정하고, $\gamma = 0.9$로 두면

| 행동 | 성공 시점 | Return $G$ | Advantage $G - V(s)$ |
|---|---|---|---|
| $a\_1$: 한 번에 잡기 | $t=5$ | $0.9^5 = 0.59$ | $+0.15$ |
| $a\_2$: 놓침 → 재시도 | $t=12$ | $0.9^{12} = 0.28$ | $-0.16$ |

여기서 $V(s) \approx (0.59 + 0.28)/2 \approx 0.44$이다.

사실 할인율 때문에 실수한 궤적은 성공이 늦어져서 Return이 조금 작아지긴 한다. 문제는 그 값이 여전히 양수라서, Return만 쓰면 $a\_2$도 "좋았다"고 강화된다는 점이다. 비교 기준이 없기 때문이다. Advantage는 평균을 빼서 부호로 구분해준다. $a\_1$은 강화(+), $a\_2$는 억제(−).

> Return은 절대 점수, Advantage는 상대 점수다. 정책은 절대 점수가 아니라 평균보다 나았던 행동을 강화해야 한다.
{: .callout .callout-green data-icon="💡" }

→ 다음: 이 Advantage를 실제로 정책 업데이트에 쓰는 Policy Gradient $\nabla\_\theta \log \pi\_\theta(a\_t \mid s\_t) \cdot A\_t$

<div class="notion-gap" style="--gap: 4"></div>

## 5. Policy Gradient - $\theta$

---

> “잊지 말아야 할 우리의 목표는 기대 Return $J(\theta) = \mathbb{E}\_\pi[G]$를 최대화하는 정책 파라미터 $\theta$를 찾기 라는 것이다”
{: .callout .callout-brown data-icon="💡" }

![](images/img-007.png){: w="620" }

(정확히는 $G\_0$의 평균임. 에피소드별로 $G\_0$만 추출하고 그것의 평균)

<div class="notion-gap" style="--gap: 1"></div>

#### A. Problem: 보상은 미분이 안된다.

---

지도학습이면 loss를 $\theta$로 미분하면 끝인데, 여기서는 $G$가 이런 경로를 거쳐서 나온다.

> $\theta \rightarrow$ 행동 샘플링 $\rightarrow$ MuJoCo 물리 $\rightarrow$ 보상 규칙 $\rightarrow G$
{: .callout .callout-brown data-icon="💡" }

샘플링도, 접촉 물리도, "5cm 넘으면 +1" 같은 규칙도 미분할 수 없다. 그래서 보상을 직접 미분하지 않고 $\theta$를 개선하는 방법이 필요하다.

→ 사실 미분 가능하게 만드는 방법도 있긴 하다. 시뮬레이터 자체를 미분 가능하게 만들거나(MuJoCo MJX, Brax) 학습한 world model을 통해 미분하는 방식이다(Dreamer). 하지만 접촉이 많은 조작에서는 gradient가 불안정해서 `아직은 PG/PPO가 주류`다.

<div class="notion-gap" style="--gap: 1"></div>

#### B. Solution: 보상 말고 **행동 확률을 미분**한다.

---

정책은 행동을 확률분포(예: Gaussian)로 낸다. 우리가 미분할 수 있는 건 "이 행동을 할 확률" $\log \pi\_\theta(a \mid s)$뿐이다. 그래서 이렇게 한다.

> Advantage가 양수였던 행동은 확률을 올리고, 음수였던 행동은 확률을 내린다.
>
> $$ \nabla_\theta J(\theta) = \mathbb{E}_\pi\left[\nabla_\theta \log \pi_\theta(a_t \mid s_t) \cdot A_t\right] $$
{: .callout .callout-brown data-icon="💡" }

- $\nabla\_\theta \log \pi\_\theta(a\_t \mid s\_t)$: 행동 $a\_t$의 확률을 올리려면 $\theta$를 어느 방향으로 움직여야 하는지. 방향만 알려준다.
- $A\_t$: 그 방향으로 얼마나, 어느 부호로 갈지 정하는 가중치. 양수면 그 방향으로, 음수면 반대로.

이렇게 업데이트하면 좋은 샘플 쪽 확률은 올라가고 나쁜 샘플 쪽 확률은 내려가서, 정책 분포 전체가 좋은 행동 쪽으로 이동한다.

<div class="notion-gap" style="--gap: 1"></div>

#### C. 왜 log가 붙지? (log-derivative trick)

---

우리가 최대로 끌어올릴려는 것은 Return 값이다. 즉 수많은 에피소드, 프레임 각각에서 G가 있고, 그때의 모든 순간들의 정책모델의 action 확률 분포가 있을 것이다. (아 적으면서 이제 확실히 이해가 됐다.)

$J(\theta) = \mathbb{E}\_\pi[G]$

$J = \sum\_a \pi\_\theta(a) G(a)$를 미분하면 $\sum\_a \nabla\_\theta \pi\_\theta(a) G(a)$가 된다.

<div class="notion-gap" style="--gap: 1"></div>

> 여기서 조심할게 그러니까 정책모델, 가중치가 같아도, 결국 액션은 확률분포라는 것을 잊지말자.
{: .callout .callout-brown data-icon="💡" }

![](images/img-008.png){: w="633" }

<div class="notion-gap" style="--gap: 3"></div>

따라서, $\pi(a)$ 자체는 그냥 확률밀도 값이고, 방향벡터는 $\nabla\_\theta \log \pi\_\theta(a)$ 쪽이다. 이걸 "가우시안 분포의 평균 $\mu$를 $a$ 쪽으로 옮겨라"라는 방향벡터로 이해해야 한다. (가우시안이면 $\nabla\_\mu \log \pi(a) = (a-\mu)/\sigma^2$)

> Q. $\nabla\_\theta$가 어떻게 $\nabla\_\mu$로 바뀌지? → chain rule이다.
>
> 정책모델은 행동을 바로 내는 게 아니라 가우시안의 평균 $\mu = \mu\_\theta(s)$를 낸다. 즉 $\theta \rightarrow \mu \rightarrow \log \pi(a)$ 순서로 이어져 있어서, $\theta$는 $\mu$를 통해서만 $\log \pi$에 영향을 준다.
>
> $\nabla\_\theta \log \pi\_\theta(a) = \frac{\partial \log \pi(a)}{\partial \mu} \cdot \nabla\_\theta \mu\_\theta(s) = \frac{a-\mu}{\sigma^2} \cdot \nabla\_\theta \mu\_\theta(s)$
>
> 첫 번째 항은 $\log \pi(a) = -\frac{(a-\mu)^2}{2\sigma^2} - \log(\sigma\sqrt{2\pi})$를 $\mu$로 미분한 것이다.
>
> - $\frac{a-\mu}{\sigma^2}$: $\mu$를 어느 쪽으로 옮길지 (a가 오른쪽이면 +, 왼쪽이면 −)
> - $\nabla\_\theta \mu\_\theta(s)$: $\mu$를 그렇게 옮기려면 가중치 $\theta$를 어떻게 바꿔야 하는지 (backprop)
>
> 그래서 본문에서는 앞부분만 떼서 "방향"으로 설명한 것이고, 코드에서는 `log_prob(a).backward()` 한 줄이 이 두 항을 자동으로 곱해준다.
>
> (이후 코드에서 자세하게 살펴보자)
{: .callout .callout-gray data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

그러니까 우리가 $\sum\_a \pi\_\theta(a) G(a)$가 최대가 되는 방향으로 이동시키는 것은, 결국에는 $G(a)$가 큰 쪽으로 정책모델의 가우시안 분포(평균 $\mu$)를 조금씩 이동시키는 것으로 이해해야한다.

![](images/img-009.png){: w="860" }

<div class="notion-gap" style="--gap: 4"></div>

여기서 항등식 $\nabla\_\theta \pi\_\theta = \pi\_\theta \nabla\_\theta \log \pi\_\theta$를 쓰면,

> ($\log$를 미분하면 $\nabla\_\theta \log \pi\_\theta = \frac{\nabla\_\theta \pi\_\theta}{\pi\_\theta}$이고, 양변에 $\pi\_\theta$를 곱하면 $\nabla\_\theta \pi\_\theta = \pi\_\theta \nabla\_\theta \log \pi\_\theta$)
{: .callout .callout-green data-icon="💡" }

$$
\nabla_\theta J = \sum_a \pi_\theta(a) \nabla_\theta \log \pi_\theta(a) G(a) = \mathbb{E}_\pi\left[\nabla_\theta \log \pi_\theta(a) \cdot G\right]
$$

기댓값 꼴이 되니까 `rollout 샘플들의 평균으로 추정할 수 있고, 환경이나 보상은 전혀 미분하지 않아도 된다. 이게 REINFORCE 알고리즘이다.`

<div class="notion-gap" style="--gap: 1"></div>

#### D. $G$ 대신 $A = G - V$를 써도 되는 이유

---

$V(s)$는 행동과 무관한 값이라 $\mathbb{E}\_\pi[\nabla\_\theta \log \pi\_\theta(a \mid s) \cdot V(s)] = 0$이다. 즉 $V$를 빼도 gradient의 기댓값은 그대로이고, 분산만 크게 줄어든다. 그래서 $V$를 baseline이라고 부르기도 한다.

![](images/img-010.png){: w="633" }

<div class="notion-gap" style="--gap: 1"></div>

#### E. Policy Gradient는 "가중치 붙은 BC"다

---

코드로 보면 Behavior Cloning과의 관계가 바로 보인다.

```py
# Behavior Cloning: 시연 행동의 확률을 올린다 (모든 가중치 = 1)
bc_loss = -policy(s_demo).log_prob(a_demo).mean()

# Policy Gradient: 내가 한 행동의 확률을 Advantage만큼 올리거나 내린다
pg_loss = -(policy(s_rollout).log_prob(a_rollout) * adv).mean()
```

차이는 딱 두 가지다.

|  | Behavior Cloning | Policy Gradient |
|---|---|---|
| 데이터 | 사람 시연 | 정책 자신의 rollout |
| 가중치 | 모든 샘플 1 | 샘플마다 $A\_t$ (음수 가능) |

> BC는 "시연을 따라 해라", Policy Gradient는 "내가 한 것 중 평균보다 나았던 걸 더 해라". 그래서 SmolVLA를 BC로 먼저 학습하고 RL로 넘어가는 게 자연스러운 흐름이다.
{: .callout .callout-green data-icon="💡" }

<div class="notion-gap" style="--gap: 5"></div>

#### F. 남는 문제 → PPO

---

![](images/img-011.png){: w="633" }

이 업데이트는 "현재 정책으로 모은 데이터"에서만 정확하다. 한 번 크게 업데이트하면 정책이 바뀌어서 모아둔 데이터가 금방 쓸모없어지고, 한 스텝을 너무 크게 가면 정책이 망가지기도 한다.

그래서 새 정책이 옛 정책에서 너무 멀어지지 않도록 확률 비율 $\frac{\pi\_{\theta}(a \mid s)}{\pi\_{\theta\_{old}}(a \mid s)}$를 일정 범위(예: 0.8~1.2)로 clip하는 게 PPO다. → Part2에서 정리

<div class="notion-gap" style="--gap: 1"></div>

자 지금까지 배운게 이제 기본 강화학습 내용이다. 그리고 이제 이거를 뼈대로 한단계를 확장한게 PPO이며, 우리가 그렇게 지겹도록 듣던 Isaac Lab에서 강화학습을 진행하는 것이라고 생각하면 될 것이다. 다음 Part2에서는 TD와 PPO를 정리하고 실제로 코드를 돌려보자.
