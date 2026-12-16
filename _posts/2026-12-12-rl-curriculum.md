---
layout: post
title: "RL Curriculum - 10 Parts, 70 Chapters"
date: 2026-12-12 14:00:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, curriculum, roadmap]
description: "강화학습을 처음부터 다시 쌓기 위한 커리큘럼. 기본 개념, 수학적 기초(MDP, Bellman), 고전 RL, Deep RL, Policy Gradient, PPO/SAC, RLHF/GRPO, Offline RL과 World Model, 로봇 RL까지 10개 Part 70개 Chapter로 정리하고, 각 Chapter를 동기·직관·시각화·수학·코드·토론 6단계로 공부한다."
permalink: /blog/robotics/reinforcement-learning/rl-curriculum/
media_subpath: /blog/robotics/reinforcement-learning/rl-curriculum/
math: true
---

> 총 10개의 Part, 70개의 Chapter로 구성되어 있다. 시간은 상관없다. 개념을 완전히 이해하고 남한테 설명할 수 있을 때 다음 단계로 넘어간다.
{: .callout .callout-yellow data-icon="💡" }

1. RL 기본 개념(2026.12.13)
   - 강화학습의 본질과 구성 요소
2. 수학적 기초
   - MDP, Value Function, Bellman Equation
3. 고전 강화학습
   - DP, Monte Carlo, TD, Q-Learning
4. Deep RL
   - DQN, 신경망 기반 강화학습
5. Policy Gradient
   - REINFORCE, Actor-Critic, GAE
6. 현대 강화학습 알고리즘
   - TRPO, PPO, SAC, TD3
7. REWARD & HUMAN FEEDBACK
   - reward, RLHF, GRPO, RLVR
8. 고급 강화학습
   - OFFLINE RL, Model based RL, World Model
9. RL applications - Robotics & Physical AI
   - VLA, 로봇 강화학습, Failure recovery
10. 독립적인 연구 및 구현
    - 알고리즘 설계, 실험, 논문 분석.

<div class="notion-gap" style="--gap: 2"></div>

### Part 1. 강화학습의 기본 개념

---

> 강화학습이 도대체 무엇인가?? 왜 필요한가?? 동기부여와 기본 개념에 대해서 이해하자.

| Chapter | 학습 내용 |
|---|---|
| 1 | 강화학습이란 무엇인가? |
| 2 | 지도학습, 비지도학습, 강화학습의 차이 |
| 3 | Agent, Environment, State, Observation, Action |
| 4 | Reward와 Return의 차이 |
| 5 | Policy란 무엇인가? |
| 6 | Episode, Trajectory, Timestep |
| 7 | Exploration vs. Exploitation |

![](images/img-001.png){: w="661" }

<div class="notion-gap" style="--gap: 1"></div>

### Part 2. 강화학습의 수학적 기초

---

> 강화학습 문제를 어떻게 수학적으로 표현하는가? 수학은 결국에 장황한 말을 압축해서 표현하는 언어이다. 결국 우리가 지금부터 엄청난 설명들을 이해하려면, 기본적인 압축된 동의된 언어를 이해해야한다.

| Chapter | 학습 내용 |
|---|---|
| 8 | 확률, 조건부 확률, 기댓값 |
| 9 | Markov Property |
| 10 | Markov Chain & Markov Reward Process |
| 11 | MDP (Markov Decision Process) |
| 12 | Discount Factor $\gamma$ |
| 13 | State Value Function $V(s)$ |
| 14 | Action Value Function $Q(s,a)$ |
| 15 | Bellman Equation |
| 16 | Optimal Policy & Bellman Optimality Equation |

이 부분이 사실상 강화학습의 전체적인 뿌리이다. 가장 많이 보이는 개념이고, 솔직히 Part 1은 직관적으로 바로 이해되지만 이 부분은 손으로 직접 써봐야 이해가 가는 부분이다. 즉 시간을 들여서 꼭 제대로 이해하고 다음으로 넘어가야 한다. 그렇게 하지 않아서 내가 다시 여기로 돌아온 것이다.

![](images/img-002.png){: w="659" }

<div class="notion-gap" style="--gap: 1"></div>

### Part 3. 고전 강화학습

---

> 딥러닝이 없던 시절에는 강화학습을 순수 수학 → 코드로 했을 것이고, 그때를 분석해보자.

| Chapter | 학습 내용 |
|---|---|
| 17 | Dynamic Programming |
| 18 | Policy Evaluation & Policy Improvement |
| 19 | Policy Iteration & Value Iteration |
| 20 | Monte Carlo Method |
| 21 | Temporal Difference Learning |
| 22 | Bootstrapping, n-step Return, TD($\lambda$) |
| 23 | SARSA |
| 24 | Q-Learning |
| 25 | On-policy vs. Off-policy |

<div class="notion-gap" style="--gap: 2"></div>

### Part 4. Deep Reinforcement Learning

---

> 강화학습과 신경망은 어떻게 결합되는가?

| Chapter | 학습 내용 |
|---|---|
| 26 | Function Approximation |
| 27 | Q-Table의 한계와 신경망의 필요성 |
| 28 | DQN (Deep Q-Network) |
| 29 | Experience Replay & Target Network |
| 30 | Double DQN, Dueling DQN, Prioritized Replay |

**실습:** PyTorch를 이용하여 CartPole을 학습하는 DQN 직접 구현하기.

<div class="notion-gap" style="--gap: 1"></div>

### Part 5. Policy Gradient

---

> 신경망이 `행동하는 방식 자체`를 어떻게 학습시키는가?

| Chapter | 학습 내용 |
|---|---|
| 31 | Value-based vs. Policy-based Method |
| 32 | Deterministic vs. Stochastic Policy |
| 33 | Policy Gradient Theorem |
| 34 | REINFORCE |
| 35 | Baseline, Bias, Variance |
| 36 | Actor-Critic |
| 37 | Advantage Actor-Critic (A2C, A3C) |
| 38 | GAE (Generalized Advantage Estimation) |

![](images/img-003.png){: w="654" }

**실습:** REINFORCE와 Actor-Critic을 각각 구현하고 학습 성능 비교하기.

> Critic이라는 개념을 정확하게 이해해야 한다.
{: .callout .callout-yellow data-icon="💡" }

<div class="notion-gap" style="--gap: 2"></div>

### Part 6. 현대 강화학습 알고리즘

---

> PPO, SAC?? 무슨 문제를 풀려고 등장했을까?

| Chapter | 학습 내용 |
|---|---|
| 39 | KL Divergence & Trust Region |
| 40 | TRPO |
| 41 | PPO |
| 42 | PPO Loss Function 상세 분석 |
| 43 | DDPG |
| 44 | TD3 |
| 45 | SAC & Maximum Entropy RL |

**실습:** PPO를 처음부터 구현하고 MuJoCo 환경에서 PPO와 SAC 비교하기.

<div class="notion-gap" style="--gap: 1"></div>

### Part 7. Reward Model & Human Feedback

---

> 보상을 사람이 수식으로 직접 정의할 수 없다면 어떻게 하는가?

| Chapter | 학습 내용 |
|---|---|
| 46 | Reward Design, Sparse & Dense Reward |
| 47 | Reward Shaping & Reward Hacking |
| 48 | Inverse Reinforcement Learning |
| 49 | Preference Learning & Reward Model |
| 50 | RLHF |
| 51 | DPO와 강화학습의 관계 |
| 52 | GRPO |
| 53 | RLVR (Verifiable Rewards) |

**실습:** 두 행동 영상의 선호도 데이터로 Reward Model을 학습하고, 이를 RL의 보상으로 활용하기.

<div class="notion-gap" style="--gap: 1"></div>

### Part 8. 고급 강화학습

---

> 환경과 직접 상호작용하는 것만이 강화학습의 방법인가? (새로운 발상)

| Chapter | 학습 내용 |
|---|---|
| 54 | Online RL vs. Offline RL |
| 55 | Imitation Learning & Behavior Cloning |
| 56 | Offline RL 알고리즘 (CQL, IQL) |
| 57 | Offline-to-Online RL |
| 58 | Model-free vs. Model-based RL |
| 59 | World Model & Dreamer |
| 60 | Hierarchical Reinforcement Learning |
| 61 | POMDP, Memory & Multi-Agent RL |

**실습:** 기존 데이터셋으로 정책을 학습한 뒤 환경과 상호작용하면서 성능 개선하기

<div class="notion-gap" style="--gap: 1"></div>

### Part 9. Robotics & Physical AI

---

> 실제로 로봇을 강화학습시킨다는 것은 무엇인가?

| Chapter | 학습 내용 |
|---|---|
| 62 | 로봇의 State, Observation, Action Space |
| 63 | 로봇 시뮬레이션 기반 강화학습 |
| 64 | Sim-to-Real & Domain Randomization |
| 65 | VLA와 강화학습 Fine-tuning |
| 66 | Long-horizon Task & Credit Assignment |
| 67 | Failure Detection & Recovery Policy |
| 68 | Visual Reward Model & Progress Estimation |

> 여기서 이제 내가 진행하고 있는 비즈니스 이야기로 넘어간다. 기존에 연구하는 VLA, Reward Model, 실패 복구, 진행률 $P(t)$ 모델까지 연결해서 살펴본다.
{: .callout .callout-yellow data-icon="💡" }

**실습:** 로봇 manipulation 환경에서 Reward Model을 활용한 정책 개선.

<div class="notion-gap" style="--gap: 1"></div>

### Part 10. 독립적인 강화학습 연구

---

| Chapter | 학습 내용 |
|---|---|
| 69 | 실험 설계, Benchmark, Ablation, 학습 안정성, 재현성 |
| 70 | 새로운 강화학습 알고리즘 및 Reward 구조 설계 |

여기서 우리는 이제 정말 현재 frontier RL 논문들을 읽으면서 e.g) Skild1D Tech blog about RL recent 2026.12, 방법론을 비판적으로 분석하고, 가설을 수립하고, 직접 실험을 통해 검증하는 단계를 진행해보는 실제 연구자의 역할을 수행해보자.

<div class="notion-gap" style="--gap: 1"></div>

---

<div class="notion-gap" style="--gap: 2"></div>

### 공부 방식

---

![](images/img-004.png){: w="663" }
_동기 → 직관적 이해 → 시각적 이해 → 수학적 이해 → 코드 구현 → 토론 및 이해도 검증_

<div class="notion-gap" style="--gap: 1"></div>

### 원칙

---

- **사전 지식을 가정하지 않는다.** 이미 알고 있는 개념이라도 처음부터 설명한다.
- **수식보다 직관이 먼저다.** 이해한 현상을 수학으로 표현하는 순서로 진행한다.
- **모든 개념의 등장 배경을 설명한다.** 무엇인지만큼 왜 필요한지가 중요하다.
- **모르는 용어를 다른 모르는 용어로 설명하지 않는다.**
- **진도보다 이해도를 우선한다.** 이해되지 않으면 한 개념에 여러 날을 사용해도 된다.
- **학습 진도를 기록한다.** 완료한 Chapter와 아직 이해가 부족한 개념을 구분한다.

<div class="notion-gap" style="--gap: 2"></div>

### References

---

| 교재 | 활용 목적 |
|---|---|
| Sutton & Barto — *Reinforcement Learning: An Introduction* | 강화학습의 이론적 기초 |
| David Silver — RL Course | 수학적 원리와 고전 RL |
| OpenAI Spinning Up | Policy Gradient 및 현대 RL |
| Berkeley CS285 — Deep RL | 고급 강화학습 및 로봇 응용 |
| 주요 알고리즘 원본 논문 | 연구 수준의 심층 이해 |
