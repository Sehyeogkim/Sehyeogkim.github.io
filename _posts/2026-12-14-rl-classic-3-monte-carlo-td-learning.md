---
layout: post
title: "고전 강화학습 (3) - Monte Carlo Method & TD Learning"
date: 2026-12-14 21:00:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, monte-carlo, td-learning, bootstrapping, bias-variance]
description: "환경 모델 없이 경험만으로 가치를 추정하는 Monte Carlo Method와 TD Learning을 정리한다. 표본평균과 First-Visit/Every-Visit, Incremental Mean과 학습률, MC Control, 그리고 TD Target·TD Error·Bootstrapping, Bias-Variance, TD Error와 Advantage의 관계, Semi-gradient TD까지 다룬다."
permalink: /blog/robotics/reinforcement-learning/rl-classic-3-monte-carlo-td-learning/
media_subpath: /blog/robotics/reinforcement-learning/rl-classic-3-monte-carlo-td-learning/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 17 | Dynamic Programming |
| 18 | Policy Evaluation & Policy Improvement |
| 19 | Policy Iteration & Value Iteration |
| **20** | **Monte Carlo Method** |
| **21** | **Temporal Difference Learning** |
| 22 | Bootstrapping, n-step Return, TD($\lambda$) |
| 23 | SARSA |
| 24 | Q-Learning |
| 25 | On-policy vs. Off-policy |

## Chapter 20. Monte Carlo Method (몬테카를로 방법)

이번 Chapter는 지금까지 배운 `Dynamic Programming`과 중요한 차이가 생기는 지점이다.

> DP, Policy Iteration, Value Iteration에서는 환경의 Transition Probability와 Reward Function을 이미 알고 있다고 가정했다.
{: .callout .callout-green data-icon="💡" }

![](images/img-001.png){: w="720" }

_앞장에서 사용한 알려진 환경 모델의 예시이다. 각 화살표는 선택한 행동의 전이와 보상을 나타내며, 이 예시의 전이는 모두 결정론적이다._

<div class="notion-gap" style="--gap: 1"></div>

하지만 실제 로봇에서는 환경의 정확한 확률분포를 모르는 경우가 많다.

> **환경의 확률분포를 전혀 모르더라도, `실제로 경험한 데이터`만 가지고 Value Function을 학습할 수 있을까?**
{: .callout .callout-green data-icon="💡" }

이 질문에 대한 첫 번째 해결 방법이 `Monte Carlo Method`이다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. Monte Carlo의 직관적인 이해

---

로봇이 사과를 집어서 바구니에 넣는 작업을 수행한다고 가정한다.

현재 State에서 같은 VLA Policy를 작동시켰을 때 성공할 확률도 모르고, 실패할 확률도 모른다. 환경의 Transition Probability를 모르는 상황이다.

그렇다면 가장 직관적인 해결 방법은 무엇일까? 그냥 단순하게, 같은 조건에서 로봇을 여러 번 작동시켜 보는 것이다.

![](images/img-002.png){: w="565" }

![](images/img-003.png){: w="567" }
_위 예시는 $\gamma=1$에서 얻은 다섯 Return의 표본평균이 6인 경우이다. 뒤에서 $\gamma=0.9$를 사용하는 예시와는 별도로 구분한다._

> 환경에서 어떤 일이 발생할 확률인지 전혀 모르더라도, 실제로 경험한 `Return`을 `평균` 내면 현재 State의 가치를 추정할 수 있다.
{: .callout .callout-green data-icon="💡" }

이것이 Monte Carlo의 핵심이다. 여기서는 Policy를 고정하고, 해당 Policy를 따른 완결된 Episode의 보상 표본으로 Return을 계산한다고 가정한다. 경험은 실제 로봇뿐 아니라 시뮬레이터나 조건이 맞는 기존 기록에서도 얻을 수 있으며, 환경 모델을 몰라도 Reward 표본은 필요하다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Dynamic Programming과 Monte Carlo의 근본적인 차이

---

동일한 State에서 세 가지 결과가 발생할 수 있다고 가정한다. 지금까지 다루었던 예시에서는 그림의 왼쪽처럼 확률을 알고 있었다.

![](images/img-004.png){: w="668" }

그림의 7은 주어진 확률분포로 계산한 기댓값이고, 6은 다섯 경험으로 계산한 표본평균이다. 유한한 표본의 평균은 참 기댓값과 다를 수 있다.

| 구분 | Dynamic Programming | Monte Carlo |
|---|---|---|
| 환경의 확률분포 | 알고 있어야 함 | 몰라도 됨 |
| 환경 모델 | 필요 | 불필요 |
| 실제 경험 | 필수 아님 | 필요 |
| 계산 방식 | 확률 가중평균 | 경험의 표본평균 |
| 가치 계산 | Bellman Backup | 실제 Return 활용 |
| 분류 | Model-based Planning | Model-free RL |

> **여기서 결국 환경의 확률분포 자체를 추정하지 않고도, 그 분포에 따른 Return의 기댓값을 추정할 수 있다는 것**이 핵심이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Monte Carlo의 수학적 원리

---

사실 수학적 원리는 Chapter 8에서 다루었다.

#### 3.1 State Value의 정의

$$
V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
$$

#### 3.2 실제 경험 수집

동일한 State에서 동일한 Policy를 이용하여 여러 미래를 경험한다.

$$
G^{(1)},G^{(2)},G^{(3)},\ldots,G^{(N)}
$$

#### 3.3 표본평균 계산

$$
\boxed{\hat V^\pi(s)=\frac{1}{N}\sum_{i=1}^{N}G^{(i)}}
$$

여기서 $N$은 해당 State에서 채택한 Return 표본의 수 $N(s)$이다. 동일한 조건에서 독립적인 Episode를 반복 수집하고 Return의 기댓값이 유한하다면, 대수의 법칙에 의해 다음 관계가 성립한다.

$$
\boxed{\hat V^\pi(s)\xrightarrow{N\to\infty}V^\pi(s)}
$$

우리가 현재 알고 있는 Value는 실제 Value의 추정치이다.

충분한 경험을 수집할수록 실제 Value에 가까워질 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 4. 하나의 Episode에서 여러 State의 Value를 학습한다

---

여기서 중요한 부분이 하나 있다.

**지금까지는 Episode의 최초 State에 대한 Value만 계산했다. 하지만 하나의 Episode에는 여러 State가 존재한다.**

따라서 하나의 Episode를 수집하더라도 그 안에 있는 여러 State의 Value를 동시에 추정할 수 있다.

할인율이 0.9이고 다음과 같은 경험을 수집했다고 가정한다.

![](images/img-005.png){: w="734" }

| State | Return 계산 | Return |
|---|---|---|
| $s\_0$ | $0-2\gamma+10\gamma^3$ | 5.49 |
| $s\_1$ | $-2+10\gamma^2$ | 6.1 |
| $s\_2$ | $0+10\gamma$ | 9 |
| $s\_3$ | $10$ | 10 |
| Terminal | 미래 보상 없음 | 0 |

> 예를 들어 $s\_1$이라는 State에 서로 다른 Episode에서 다섯 번 도달했다면, 해당 State부터 계산한 다섯 개의 Return을 평균 내는 것이다.
{: .callout .callout-yellow data-icon="💡" }

$$
\hat V^\pi(s_1)=
\frac{G^{(1)}(s_1)+\cdots+G^{(5)}(s_1)}{5}
$$

따라서 반드시 모든 Episode가 동일한 State에서 시작해야 하는 것은 아니다. 중간에 해당 State를 방문한 경험도 활용할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. First-Visit MC vs. Every-Visit MC

---

그런데 하나의 `Episode`에서 동일한 `State`를 여러 번 방문한다면 어떻게 해야 할까?

예를 들어 로봇이 사과를 잡으려다가 헛손질해서 이전 State로 돌아왔다고 가정한다.

![](images/img-006.png){: w="732" }

<div class="notion-gap" style="--gap: 1"></div>

그림의 한 Episode에서 첫 A의 Return은 6.3, B는 7, 두 번째 A는 10이다. 같은 State를 방문했어도 방문한 시점부터 남은 보상이 다르므로 Return은 달라질 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

따라서 A에 대해 First-Visit은 6.3을 사용하고, Every-Visit은 두 표본의 평균 $(6.3+10)/2=8.15$를 얻는다. 이 값들은 한 Episode에서 얻은 추정 자료이며, 8.15가 참 Value이거나 Every-Visit이 항상 더 정확하다는 뜻은 아니다.

| 구분 | First-Visit MC | Every-Visit MC |
|---|---|---|
| 동일 Episode 내 최초 방문 | 사용 | 사용 |
| 동일 Episode 내 반복 방문 | 제외 | 사용 |
| 활용하는 표본 수 | 상대적으로 적음 | 상대적으로 많음 |

두 방법 모두 Policy를 고정한 표준 Episodic MDP에서 에피소드의 유한한 기대 길이, 유한한 기대 Return과 충분한 방문 등의 조건이 만족되면 실제 Value로 수렴할 수 있다. Every-Visit MC에서는 같은 Episode 내부의 표본들이 서로 독립적이지 않을 수 있다는 차이가 있다.

### 6. 데이터를 매번 전부 저장해야 할까?

---

Monte Carlo는 Return의 평균을 계산하는 방식이다. 이 절의 $N$은 특정 State에 대해 수집한 표본 수 $N(s)$를 뜻한다.

$$
V_N(s)=\frac{G_1+G_2+\cdots+G_N}{N}
$$

그런데 경험이 100만 개라면 모든 Return을 저장하고 새로운 경험이 들어올 때마다 다시 평균을 계산해야 할까?

그럴 필요는 없다.

기존 평균에 새로운 경험을 반영하는 방식으로 계산할 수 있다.

#### 6.1 수학적 유도

$$
V_N=\frac{1}{N}\sum_{i=1}^{N}G_i
$$

마지막 경험을 분리하면,

$$
V_N=\frac{(N-1)V_{N-1}+G_N}{N}
$$

정리하면,

$$
\boxed{
V_N=V_{N-1}+\frac1N(G_N-V_{N-1})
}
$$

이것을 **Incremental Mean(점진적 평균)**이라고 한다.

<div class="notion-gap" style="--gap: 1"></div>

#### 6.2 Learning Rate의 등장 (굉장히 중요)

---

여기서 $1/N$을 일반적인 학습률 $\alpha$로 표현할 수 있다.

$$
\boxed{
V(s)\leftarrow V(s)+\alpha[G_t-V(s)]
}
$$

$$
\underbrace{V(s)}_{\text{기존 추정값}}+\underbrace{\alpha}_{\text{학습률}}\underbrace{[G_t-V(s)]}_{\text{예측 오차}}
$$

| 항목 | 값 |
|---|---|
| 기존 Value | 5 |
| 새로 경험한 Return | 10 |
| Learning Rate $\alpha$ | 0.20 |
| 갱신한 Value | 6.000 |

$$
V_{\mathrm{new}}=5+0.20(10-5)=6
$$

<div class="notion-gap" style="--gap: 1"></div>

학습률이 크면 새로운 경험을 많이 반영하고, 작으면 기존 추정값을 많이 유지한다.

$\alpha=1/N$이면 정확한 표본평균을 계산하게 되고, 일정한 $0<\alpha\le1$을 사용하면 최근 경험에 상대적으로 더 큰 비중을 두게 된다. 일정한 학습률의 갱신이 정확한 Value로 수렴한다고 보장되는 것은 아니며, 최근 변화에 적응하는 가중 평균으로 볼 수 있다.

> 이 업데이트 구조가 중요하다. 이후 TD Learning과 Q-Learning에서도 거의 동일한 구조가 등장한다.
{: .callout .callout-yellow data-icon="💡" }

### 7. Monte Carlo Prediction vs. Monte Carlo Control

---

지금까지 우리는 `고정된 Policy의 Value`를 계산했다.

이것은 지난 Chapter에서 배웠던 **`Policy Evaluation`**, 즉 `Prediction`에 해당한다.

<div class="notion-gap" style="--gap: 1"></div>

그런데 항상 잊지 말아야 할 것은 최종 목적이 Policy를 개선하는 것이라는 점이다.

여기서 행동을 비교하기 위해 Q라는 Action Value를 도입했다. 현재 Policy를 기준으로 평가한 Q가 높은 행동을 선택하도록 Policy를 개선하는 것이었다.

하지만, 우리가 환경의 `Transition Probability`를 모르기 때문에 State Value만으로는 각 Action의 Q를 직접 계산하기 어렵다. 따라서 Q 자체를 경험으로부터 추정할 수 있다.

$$
\boxed{
\hat Q^\pi(s,a)=
\frac{1}{N(s,a)}
\sum_{i=1}^{N(s,a)}G^{(i)}
}
$$

State뿐만 아니라 첫 번째 Action까지 같은 경험을 모아서 평균 내는 것이다. 해당 $Q^\pi$를 추정하는 동안에는 첫 행동 이후 동일한 Policy $\pi$를 따른 경험을 사용한다.

| Action | 수집한 Return | 추정 Q |
|---|---|---|
| 수직 Grasp | 10, -5, 10 | 5 |
| 측면 Grasp | 10, 8, 6 | 8 |

> 이 추정값을 기준으로 측면 Grasp를 더 자주 선택하도록 Policy를 개선할 수 있다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

다만 처음 추정한 Q만 보고 행동을 완전히 고정하면 다른 행동을 경험하지 못할 수 있다. 따라서 기본적인 MC Control에서는 $\epsilon$-Greedy처럼 탐험을 유지하는 방식이 필요하며, 최적 정책으로의 수렴에는 충분한 방문과 탐험률·학습률 등의 추가 조건이 필요하다.

#### 7.1 ε-Greedy와 학습률의 차이

---

현재 추정한 Q를 기준으로 다음처럼 행동을 선택한다.

- $1-\epsilon$의 확률: **Q가 가장 높은 행동**을 선택한다.
- $\epsilon$의 확률: **가능한 행동 중 무작위로** 선택한다.

예를 들어 $\epsilon=0.1$이면 90%의 확률로 최고 Q의 행동을 고르고, 10%의 확률로 가능한 행동 중 무작위로 고른다. 무작위 선택에도 최고 Q의 행동이 포함될 수 있으므로, 최고 Q 행동의 실제 선택 확률은 90%보다 클 수 있다.

그러니까 **Q를 갱신하고 → 그 Q에 따라 행동 선택 확률을 정하는 것**이다. 새로운 Return을 Q에 얼마나 반영할지는 학습률 $\alpha$가, 무작위 행동을 선택하는 비율은 $\epsilon$이 담당한다. 그러니까 $\alpha$는 Q의 갱신량을 조절하고, $\epsilon$은 행동 선택 방식의 탐험 비중을 조절하는 것이다.

---

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-007.png){: w="560" }

<div class="notion-gap" style="--gap: 1"></div>

### 8. Monte Carlo의 가장 큰 한계

---

여기서 다음 알고리즘이 등장하는 이유가 생긴다.

로봇이 1,000 Timestep짜리 작업을 수행한다고 가정한다. 이 경우 Monte Carlo는 해당 시점 이후의 Return을 알기 위해 Episode 끝까지 경험해야 한다는 단점이 있다.

![](images/img-008.png){: w="724" }

**<u>또한 미래에 발생한 수많은 사건들이 Return에 영향을 주기 때문에 동일한 State와 Action이라도 </u><u>`Return`</u><u>이 크게 달라질 수 있다.</u>**

예를 들어 같은 로봇이 동일한 완전한 State에서 같은 첫 Action으로 커피 서빙을 두 번 시작하고, 이후에도 동일한 Policy를 따른다고 가정한다. 환경의 전이가 확률적이라면 한 실행에서는 무사히 서빙하고, 다른 실행에서는 중간에 장애물에 걸려 넘어질 수 있다. 그러니까 출발 조건과 첫 행동이 같아도 이후 경험 경로가 달라져, 그 시점부터의 Return이 크게 달라질 수 있는 것이다.

| Monte Carlo의 장점 | Monte Carlo의 단점 |
|---|---|
| 환경 모델이 필요 없음 | Episode 종료까지 기다려야 함 |
| 실제 Return을 이용 | 긴 Episode에서 불리할 수 있음 |
| 다음 State의 잘못된 Value 추정에 의존하지 않음 | Return 추정의 분산이 클 수 있음 |
| 구현이 직관적 | 종료되지 않는 문제에 그대로 적용하기 어려움 |

특히 중요한 것은 MC에서는 **`Bootstrapping`을 사용하지 않는다**는 것이다. 여기서 **Bootstrapping은 현재의 가치 추정값을 학습 목표(Target)의 일부로 사용하여 가치를 갱신하는 것**이다.

> MC의 Target은 끝까지 관측한 보상들을 합친 $G\_t$이고, 한 단계 TD의 Target은 비종료 전이에서 $r\_{t+1}+\gamma\hat V(s\_{t+1})$이다. TD는 다음 State의 추정 Value를 Target 안에 넣으므로 Bootstrapping을 사용한다. MC 업데이트 식에도 현재 $V(s\_t)$가 들어 있지만, 그것은 Target인 $G\_t$와 비교할 현재 예측값이다. Target 자체를 추정 Value로 만들지는 않으므로 MC는 Bootstrapping을 사용하지 않는 것이다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 9. DP, Monte Carlo, TD Learning의 관계

---

아래 표는 반복적인 `Bellman` 갱신을 사용하는 고전적 `DP`, 종료까지의 Return을 쓰는 `MC`, 한 단계 모델프리 `TD`를 비교한다.

| 구분 | DP | Monte Carlo | TD Learning |
|---|---|---|---|
| 환경 모델 필요 | O | X | X |
| 경험 데이터 필요 | X | O | O |
| Bootstrapping | O | X | O |
| Episode 종료 필요 | X | O | X |
| 학습 목표 | 모든 결과의 기댓값 | 실제 Return | Reward + 추정 Value |

![](images/img-009.png){: w="720" }

![](images/img-010.png){: w="709" }

놀랍게도 학습 수식의 구조는 거의 동일하다.

**무엇을 학습 목표(Target)로 사용하는가가 다른 것이다.**

<div class="notion-gap" style="--gap: 1"></div>

### 10. 오늘의 핵심 정리

---

| 개념 | 의미 |
|---|---|
| Monte Carlo Method | 실제 경험의 Return을 평균 내어 가치 추정 |
| First-Visit MC | Episode 내 특정 State의 첫 방문만 사용 |
| Every-Visit MC | 특정 State의 모든 방문을 사용 |
| Incremental Mean | 기존 평균과 새로운 경험으로 평균 갱신 |
| Learning Rate | 새로운 경험의 반영 정도 |
| MC Prediction | 현재 Policy의 가치 추정 |
| MC Control | 경험으로 Q를 추정하고 Policy 개선 |
| No Bootstrapping | 학습 Target을 실제 보상들로 계산함 |

이번 Chapter에서 딱 하나의 수식만 기억한다면 다음 식이다.

$$
\boxed{
V(s_t)\leftarrow V(s_t)+\alpha[G_t-V(s_t)]
}
$$

이제 우리는 환경의 정확한 확률분포를 모르더라도 경험의 Return을 이용해 가치 함수를 추정할 수 있다.

참고: [Sutton & Barto, Chapter 5 — Monte Carlo Methods](https://web.stanford.edu/class/psych209/Readings/SuttonBartoIPRLBook2ndEd.pdf)

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 21. Temporal Difference Learning (TD Learning)

---

이번 Chapter는 앞으로 PPO를 이해하기 위해서도 굉장히 중요하다.

지금까지 두 가지 가치 계산 방법을 배웠다.

> - **Dynamic Programming:** 환경의 확률분포와 다음 State의 Value를 이용해 현재 Value를 계산한다.
> - **Monte Carlo:** Episode가 종료될 때까지 기다린 후 실제 Return을 이용해 Value를 계산한다.
{: .callout .callout-yellow data-icon="💡" }

TD Learning은 이 `두 가지 방법의 장점을 결합`한 방식이다. 여기서는 Policy를 고정하고 가치를 추정하는 한 단계 TD(0) Prediction을 다룬다.

> **핵심은 환경의 확률분포를 몰라도 Episode 종료를 기다리지 않고 학습할 수 있다는 점이다.**
{: .callout .callout-green data-icon="💡" }

어떻게 이것이 가능한지 살펴본다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. TD Learning의 직관적인 이해

---

로봇이 사과를 집어서 바구니에 넣는 작업을 수행한다고 가정한다.

현재 로봇은 사과를 잡기 직전이고, Value Network에서는 현재 Policy를 따를 때 앞으로 얻을 할인 누적 보상의 기댓값을 5로 예측하고 있다. 여기서 Value Network는 한 가지 구현 예시이며, 표로 가치를 저장해도 된다.

이후 로봇이 행동하여 사과를 안정적으로 잡았다.

- 실제로 받은 Reward: +1
- 다음 State의 예측 Value: 8
- Discount Factor: 0.9

![](images/img-011.png){: w="728" }

처음의 가치 추정값은 5였지만, 실제 보상 1과 다음 State의 가치 추정값 8을 이용하면 다음과 같은 학습 목표(TD Target)를 만들 수 있다.

$$
1+0.9(8)=8.2
$$

여기서 8.2는 실제로 받은 Return이 아니라, 관측한 보상과 다음 Value의 추정값으로 만든 학습 목표이다. 이 Target과 기존 추정값의 차이인 TD Error는 3.2이다.

$$
8.2-5=3.2
$$

그러니까 3.2는 실제로 추가로 받은 Reward가 아니라 예측 오차이다. 이 오차를 이용해 기존 State의 Value 추정값을 학습률에 따라 조금 높이는 것이다.

이것이 TD Learning의 기본적인 발상이다.

아직 사과를 바구니에 넣지도 않았고, Episode도 종료되지 않았지만 관측한 보상과 다음 가치 추정값으로 학습할 수 있다.

### 2. 왜 Temporal Difference라는 이름인가?

---

Temporal은 시간적인, Difference는 차이라는 의미이다.

현재 시점에서 예측한 가치와 한 Timestep 뒤에 새롭게 구성한 가치 예측 사이의 차이를 이용하기 때문이다.

$$
\underbrace{r_{t+1}+\gamma\hat V(s_{t+1})}_{\text{새로운 평가}}
-
\underbrace{\hat V(s_t)}_{\text{기존 평가}}
$$

단순히 다음 State의 Value에서 현재 State의 Value를 빼는 것은 아니다.

두 시점의 가치를 동일한 기준으로 비교하기 위해 **실제로 받은 Reward와 Discount Factor까지 반영**해야 한다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. TD Learning의 수학적 유도

---

우리가 이전에 배운 세 가지 개념을 연결하면 TD Learning의 수식이 만들어진다.

#### 3.1 State Value의 정의

Chapter 13에서 다음과 같이 정의했다.

$$
V^\pi(s)=\mathbb E_\pi[G_t\mid S_t=s]
$$

현재 State에서 정책 $\pi$를 따르며 앞으로 얻게 될 Return의 기댓값이다.

#### 3.2 Monte Carlo의 업데이트

지난 Chapter에서는 실제로 경험한 Return을 사용했다. 여기서 $\hat V$는 현재 가치 추정값이다.

$$
\hat V(s_t)\leftarrow\hat V(s_t)+\alpha[G_t-\hat V(s_t)]
$$

그런데 $G\_t$를 알기 위해서는 Episode가 끝날 때까지 기다려야 한다.

#### 3.3 Bellman Equation 활용

Chapter 15에서 배운 Bellman Equation을 다시 살펴본다.

$$
V^\pi(s)=\mathbb E_\pi[R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s]
$$

즉, 다음 State의 실제 Value를 알고 있다면 다음 값을 현재 State의 가치를 학습하기 위한 표본으로 사용할 수 있다.

$$
r_{t+1}+\gamma V^\pi(s_{t+1})
$$

하지만 실제로는 다음 State의 정확한 Value를 모르므로 현재 추정값을 사용한다. 전체 Return을 기다리는 대신 한 단계 보상과 다음 가치 추정값으로 Target을 만드는 것이다.

$$
G_t\quad\longrightarrow\quad r_{t+1}+\gamma\hat V(s_{t+1})
$$

#### 3.4 업데이트 식에 대입

$$
\boxed{\hat V(s_t)\leftarrow\hat V(s_t)+\alpha\left[r_{t+1}+\gamma\hat V(s_{t+1})-\hat V(s_t)\right]}
$$

이것이 **TD(0) Learning의 업데이트 수식**이다. TD(0)는 한 번의 실제 Transition과 다음 State의 추정 Value를 사용하는 가장 기본적인 TD Learning이다. 여기서 $\hat V$는 실제 가치 함수가 아니라 현재 학습 중인 추정 가치 함수를 의미한다.

<div class="notion-gap" style="--gap: 1"></div>

![](images/img-012.png){: w="721" }

그림의 $5+0.1(3.2)=5.32$는 표 형식 Value를 직접 갱신한 예시이다. Neural Network를 한 번 학습했을 때 출력도 반드시 5.32가 된다는 뜻은 아니다.

| Hyperparameter | 역할 |
|---|---|
| $\gamma$ | 미래의 가치가 현재에 얼마나 중요한가? |
| $\alpha$ | 새로운 학습 정보로 기존 예측값을 얼마나 변경할 것인가? |

### 4. TD Learning의 장단점 — Bias와 Variance

---

> 이 부분은 나중에 PPO의 GAE를 이해하는 데 매우 중요하다.
{: .callout .callout-green data-icon="💡" }

Monte Carlo와 TD Learning은 서로 다른 종류의 학습 목표를 사용한다.

$$
\text{MC Target}=G_t
$$

$$
\text{TD Target}=r_{t+1}+\gamma\hat V(s_{t+1})
$$

#### 4.1 Monte Carlo — 실제 미래를 경험한다

---

로봇이 동일한 State에서 동일한 Policy를 사용하더라도, 미래에는 다양한 상황이 발생할 수 있다.

실제 Return이 10점, -5점, 8점, -10점처럼 크게 달라질 수도 있다.

MC는 이러한 실제 Return을 그대로 학습 목표로 사용한다.

고정된 Policy에서 해당 State의 완결된 Return을 올바르게 수집하고 그 기댓값이 유한하다면 Return의 기댓값은 실제 Value와 일치한다. 하지만 각각의 표본은 크게 흔들릴 수 있다.

#### 4.2 TD Learning — 미래를 예측값으로 대체한다

---

TD에서는 미래의 수많은 Reward를 다음 State의 추정 Value 하나로 대체한다.

이렇게 하면 미래의 불확실성으로 인한 학습 목표의 변동을 줄일 수 있다. 다만 MC보다 TD의 분산이 항상 작다는 보장은 없으며, 환경과 보상 간 상관관계, 정책, 가치 추정값에 따라 달라진다.

하지만 Value Function 자체가 잘못 학습되어 있다면 학습 목표에도 체계적인 오차가 발생할 수 있다.

![](images/img-013.png){: w="718" }

| 구분 | Monte Carlo | TD(0) |
|---|---|---|
| Target | 실제 전체 Return | Reward + 추정 Value |
| Bias | 올바른 표본에서 없음 | 가치 추정 오차에 의해 발생 가능 |
| Variance | 상대적으로 클 수 있음 | 상대적으로 작을 수 있음 |
| 미래 정보 | 실제 경험 | 추정값 활용 |
| Episode 종료 필요 | O | X |
| Bootstrapping | X | O |

여기서 자연스럽게 하나의 아이디어가 등장한다.

> 미래 전체를 실제로 경험하는 MC와 한 번의 Transition만 경험하는 TD 사이의 중간 방법도 가능하지 않을까?
{: .callout .callout-green data-icon="💡" }

예를 들어 5번의 Transition을 실제로 경험하고, 그 이후의 미래는 Value Network로 예측하는 방식이다.

이것이 다음 Chapter에서 배울 n-step Return과 TD($\lambda$)의 출발점이다.

### 5. TD Error와 Advantage의 관계

---

앞에서 배웠던 Advantage를 다시 살펴본다.

$$
A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)
$$

Bellman Equation을 이용하면,

$$
Q^\pi(s,a)=
\mathbb E[R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s,A_t=a]
$$

따라서,

$$
\begin{aligned}
A^\pi(s,a)=\mathbb E[
&R_{t+1}+\gamma V^\pi(S_{t+1})\\
&-V^\pi(s)\mid S_t=s,A_t=a]
\end{aligned}
$$

여기서 TD Error와 같은 구조가 등장한다.

실제 가치 함수 $V^\pi$를 사용하고 이후 동일한 정책 $\pi$를 따른다고 가정한다. 이때 $\delta\_t^\pi=r\_{t+1}+\gamma V^\pi(s\_{t+1})-V^\pi(s\_t)$로 정의하면 다음이 성립한다.

$$
\boxed{
\mathbb E[\delta_t^\pi\mid S_t=s,A_t=a]=A^\pi(s,a)
}
$$

즉, **정확한 Value를 이용해 계산한 TD Error는 Advantage의 표본 추정값으로 사용할 수 있다.** 실제로는 추정 Critic을 사용하므로 이 관계는 일반적으로 근사적이며, 한 번의 TD Error가 참 Advantage와 같다는 뜻은 아니다.

### 6. Neural Network를 사용한다면?

---

지금까지는 각 State의 Value를 표나 Dictionary에 저장하는 방식을 다루었다.

하지만 로봇의 상태 공간이 크거나 카메라 이미지 같은 고차원 관측을 입력으로 사용한다면 모든 State의 Value를 개별적으로 저장하기 어렵다.

그럴 때는 Neural Network로 Value를 예측할 수 있다. 다만 카메라 이미지는 보통 Observation이며, 한 장의 이미지가 환경의 완전한 Markov State를 보장하는 것은 아니다.

![](images/img-014.png){: w="571" }

그림의 연결선은 순전파의 계산 흐름이다. 학습할 때는 다음 State에서 만든 Target을 분리하여 고정하고, 현재 State의 Value 예측 가지로만 역전파한다. 실제 종료 전이라면 다음 Value를 반영하고, 실제 종료 전이에서는 Bootstrap 항을 0으로 처리한다.

Neural Network의 Loss Function을 다음과 같이 구성할 수 있다.

$$
y_t=r_{t+1}+\gamma(1-d_t)V_\theta(s_{t+1})
$$

$$
\boxed{L(\theta)=\frac12\left[\operatorname{sg}(y_t)-V_\theta(s_t)\right]^2}
$$

**여기서 $d\_t$는 실제 종료 여부(Terminated)**를 뜻하고, **$\operatorname{sg}$는 Stop Gradient**이다. 다음 State에서 계산한 TD Target은 고정된 학습 목표로 취급하고, 현재 State의 예측값 $V\_\theta(s\_t)$에만 Gradient를 흘린다. 이것이 Semi-gradient TD이다.

<div class="notion-gap" style="--gap: 2"></div>

아래 PyTorch 예시는 배치의 각 입력에 대해 스칼라 Value 하나를 출력하는 신경망을 가정한다.

```py
import torch

value = value_network(state).reshape(-1)
reward = reward.to(value).reshape(-1)
terminated = terminated.to(device=value.device).bool().reshape(-1)

with torch.no_grad():
    next_value = value_network(next_state).reshape(-1)
    bootstrap_mask = (~terminated).to(dtype=value.dtype)
    target = reward + gamma * bootstrap_mask * next_value

assert value.shape == target.shape
loss = 0.5 * (target - value).pow(2).mean()

optimizer.zero_grad()
loss.backward()
optimizer.step()
```

### 7. DP, MC, TD Learning 최종 비교

---

![](images/img-015.png){: w="860" }

_DP는 가능한 결과의 기댓값, MC는 실제 전체 Return, TD는 한 단계 보상과 다음 가치 추정값으로 갱신한다. 파란색 노드는 추정 Value를 뜻한다._

| 구분 | DP | MC | TD(0) |
|---|---|---|---|
| 환경 모델 | 필요 | 불필요 | 불필요 |
| 경험 데이터 | 필수 아님 | 필요 | 필요 |
| Sampling | X | O | O |
| Bootstrapping | O | X | O |
| Episode 종료 필요 | X | O | X |
| 가치 학습 방식 | Full Backup | 실제 Return | Sample Backup |

여기서 경험 데이터는 실제 로봇뿐 아니라 시뮬레이터나 적절한 기존 기록에서도 얻을 수 있다. 이 표는 기댓값으로 Bellman 갱신을 수행하는 고전적 DP, 완결 Episode의 MC, 한 단계 TD(0)의 기본 형태를 비교한다.

TD Learning은 **Monte Carlo의 Sampling과 Dynamic Programming의 Bootstrapping을 결합한 방식**이라고 기억하면 된다.

### 8. 오늘의 핵심 정리

| 개념 | 의미 |
|---|---|
| TD Learning | 시간적으로 인접한 가치 예측의 차이를 이용한 학습 |
| TD Target | $r\_{t+1}+\gamma(1-d\_t)\hat V(s\_{t+1})$ |
| TD Error | TD Target과 현재 Value의 차이 |
| TD(0) | 한 번의 Transition을 이용한 TD Learning |
| Bootstrapping | 기존 가치 추정값을 학습 목표의 일부로 사용하여 가치를 갱신 |
| Bias-Variance Tradeoff | 추정값의 편향과 학습 목표의 변동성 사이의 관계 |
| Semi-gradient TD | TD Target을 고정하고 현재 가치의 예측 오차를 학습 |

이번 Chapter에서 반드시 기억해야 할 수식은 세 가지이다. $d\_t=1$은 실제 종료, $d\_t=0$은 이후의 가치를 반영하는 경우이며, 아래 갱신식은 표 형식의 가치 추정에 대한 표현이다.

$$
\boxed{y_t=r_{t+1}+\gamma(1-d_t)\hat V(s_{t+1})}
$$

$$
\boxed{\delta_t=y_t-\hat V(s_t)}
$$

$$
\boxed{\hat V(s_t)\leftarrow\hat V(s_t)+\alpha\delta_t}
$$

**현재 예측값을 다음 시점에서 얻은 새로운 정보를 이용해 수정한다.** 이것이 TD Learning의 본질이다.

참고: [Sutton & Barto, Chapter 6·§9.3](https://web.stanford.edu/class/psych209/Readings/SuttonBartoRL.pdf), [Farama — Terminated와 Truncated의 구분](https://farama.org/Gymnasium-Terminated-Truncated-Step-API)
