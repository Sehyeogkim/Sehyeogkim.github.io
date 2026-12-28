---
layout: post
title: "Policy Gradient (5) - Baseline, Actor-Critic"
date: 2026-12-28 11:10:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, policy-gradient, baseline, bias-variance, actor-critic, td-error, advantage]
description: "같은 60점이어도 평소 점수에 따라 잘한 걸 수도, 못한 걸 수도 있다. Baseline이 Variance를 줄이면서도 평균 Gradient는 그대로 두는 이유를 살펴보고, TD Error를 Advantage로 쓰는 1-step Actor-Critic의 구조와 Loss, PyTorch 구현까지 정리한다."
permalink: /blog/robotics/reinforcement-learning/rl-pg-5-baseline-actor-critic/
media_subpath: /blog/robotics/reinforcement-learning/rl-pg-5-baseline-actor-critic/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 31 | Value-based vs. Policy-based Method |
| 32 | Deterministic vs. Stochastic Policy |
| 33 | Policy Gradient Theorem |
| 34 | REINFORCE |
| **35** | **Baseline, Bias, Variance** |
| **36** | **Actor-Critic** |
| 37 | Advantage Actor-Critic (A2C, A3C) |
| 38 | GAE (Generalized Advantage Estimation) |

## Chapter 35. Baseline, Bias, Variance

---

지난 챕터 ([5. Policy Gradient (4) — REINFORCE](/blog/robotics/reinforcement-learning/rl-pg-4-reinforce/))에서는 실행하고 얻은 `Return`을 그대로 곱해서 `Policy`를 업데이트했었다. 근데 로봇이 60점을 받았으면, 이 로봇이 잘한걸까 못한걸까???  즉, 시험이 얼마나 어려웠는지를 알아야한다. 반 평균이 10점이라면 60점 받은 학생은 최상위권이다. 다시 로봇으로 돌아가서, 로봇은 60점짜리 행동을 더 자주 하게 만드는 게 맞을까?? 평소에 같은 상태에서 몇 점 정도 나오는 지부터 봐야 한다.

> Baseline은 이 상태에서 평소 몇 점 정도 나오는지 잡아둔 기준점이다. 실제로 받은 점수에서 이걸 빼보면 방금 고른 행동이 평소보다 얼마나 잘했는지 나온다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 1. 지난 시간 복습

---

지난 시간에는 **REINFORCE**에서 다음 식을 공부했었다.

$$
L(\theta)=-\sum_{t=0}^{T-1}\gamma^tG_t
\log\pi_\theta(a_t\mid s_t)
$$

우리가 했던 과정을 상기해보자.

> 1. Policy Network로 에피소드를 실행한다.
> 2. 각 순간의 State, Action, Reward, Log Probability를 기록한다.
> 3. 에피소드 종료 후 각 시점의 Return $G\_t$를 계산한다.
> 4. Loss를 계산한다.
> 5. Backpropagation으로 파라미터 $\theta$의 Gradient를 구한다.
> 6. Optimizer로 Policy Network를 업데이트한다.
{: .callout .callout-orange data-icon="💡" }

여기까지가 지난번에 했던 REINFORCE다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. 그런데 REINFORCE에는 문제가 있다

---

예를 들어 로봇이 물체를 집는 상황을 생각해 보자.

동일한 초기 상태에서 두 가지 행동을 수행했다고 가정하자. (A and B)

![](images/img-001.png){: w="596" }

REINFORCE에서는 **Return이 양수**이므로 두 행동 모두의 선택 확률을 높이는 방향으로 업데이트할 수 있다.

근데 이 상태에서 평소에 80점을 받는다고 놓고 다시 계산해보자.

| 행동 | 실제 Return | 평균 기대 Return | 상대적 성과 |
|---|---|---|---|
| A | 100 | 80 | +20 |
| B | 60 | 80 | -20 |

> 그러면 A는 $100-80=+20$, B는 $60-80=-20$이다. 이제 B를 뽑은 샘플은 B의 확률을 내리는 방향으로 들어간다.
{: .callout .callout-orange data-icon="💡" }

여기서 등장하는 것이 **`Baseline`**이다.

$$
\hat A_t=G_t-b(s_t)
$$

결국 Loss에서 바뀌는 건 곱해주는 숫자다. $G\_t$ 자리에 $G\_t-b(s\_t)$를 넣어보자.

$$
L(\theta)=-\sum_{t=0}^{T-1}\gamma^t
\underbrace{(G_t-b(s_t))}_{\text{Advantage}}
\log\pi_\theta(a_t\mid s_t)
$$

아까 B는 60점이라서 그냥 Return을 곱하면 확률을 올리는 쪽이었다. 근데 80을 빼니까 $-20$이 돼서 방향이 뒤집혔다. **그러면 샘플 하나의 Gradient는 확실히 달라진 건데**, 여러 번 뽑아서 평균을 내도 달라지는 걸까?? 일단 80을 왜 빼는지부터 보자.

> 1. **Baseline** 같은 60점인데 왜 평소 점수와 비교할까? (방금 이야기함)
> 2. **Variance** 왜 샘플마다 Gradient가 출렁이고, Baseline은 그중 뭘 줄여줄까?
> 3. **Bias** 샘플 하나의 Gradient가 달라졌는데 왜 평균은 그대로일까?
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 3. Baseline · 같은 60점인데 왜 평소 점수와 비교할까?

---

로봇이 똑같이 60점을 받았다고 해보자. 집기 쉬운 상태라서 평소 80점을 받던 곳이면 이번 행동은 $60-80=-20$이다. 집기 어려워서 평소 40점 정도 받던 곳이면 똑같은 60점이어도 $60-40=+20$이다.

Actor가 궁금한 건 이 상태에서 방금 고른 행동을 앞으로 더 자주 고르면 좋을지다. 60점만 보면 두 샘플 다 올리는 쪽인데, 평소 점수를 빼보면 쉬운 상태에서는 내리고 어려운 상태에서는 올리는 신호가 나온다. 여기서 평소 점수를 잡아주는 게 Baseline이다.

(학습이 더 빨라지고, 정확해진다 즉, 생각을 해보면 더 좋고 덜 좋은거를 → 좋고 나쁜거로 구분해버리기 때문이다)

### 4. Variance · 왜 샘플마다 Gradient가 출렁일까?

---

REINFORCE에서 $G\_t$는 `에피소드를 한 번 돌려서 얻은 Return`이다. 일단 같은 상태에서 같은 방식으로 물체를 잡았다고 하자. 그 뒤에 한 번은 배치까지 성공하고, 한 번은 운반하다 떨어뜨리면 파지 시점의 $G\_t$부터 달라진다. 그 숫자를 로그 확률의 Gradient에 곱하니까 샘플마다 업데이트 크기나 방향도 달라질 수 있다.

**여기에 처음부터 집기 쉬운 상태가 뽑혔는지, 어려운 상태가 뽑혔는지에 따른 점수 차이도 섞인다.** 그런데 아까 예시처럼 그 상태에서 평소 받는 점수만큼 빼면, 상태 자체가 쉽고 어려운 데서 따라오는 차이를 줄일 수 있다. 이후에 물체를 떨어뜨리는 식의 변동은 여전히 남지만, Baseline을 잘 잡으면 샘플마다 Gradient가 출렁이는 정도, 즉 **Variance**를 줄일 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. Bias · 샘플의 Gradient는 달라졌는데 왜 평균은 그대로일까?

---

일단 같은 상태에서 A나 B를 뽑는다고 생각해보자. 여기서 $b(s)$는 A를 뽑든 B를 뽑든 똑같은 숫자다. 그러면 Baseline 때문에 빠지는 항을 행동 전체에 대해 평균 낼 때, $b(s)$를 합 밖으로 꺼낼 수 있다.

$$
\begin{aligned}
\mathbb E_{a\sim\pi_\theta(\cdot\mid s)}
\big[b(s)\nabla_\theta\log\pi_\theta(a\mid s)\big]
&=b(s)\nabla_\theta\sum_a\pi_\theta(a\mid s)\\
&=b(s)\nabla_\theta 1=0.
\end{aligned}
$$

> 마지막 줄을 보면 행동 확률을 다 더한 게 1이라서, 미분하면 그냥 0이다. A 하나를 뽑았을 때랑 B 하나를 뽑았을 때 각각 빠지는 값은 다른데, 정책의 선택 확률로 가중평균하면 서로 지워지는 거임. 그래서 **샘플마다 나오는 Gradient는 달라져도 평균 Gradient는 그대로**다. 상태마다 기준점이 다르거나 그 값이 조금 틀려도 이 계산은 성립한다. 같은 상태에서 어떤 행동을 뽑았는지에 따라 기준점이 바뀌지 않고, Actor를 업데이트할 때는 고정된 숫자로 둔다는 조건이다.
{: .callout .callout-blue data-icon="💡" }

---

<div class="notion-gap" style="--gap: 2"></div>

## Chapter 36. Actor-Critic

---

그럼 이 80점은 누가 알려주는 거지?? 상태마다 평소 점수가 다르니까 그걸 예측하는 모델을 하나 두면 된다. 그렇다면 그 모델이 다음 상태의 Value도 예측할 수 있다면, 매번 에피소드가 끝날 때까지 기다려야 하나?

> 행동을 고르는 모델이 Actor, 지금 상태에서 앞으로 받을 Return을 예측하는 모델이 Critic이다. 한 번 행동해서 받은 Reward에 다음 상태의 Value 예측을 붙이면, 1-step Actor-Critic에서는 한 스텝만 보고도 업데이트할 수 있다.
{: .callout .callout-yellow data-icon="💡" }

이렇게 모델을 두 개 두면 각각 뭘로 학습시키는지가 중요하다. 이 부분을 이해하고 PPO로 넘어가자.

### 1. REINFORCE의 근본적인 한계

---

Baseline을 뺐으니 이제 바로 업데이트할 수 있는 거 아닌가?? 식을 다시 보면 $G\_t$가 그대로 있다. $G\_t$를 계산하려면 여전히 뒤에 받을 Reward가 다 나와야 한다.

$$
L(\theta)=-\sum_{t=0}^{T-1}\gamma^t
\underbrace{(G_t-b(s_t))}_{\text{Advantage 추정치}}
\log\pi_\theta(a_t\mid s_t)
$$

여기서 Critic한테 현재 상태의 Value만 물어보면 Baseline을 얻는다. 다음 상태의 Value도 같이 물어보면, 방금 받은 Reward에 앞으로 받을 것 같은 점수를 더해서 Return을 한 스텝 만에 추정할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Actor와 Critic의 역할

---

![](images/img-002.png){: w="682" }

Actor는 우리가 계속이야기하던 정책모델인거고, 그리고 이제 Critic은 Q랑 다르게 행동이 아니라 상태 자체를 평가하기위한 평가 모델이라고 생각하면 쉽다. (여기서 Q 행동 가치 함수 Action value function과 다르게 상태에 대한 점수값이다)

정확히 말하면 V(s) 는 현재 상태에서 최종 에피소드까지 받을 할인 누적 보상의 기댓값을 의미한다. (왜냐하면 정책모델이라서 확률변수적으로 선택하고, 그리고 같은 액션이어도 확률에 따라서 환경이 다르게 반응하기 때문에 항상 기억해야할 것이 확률분포라는 것 → 즉 기댓값)

이제 학습시켜야 하는 파라미터가 두 종류가 된다.

| 구분 | Actor | Critic |
|---|---|---|
| 신경망 | Policy Network | Value Network |
| 파라미터 | $\theta$ | $\phi$ |
| 입력 | State | State |
| 출력 | Action 확률분포 | 기대 Return |
| 학습 목적 | 더 좋은 행동 선택 | 더 정확한 가치 예측 |

### 3. 전체 아키텍처

---

![](images/img-003.png){: w="700" }

> Actor가 행동을 샘플링 → 환경이 보상과 다음 상태를 반환 → Critic의 가치 예측으로 TD Error 계산 → Actor와 Critic을 각각 업데이트
{: .callout .callout-blue data-icon="🔁" }

<div class="notion-gap" style="--gap: 2"></div>

여기서 TD error에 대한 기억을 상기시켜야한다. (예전에 배웠음…)

> - **행동 전**에는 $V\_\phi(s)$로 현재 상태의 가치를 예측.
> - **행동 후**에는 실제로 받은 보상 $r$과 다음 상태 $s'$를 보고, **원래 상태 $s$의 가치**를 $r+\gamma V\_\phi(s')$로 다시 추정.
{: .callout .callout-orange data-icon="💡" }

다시말해 **TD Error는 `한 스텝을 경험하고 나서 원래 상태의 가치 추정이 얼마나 달라졌는지`**

<div class="notion-gap" style="--gap: 1"></div>

여기서 눈여겨볼 건 그림의 TD Error 하나가 양쪽으로 간다는 점이다. Actor는 이 숫자로 방금 고른 행동을 더 자주 고를지 판단하고, Critic은 아까 예측한 Value를 올릴지 내릴지 판단한다. 아래에서 숫자로 해보자.

<div class="notion-gap" style="--gap: 1"></div>

### 4. Critic은 정확히 무엇을 학습하는가?

---

우리가 과거에 배웠던 **State Value Function**을 그대로 사용한다.

$$
V^\pi(s_t)=\mathbb E_\pi[G_t\mid s_t]
$$

즉, 현재 상태에서 현재 Policy를 계속 사용했을 때 얻을 것으로 기대하는 미래 누적 보상이다. 그리고 Critic은 이것을 신경망으로 근사한다는 것.

$$
V_\phi(s_t)\approx V^\pi(s_t)
$$

그런데 Critic을 학습시키려면 당연히 Ground Truth에 해당하는 Target이 필요하겠지??

여기서 우리가 Chapter 21에서 공부했던 **Temporal Difference Learning**이 다시 등장한다.

$$
y_t=r_{t+1}+\gamma V_\phi(s_{t+1})
$$

이걸 TD Target이라고 한다. 여기서 $r\_{t+1}$은 $a\_t$를 하고 바로 받은 Reward다. 정말 에피소드가 끝난 거라면 뒤에 받을 보상이 없으니까 다음 State의 Value는 0이고, 방금 받은 $r\_{t+1}$만 남는다.

Critic의 Loss는 다음과 같다.

$$
\boxed{
L_{\text{critic}}(\phi)=
\frac12
\left(y_t-V_\phi(s_t)\right)^2
}
$$

<div class="notion-gap" style="--gap: 1"></div>

### 5. TD Error가 어떻게 Advantage가 되는가?

---

원래 Advantage의 정의는 다음과 같았다.

$$
A^\pi(s_t,a_t)
=Q^\pi(s_t,a_t)-V^\pi(s_t)
$$

그런데 환경에서 **Action을 실제로 한번 실행**하면, Q-value를 다음과 같이 추정할 수 있다.

$$
\widehat Q_t= r_{t+1}+\gamma V_\phi(s_{t+1})
$$

따라서,

$$
\boxed{
\hat A_t=r_{t+1}+\gamma V_\phi(s_{t+1})
-V_\phi(s_t)
}
$$

자세히 보면 사실 이 식이 바로 TD Error이었다.

$$
\delta_t=r_{t+1}+\gamma V_\phi(s_{t+1})
-V_\phi(s_t)
$$

즉, **TD Error를 action을 한번실행했을 때의 Advantage의 추정값으로 사용할 수 있다는 것**이 핵심이다.

<div class="notion-gap" style="--gap: 1"></div>

바로 예시로 살펴보자.

![](images/img-004.png){: w="698" }

방금 받은 Reward가 1점이고 할인율이 0.9라면, 지금 State에서 받을 걸로 다시 계산한 값은 $1+0.9\times8=8.2$점이다. 처음에 예상한 5점이랑 비교해보자.

$$
\begin{aligned}
\delta_t&=1+0.9\times8-5\\
&=3.2
\end{aligned}
$$

그러면 똑같은 +3.2를 보고 Actor랑 Critic은 각각 뭘 바꾸는 거지??

> - **Actor** 입장에서는 방금 고른 Action이 기대보다 +3.2점 좋게 나온 샘플이다. 그 Action의 확률을 올리는 쪽으로 간다.
> - **Critic** 입장에서는 내가 5점이라고 예측했는데 새로 계산한 Target이 8.2점이다. 그래서 지금 State의 Value 예측을 올리는 쪽으로 간다.
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

#### Actor-Critic 계산 실험

| 항목 | 값 |
|---|---|
| 현재 상태 가치 $V(s\_t)$ | 5.00 |
| 다음 상태 가치 $V(s\_{t+1})$ | 8.00 |
| 즉시 보상 $r\_{t+1}$ | 1.00 |
| 할인율 $\gamma$ | 0.90 |
| TD Target $y\_t$ | 8.20 |
| TD Error $\delta\_t$ | +3.20 |

여기서 처음에 5점이 아니라 10점으로 예상했다고 해보자. 나머지 숫자는 그대로 두면 Target도 바뀔까?? Actor는 이번에도 같은 방향으로 업데이트할까?

<div class="notion-gap" style="--gap: 1"></div>

### 6. Actor와 Critic의 Loss

---

따라서 최종적으로 학습에 필요한 Loss가 두 개 생긴다.

#### Actor Loss

$$
\boxed{
L_{\text{actor}}(\theta)
=-\hat A_t\log\pi_\theta(a_t\mid s_t)
}
$$

#### Critic Loss

$$
\boxed{
L_{\text{critic}}(\phi)
=\frac12\left(
r_{t+1}+\gamma V_\phi(s_{t+1})-V_\phi(s_t)
\right)^2
}
$$

Actor는 Policy Gradient로 학습하고, Critic은 TD Learning으로 학습하는 것.

#### PyTorch 구현

```py
# 1. Actor가 Action 선택
dist = actor(state)
action = dist.sample()
log_prob = dist.log_prob(action)

# 2. 환경에서 Action 실행
next_state, reward, done = env.step(action)

# 3. Critic의 Value 예측
value = critic(state)

# 4. TD Target 계산
with torch.no_grad():
    next_value = critic(next_state)
    target = reward + gamma * (1 - done) * next_value

# 5. Advantage 계산
advantage = target - value

# 6. Actor 학습
actor_loss = -(log_prob * advantage.detach()).mean()

actor_optimizer.zero_grad()
actor_loss.backward()
actor_optimizer.step()

# 7. Critic 학습
critic_loss = 0.5 * advantage.pow(2).mean()

critic_optimizer.zero_grad()
critic_loss.backward()
critic_optimizer.step()
```

여기서 중요한 것이 `advantage.detach()`

Actor를 업데이트할 때 Advantage는 평가 점수로만 사용하고, Actor Loss를 통해 Critic의 파라미터까지 변경하지 않도록 Gradient를 차단하는 것이다.

위 코드는 개념 설명을 위한 별도 네트워크 기반 1-step Actor-Critic의 의사 구현이다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. REINFORCE vs. Actor-Critic

---

| 구분 | REINFORCE | 1-step Actor-Critic |
|---|---|---|
| Policy Network | O | O |
| Value Network | X | O |
| 평가 신호 | 실제 Return | TD Advantage |
| 기반 학습 방식 | Monte Carlo | Temporal Difference |
| 에피소드 종료 필요 | O | X |
| Bootstrapping | X | O |
| Variance | 상대적으로 높음 | 일반적으로 낮음 |
| Bias | 일반적으로 없음 | Critic 오차에 따라 발생 가능 |

결국 지금까지 우리가 따로 공부했던 개념들이 여기서 합쳐지는 것이다.

- **Policy Gradient → Actor**
- **TD Learning → Critic**
- **Baseline → Value Function**
- **Advantage → Actor의 학습 신호**
