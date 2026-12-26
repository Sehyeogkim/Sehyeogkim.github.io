---
layout: post
title: "고전 강화학습 (4) - Bootstrapping, n-step Return, TD(λ)"
date: 2026-12-16 10:20:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, bootstrapping, n-step-td, td-lambda, eligibility-trace, gae]
description: "Bootstrapping의 정확한 의미에서 출발해 MC와 TD(0) 사이를 잇는 n-step Return을 유도하고 직접 계산한다. 여러 n-step Return을 가중 평균하는 λ-return, TD Error 가중합으로의 변형, Forward/Backward View와 Eligibility Trace를 정리한 뒤 PPO의 GAE와 연결하고 Long-horizon 로봇 작업에 적용해 본다."
permalink: /blog/robotics/reinforcement-learning/rl-classic-4-n-step-td-lambda/
media_subpath: /blog/robotics/reinforcement-learning/rl-classic-4-n-step-td-lambda/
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
| 24 | Q-Learning |
| 25 | On-policy vs. Off-policy |

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 22. Bootstrapping, n-step Return & TD(λ)

지난 두 Chapter에서 Monte Carlo와 TD Learning을 배웠다. 여기서도 같은 Policy를 따르는 경험으로 그 정책의 가치를 추정하는 Prediction을 기준으로 설명한다.

Monte Carlo는 미래의 모든 Reward를 실제로 경험한 뒤 학습하고, TD(0)는 한 번의 Reward만 실제로 경험한 뒤 나머지 미래를 Value Function으로 예측했다.

그런데 생각해 보면 굳이 두 가지 극단적인 방법 중 하나만 선택할 필요는 없다.

> **미래의 5개 Timestep은 실제로 경험하고, 그 이후의 미래는 Value Network로 예측하면 어떨까?**
{: .callout .callout-green data-icon="💡" }

이 관계를 이해하면 이후 PPO와 GAE로 자연스럽게 연결할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. Bootstrapping의 정확한 의미

Bootstrapping은 **현재의 가치 추정값을 학습 목표(Target)의 일부로 사용하여 가치를 갱신하는 것**이다.

여기서 $\hat V$는 실제 가치 함수가 아니라 현재 학습 중인 가치 추정값이다. 지난 Chapter의 TD Target을 다시 살펴본다.

$$
y_t=r_{t+1}+\gamma \hat V(s_{t+1})
$$

여기에는 성격이 다른 두 가지 정보가 포함된다.

![](images/img-001.png){: w="665" }

여기서 예측하는 것은 환경의 전이 모델이 아니라 현재의 Value 추정값이다.

`Value Function`이 현재 예측한 값을 Target에 넣는 것이 핵심이다. 그러니까 단순히 계산 결과를 재사용하는 모든 경우를 Bootstrapping이라고 부르는 것은 아니다. DP에서 부분 문제의 결과를 재사용한다는 일반적인 아이디어와, 가치 추정값을 Target에 넣는다는 의미를 구분해야 한다.

MC는 실제 보상들로 전체 Return을 계산하여 Target으로 사용하므로, 그 Target에 추정 Value를 넣는 Bootstrapping을 사용하지 않는다.

| 알고리즘 | 학습 목표 | Bootstrapping |
|---|---|---|
| Dynamic Programming | 모든 전이 결과의 기대 Reward + Value | O |
| Monte Carlo | 실제 전체 Return | X |
| TD(0) | 실제 Reward 1개 + 다음 Value | O |
| n-step TD | 실제 Reward n개 + 이후 Value | 종료 전에 Bootstrap할 때 O |

### 2. n-step Return의 직관적인 이해

로봇이 사과를 집어 바구니에 넣는 과정이 다음과 같이 구성되어 있다고 가정한다.

![](images/img-002.png){: w="662" }

현재 $s\_0$의 Value를 학습한다고 가정한다.

<div class="notion-gap" style="--gap: 1"></div>

#### 2.1 1-step Return (TD(0))

한 번의 Reward만 실제로 경험하고 나머지는 예측한다.

$$
G_t^{(1)}=r_{t+1}+\gamma \hat V(s_{t+1})
$$

#### 2.2 2-step Return

두 번의 Reward를 실제로 경험하고 나머지는 예측한다.

$$
G_t^{(2)}=
r_{t+1}+\gamma r_{t+2}
+\gamma^2\hat V(s_{t+2})
$$

#### 2.3 3-step Return

세 번의 Reward를 실제로 경험한다.

$$
G_t^{(3)}=
r_{t+1}+\gamma r_{t+2}
+\gamma^2r_{t+3}
+\gamma^3\hat V(s_{t+3})
$$

#### 2.4 Monte Carlo

종료 시점까지 모든 Reward를 실제로 경험한다.

$$
G_t=r_{t+1}+\gamma r_{t+2}
+\gamma^2r_{t+3}+\cdots
$$

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-003.png){: w="505" }

이 그림은 n-step Target을 비교하기 위한 별도의 일반 개념도이다. 앞 그림이나 4절의 수치 예시와 종료 시점이 같다고 가정하지 않는다.

<div class="notion-gap" style="--gap: 1"></div>

> 그러니까 어디까지 실제 경험의 Reward를 사용하고, 어느 시점 이후를 Value Function의 추정값으로 대신할 것인지 정하는 문제이다.
{: .callout .callout-green data-icon="💡" }

### 3. n-step Return의 수학적 유도

Chapter 12에서 배웠던 Return의 재귀적 관계부터 시작한다.

$$
G_t=r_{t+1}+\gamma G_{t+1}
$$

여기에 다음 Timestep의 Return을 대입하면,

$$
G_t=r_{t+1}+\gamma(r_{t+2}+\gamma G_{t+2})
$$

정리하면,

$$
G_t=r_{t+1}+\gamma r_{t+2}
+\gamma^2G_{t+2}
$$

이 과정을 $n$번 반복하면,

$$
G_t=
\sum_{k=0}^{n-1}\gamma^kr_{t+k+1}
+\gamma^nG_{t+n}
$$

여기서 마지막 Return인 $G\_{t+n}$을 현재 Value Function의 예측값으로 대체하는 것이다.

$$
G_{t+n}\quad\longrightarrow\quad \hat V(s_{t+n})
$$

따라서,

$$
\boxed{
G_t^{(n)}=
\sum_{k=0}^{n-1}\gamma^kr_{t+k+1}
+\gamma^n\hat V(s_{t+n})
}
$$

이것이 **n-step Return**이다.

그리고 기존의 TD 업데이트 구조에 그대로 대입하면 된다.

$$
\boxed{
\hat V(s_t)\leftarrow \hat V(s_t)+
\alpha[G_t^{(n)}-\hat V(s_t)]
}
$$

| n의 크기 | 의미 |
|---|---|
| $n=1$ | TD(0) |
| $n=2$ | 두 번의 실제 Reward 활용 |
| $n=5$ | 다섯 번의 실제 Reward 활용 |
| $n=100$ | 100번의 실제 Reward 활용 |
| $n\geq T-t$ | 전체 Return 활용, Monte Carlo |

여기서 $T$는 실제 Episode의 종료 시점이다. n-step 이내에 종료된다면 종료 시점까지만 Reward를 합산하고 Bootstrapping 항은 제거한다. 종료 이후 추가 보상이 없어 $\hat V(s\_T)=0$으로 둔다.

### 4. 직접 n-step Return을 계산하기

다음과 같은 로봇 작업의 실제 경험이 있다고 가정한다.

할인율은 0.9이고, 현재 Value Function의 예측값은 다음과 같다.

| Timestep | State | 현재 Value 예측 | 다음 Reward |
|---|---|---|---|
| 0 | 접근 | 5 | +1 |
| 1 | 잡기 시도 | 8 | -2 |
| 2 | 재시도 | 6 | +3 |
| 3 | 운반 | 4 | +10 |
| 4 | Terminal | 0 | — |

현재 $s\_0$의 가치를 학습한다.

실제 보상은 $1,-2,3,10$이고 $\gamma=0.9$이다. 현재 추정값을 사용하여 각 Target을 계산하면 다음과 같다.

$$
G_0^{(1)}=1+0.9(8)=8.2
$$

$$
G_0^{(2)}=1+0.9(-2)+0.9^2(6)=4.06
$$

$$
G_0^{(3)}=1+0.9(-2)+0.9^2(3)+0.9^3(4)=4.546
$$

$$
G_0^{(4)}=1+0.9(-2)+0.9^2(3)+0.9^3(10)=8.92
$$

네 번째 전이에서 실제로 종료되고 이후 보상이 없으므로 Terminal Value는 0이다. 따라서 4-step Target은 이 Episode의 전체 Return과 같다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 그렇다면 n은 클수록 좋은가?

이것이 n-step TD에서 가장 중요한 Hyperparameter 문제이다.

#### 5.1 n이 작은 경우

실제 Reward를 적게 사용하고, 나머지 미래는 대부분 Value Function에 의존한다.

Value Function이 충분히 정확하다면 효율적으로 학습할 수 있지만, 아직 학습 초기라면 부정확한 미래 예측에 크게 의존할 수 있다.

#### 5.2 n이 큰 경우

실제 미래 Reward를 많이 사용하므로 Value Function의 예측에 덜 의존한다.

하지만 미래에 발생하는 확률적인 사건들의 영향이 많이 포함되고, 학습 목표를 구성하는 데 더 오래 기다려야 한다. n이나 λ가 커질수록 Bias와 Variance가 항상 일정한 방향으로 변한다는 보장은 없으며, 이 비교는 일반적인 경향이다.

![](images/img-004.png){: w="655" }

### 6. TD(λ)는 왜 등장했는가?

여기서 또 하나의 생각을 할 수 있다.

굳이 1-step, 3-step, 10-step 중 하나만 선택해야 할까?

**서로 다른 n-step Return을 계산한 다음 적절한 비율로 평균 내면 어떨까?**

예를 들어,

$$
G_0^{(1)}=8.2
$$

$$
G_0^{(2)}=4.06
$$

$$
G_0^{(3)}=4.546
$$

$$
G_0^{(4)}=8.92
$$

이 네 가지 학습 목표를 모두 활용하는 것이다.

이러한 아이디어를 체계화한 것이 TD(λ)의 **λ-return**이다.

여기서 등장하는 $\lambda$는 짧은 미래를 활용할 것인지, 긴 미래를 활용할 것인지 조절하는 Hyperparameter이다.

$$
0\leq\lambda\leq1
$$

### 7. λ-return의 수학적 정의

먼저 계속되는 경험에서 사용하는 무한합 형태를 살펴본다. 이 식은 $0\le\lambda<1$이고 해당 합이 잘 정의되는 경우의 표현이다.

$$
\boxed{
G_t^\lambda=(1-\lambda)
\sum_{n=1}^{\infty}\lambda^{n-1}G_t^{(n)}
}
$$

이것을 풀어 쓰면,

$$
\begin{aligned}
G_t^\lambda={}&(1-\lambda)G_t^{(1)}\\
&+(1-\lambda)\lambda G_t^{(2)}\\
&+(1-\lambda)\lambda^2 G_t^{(3)}\\
&+(1-\lambda)\lambda^3 G_t^{(4)}\\
&+\cdots
\end{aligned}
$$

각 n-step Return에 서로 다른 가중치를 곱하고 합산하는 구조이다.

| Return | 가중치 |
|---|---|
| 1-step | $1-\lambda$ |
| 2-step | $(1-\lambda)\lambda$ |
| 3-step | $(1-\lambda)\lambda^2$ |
| 4-step | $(1-\lambda)\lambda^3$ |
| n-step | $(1-\lambda)\lambda^{n-1}$ |

가중치들의 합은 등비급수의 성질에 의해 1이 된다.

$$
(1-\lambda)\sum_{n=1}^\infty\lambda^{n-1}
=1
$$

즉, 여러 n-step Return에 대한 가중 평균이다.

<div class="notion-gap" style="--gap: 1"></div>

#### 7.1 유한 Episode에서의 λ-return

위 무한합 식에 $\lambda=1$을 그대로 대입해서는 안 된다. 실제 종료 시점이 $T$이고 남은 단계 수를 $L=T-t$라고 하면, 종료 이후 보상이 없을 때 유한 Episode의 λ-return은 다음과 같다.

$$
\boxed{G_t^\lambda=(1-\lambda)\sum_{n=1}^{L-1}\lambda^{n-1}G_t^{(n)}+\lambda^{L-1}G_t}
$$

여기서 마지막 항은 종료까지의 전체 Return이다. 짧은 n-step Target들에 주고 남은 가중치 $\lambda^{L-1}$를 전체 Return에 부여한 것이다. 가중치의 합은 1이며, $\lambda=0$이면 1-step TD(0), $\lambda=1$이면 전체 Return을 사용하는 MC Target이 된다. 남은 단계가 하나뿐이면 두 경우 모두 동일한 마지막 보상을 사용한다.

앞의 4-step 예시에서 $\lambda=0.5$라면 가중치는 순서대로 $0.5,0.25,0.125,0.125$이다. 종료까지의 전체 Return에는 남은 가중치를 합쳐서 부여한다.

$$
\begin{aligned}
G_0^\lambda={}&0.5(8.2)+0.25(4.06)\\
&+0.125(4.546)+0.125(8.92)\\
={}&6.79825
\end{aligned}
$$

### 8. γ, α, λ는 정확히 무엇이 다른가?

이제 강화학습에서 중요한 Hyperparameter 세 가지가 모두 등장했다.

![](images/img-005.png){: w="671" }

| 구분 | 0에 가까울 때 | 1에 가까울 때 |
|---|---|---|
| $\gamma$ | 즉각적인 보상 중시 | 장기 보상 중시 |
| $\alpha$ | 작은 업데이트 | 큰 업데이트 |
| $\lambda$ | 짧은 n-step Return 중시 | 긴 n-step Return 중시 |

특히 $\gamma$와 $\lambda$를 혼동하지 않아야 한다.

예를 들어 할인율을 0.99로, Lambda를 0으로 설정할 수도 있다.

이 경우 장기적인 보상은 중요하게 생각하지만, 학습할 때는 한 번의 실제 Reward와 다음 State의 Value를 활용하는 TD(0)를 사용하는 것이다.

**γ는 무엇을 최적화할지 결정하고, λ는 그 가치를 어떤 방식으로 추정할지 결정한다.**

### 9. 그런데 모든 n-step Return을 계산해야 하는가?

지금까지 배운 λ-return은 같은 시점 t에서 출발하는 여러 길이의 n-step Target을 섞은 것이다. 여기서 섞는 대상은 서로 다른 시점의 State 자체가 아니라, 같은 State의 가치를 학습하기 위한 서로 다른 길이의 Target이다. 이 표현에는 계산상의 문제가 하나 있다.

로봇의 Episode가 1,000 Timestep이라면,

$$
G_t^{(1)},G_t^{(2)},\ldots,G_t^{(1000)}
$$

이런 Return들을 모두 계산하고 가중 평균하는 것으로 표현되어 있다.

모든 State에서 이러한 계산을 독립적으로 수행한다면 비효율적이다.

그런데 놀랍게도 λ-return은 기존에 배웠던 **TD Error의 가중합**으로 표현할 수 있다.

우선 TD Error를 다시 살펴본다.

$$
\delta_t=r_{t+1}+\gamma \hat V(s_{t+1})-\hat V(s_t)
$$

#### 9.1 1-step Return과 TD Error

$$
G_t^{(1)}=r_{t+1}+\gamma \hat V(s_{t+1})
$$

따라서,

$$
\boxed{G_t^{(1)}-\hat V(s_t)=\delta_t}
$$

#### 9.2 2-step Return과 TD Error

이번에는 두 시점의 TD Error를 할인해서 더한다.

$$
\delta_t+\gamma\delta_{t+1}
$$

각각의 수식을 대입하면,

$$
\begin{aligned}
={}&r_{t+1}+\gamma \hat V(s_{t+1})-\hat V(s_t)\\
&+\gamma[r_{t+2}+\gamma \hat V(s_{t+2})
-\hat V(s_{t+1})]
\end{aligned}
$$

여기서 중간 State의 Value가 서로 상쇄된다.

#### 중간 Value 항의 상쇄

$$
\delta_t=r_{t+1}+\textcolor{#dc2626}{\gamma \hat V(s_{t+1})}-\hat V(s_t)
$$

$$
\gamma\delta_{t+1}=\gamma r_{t+2}+\gamma^2\hat V(s_{t+2})-\textcolor{#dc2626}{\gamma \hat V(s_{t+1})}
$$

$$
\delta_t+\gamma\delta_{t+1}=G_t^{(2)}-\hat V(s_t)
$$

빨간색으로 표시한 두 항이 서로 상쇄된다.

결국,

$$
\boxed{
G_t^{(2)}-\hat V(s_t)=
\delta_t+\gamma\delta_{t+1}
}
$$

#### 9.3 n-step Return으로 일반화

동일한 원리를 $1\le n\le T-t$인 범위에서 반복 적용하면,

$$
\boxed{
G_t^{(n)}-\hat V(s_t)=
\sum_{k=0}^{n-1}\gamma^k\delta_{t+k}
}
$$

라는 관계를 얻는다.

단, 이 유도에서는 모든 TD Error를 동일하게 고정된 추정 가치 함수 $\hat V$로 계산한다고 가정한다. 아래 λ-return의 관계도 같은 추정값과 Terminal Value 0을 사용하는 유한 Episode에 대한 식이다.

#### 9.4 λ-return에 적용

이제 여러 n-step Return을 가중평균하면 다음과 같은 수식을 얻는다.

$$
\boxed{
G_t^\lambda-\hat V(s_t)=
\sum_{k=0}^{T-t-1}(\gamma\lambda)^k\delta_{t+k}
}
$$

풀어서 쓰면,

$$
\begin{aligned}
G_t^\lambda-\hat V(s_t)={}&\delta_t\\
&+\gamma\lambda\delta_{t+1}\\
&+(\gamma\lambda)^2\delta_{t+2}\\
&+(\gamma\lambda)^3\delta_{t+3}\\
&+\cdots
\end{aligned}
$$

이 수식은 굉장히 중요하다. 같은 가중합을 모든 State에서 따로 처음부터 계산하는 대신, 뒤에서부터 누적하여 계산할 수 있다. 가중합을 $D\_t$라고 하면 다음 관계로 뒤에서부터 한 번씩 계산한다.

$$
D_t=\delta_t+\gamma\lambda D_{t+1},\qquad D_T=0
$$

그리고 $G\_t^\lambda=\hat V(s\_t)+D\_t$로 Target을 얻는다. 이 변형은 중복 계산을 줄이는 방법이며, 아직 발생하지 않은 미래의 TD Error를 미리 알아내는 방법은 아니다. 뒤에서부터 누적하려면 해당 구간의 경험과 TD Error가 먼저 준비되어 있어야 한다.

<div class="notion-gap" style="--gap: 1"></div>

**여러 n-step Return을 각각 계산하는 대신, 여러 Timestep의 TD Error를 가중합하는 것으로 동일한 학습 목표를 구성할 수 있다는 것이다.**

### 10. Forward View와 Backward View

**Forward View**는 현재 State의 Target을 미래의 여러 n-step Return의 가중 평균으로 정의하는 관점이다. 위에서는 이 Target과 현재 추정값의 차이를 미래 TD Error들의 가중합으로 다시 표현했다.

그런데 반대로 생각할 수도 있다.

현재 Timestep에서 TD Error가 발생했을 때, 과거에 방문했던 State들의 Value를 같이 갱신하는 것이다.

예를 들어 A→B→C로 이동한다고 생각하면, Forward View는 A를 학습하기 위해 그 이후에 얻을 보상이나 TD Error들을 모아 Target을 구성한다. Backward View는 C에서 지금 TD Error가 관측되었을 때, A와 B를 얼마나 최근에 방문했는지 기억해 두었다가 그 오차를 과거 State들에도 반영한다. 그러니까 미래의 오차를 먼저 알아내는 대신, 시간이 흐르며 실제로 발생한 현재 오차를 과거 방문 기록에 전달하는 것이다.

이것을 **Backward View**라고 한다. 앞에서 유도한 정확한 동일성은 고정된 가치 추정값을 사용하는 조건에서 이해해야 하며, 매 단계 추정값을 바꾸는 일반적인 온라인 구현이 항상 같은 결과를 낸다는 뜻은 아니다.

![](images/img-006.png){: w="669" }

이 그림도 여러 시점의 관계를 보여 주는 일반 개념도이며, 4절의 수치 예시와 종료 시점이 같다고 가정하지 않는다. 오래전 State의 영향이 작아진다는 표현은 각 State를 한 번씩 방문하고 $\gamma\lambda<1$일 때 가중치가 감쇠하는 직관이다. 같은 State를 다시 방문해 영향이 누적되거나 $\gamma\lambda=1$인 경우에는 이 표현을 그대로 적용할 수 없다.

<div class="notion-gap" style="--gap: 1"></div>

### 11. Eligibility Trace란 무엇인가?

각 State마다 Value뿐만 아니라 최근에 해당 State를 얼마나 방문했는지를 나타내는 변수 $e(s)$를 추가하는 것이다.

$$
e_t(s)
$$

각 Episode를 시작할 때 모든 State의 Trace를 0으로 초기화한다. 이때 이전 Episode에서 학습한 Value는 유지한다.

시간이 지나면 기존 Trace는 감소하고, 현재 방문한 State의 Trace는 증가한다.

$$
\boxed{
e_t(s)=\gamma\lambda e_{t-1}(s)
+\mathbf 1[S_t=s]
}
$$

여기서 $\mathbf 1[S\_t=s]$는 현재 방문한 State라면 1, 아니라면 0을 의미한다.

이것은 대표적인 Accumulating Trace 방식이다.

각 전이에서 TD Error는 Value를 변경하기 전에 한 번 계산한다. 그다음 같은 TD Error를 사용하여 각 State의 Value를 다음과 같이 갱신한다.

$$
\boxed{
\hat V(s)\leftarrow\hat V(s)+\alpha\delta_t e_t(s)
}
$$

표 형식의 TD(0)에서는 현재 State의 Value만 업데이트했지만, Eligibility Trace를 사용하면 과거에 방문했던 여러 State의 Value를 같이 갱신할 수 있다.

#### 11.1 로봇 환경에서 직접 계산

모든 Value와 Trace가 0으로 초기화되어 있고 다음과 같은 Episode를 경험한다고 가정한다.

$$
A\xrightarrow{0}B\xrightarrow{0}C
\xrightarrow{+10}\text{Terminal}
$$

Hyperparameter는 다음과 같다.

$$
\gamma=0.9,\quad\lambda=0.8,\quad\alpha=0.1
$$

따라서 Trace의 감소율은,

$$
\gamma\lambda=0.72
$$

각 시점에서 현재 State의 Trace를 먼저 갱신한 뒤, 관측한 TD Error로 모든 State의 Value를 갱신한다. 이 Episode에서는 다음과 같다.

| 시점 | 현재 State | TD Error $\delta\_t$ | $e\_t(A)$ | $e\_t(B)$ | $e\_t(C)$ |
|---|---|---|---|---|---|
| $t=0$ | A | 0 | 1 | 0 | 0 |
| $t=1$ | B | 0 | 0.72 | 1 | 0 |
| $t=2$ | C | 10 | 0.5184 | 0.72 | 1 |

처음 두 전이에서는 보상과 Value 추정값이 모두 0이므로 TD Error도 0이다. 마지막에 C에서 종료 상태로 가며 +10을 받고, Terminal Value는 0이므로 TD Error가 10이 된다. 따라서 최종 Value는 다음과 같다.

$$
\begin{aligned}
\hat V(A)&=0+0.1(10)(0.5184)=0.5184\\
\hat V(B)&=0+0.1(10)(0.72)=0.72\\
\hat V(C)&=0+0.1(10)(1)=1
\end{aligned}
$$

그러니까 마지막 보상을 받았을 때 C만 학습하는 것이 아니라, 최근 방문 기록이 남아 있는 A와 B도 함께 학습하는 것이다. 새 Episode를 시작할 때는 Trace를 다시 0으로 초기화한다.

### 12. 결국 이것이 PPO의 GAE와 연결된다

드디어 PPO와 연결되는 중요한 부분이다.

Chapter 14에서 Advantage를 다음과 같이 정의했다.

$$
A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)
$$

그리고 Chapter 21에서는 정확한 $V^\pi$를 사용하고 이후 동일한 Policy $\pi$를 따른다면 TD Error의 조건부 기댓값이 Advantage와 일치한다는 것을 배웠다. 이 조건의 TD Error를 $\delta\_t^\pi$라고 표기한다.

$$
\mathbb E[\delta_t^\pi\mid S_t=s_t,A_t=a_t]=A^\pi(s_t,a_t)
$$

하지만 한 번의 TD Error만 사용하면 환경의 확률적 결과나 Value Network의 예측 오차에 영향을 받을 수 있다.

그래서 여러 시점의 TD Error를 활용해 Advantage를 추정하는 방법이 등장한다.

그것이 **Generalized Advantage Estimation(GAE)**이다.

$$
\boxed{
\hat A_t^{\text{GAE}}=
\sum_{k=0}^{T-t-1}(\gamma\lambda)^k\delta_{t+k}
}
$$

앞에서 보았던 수식이 다시 등장한다. 실제 GAE를 계산하는 $\delta\_t$는 하나의 고정된 Critic 추정값 $\hat V\_\phi$로 만든 $r\_{t+1}+\gamma\hat V\_\phi(s\_{t+1})-\hat V\_\phi(s\_t)$이다. 실제 종료 상태에서는 이후 보상이 없어 Bootstrap 항을 0으로 처리한다.

이는 앞에서 유도한 λ-return과 현재 Value의 차이이다.

$$
\boxed{
\hat A_t^{\text{GAE}}=G_t^\lambda-\hat V_\phi(s_t)
}
$$

동일한 고정 Value 추정과 종료 처리를 사용한다는 가정에서 성립하는 관계이다. 추정 Critic을 사용하므로 이 값이 참 Advantage와 정확히 같거나 항상 불편 추정이라는 뜻은 아니다.

![](images/img-007.png){: w="600" }

![](images/img-008.png){: w="603" }

TD(λ)에서는 여러 TD Error를 이용해 Value Function을 학습하는 데 초점을 맞추고, GAE에서는 이러한 구조를 Policy Gradient에 필요한 Advantage 추정에 활용한다.

수학적 뿌리는 같지만 사용 목적이 다른 것이다. TD(λ)는 Value를 갱신하는 데 오차를 사용하고, PPO의 GAE는 Policy 갱신에 필요한 Advantage를 추정한다. 따라서 GAE 식 자체가 Value Network의 파라미터를 갱신하는 식은 아니다.

GAE의 정확한 Policy Gradient 연결 과정은 Chapter 38에서 다시 다룬다.

### 13. 실제 로봇 Long-horizon Task에 적용하면?

로봇이 총 1,000 Timestep의 작업을 수행하고 마지막에만 +10의 보상을 얻는다고 가정한다.

모든 Value는 0으로 초기화되어 있다.

![](images/img-009.png){: w="641" }

이 그림은 각 State를 한 번씩 방문하는 표 형식의 문제에서, 첫 성공 Episode를 시간 순서대로 한 번 학습하는 상황이다. 실제 종료 시점에는 남아 있는 n-step Target도 계산해 갱신한다.

| 방법 | 마지막 보상이 Target에 포함되는 범위 |
|---|---|
| TD(0) | 종료 직전의 State 1개 |
| 10-step TD | 마지막 10개 State |
| 100-step TD | 마지막 100개 State |
| Monte Carlo | Episode의 전체 1,000개 State |

처음에는 모든 Value가 0이므로 TD(0)의 앞쪽 전이에서는 보상도, 다음 Value도 0이다. 마지막 전이에서만 TD Error가 10이 된다. 이후 경험을 반복하면 갱신된 미래 Value를 통해 더 앞선 State도 학습할 수 있다.

그림의 색은 보상이 전달되는 범위를 나타내며 크기를 뜻하지 않는다. MC에서 첫 State의 Target도 할인에 따라 $10\gamma^{999}$가 된다.

Eligibility Trace를 사용하면 마지막 TD Error를 더 이전의 State에도 반영할 수 있다. 이 예시처럼 State마다 한 번씩 방문하고 초기 Value가 0인 경우, 첫 State의 갱신량은 다음과 같다.

$$
\Delta\hat V(s_0)=\alpha\,10(\gamma\lambda)^{999}
$$

그러니까 $\gamma\lambda<1$이면 먼 과거의 Trace는 매우 작아질 수 있다. 과거의 넓은 범위에 신호를 반영하는 것과, 그 신호가 충분히 커서 학습에 효과적인 것은 구분해야 한다. Neural Network가 여러 State를 함께 일반화하거나 다른 순서로 재학습하는 경우에는 위 표의 범위도 달라질 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

참고: [Sutton & Barto — n-step Bootstrapping과 Eligibility Traces](https://web.stanford.edu/class/psych209/Readings/SuttonBartoRL.pdf), [GAE 원논문 §3](https://arxiv.org/html/1506.02438v6#S3)
