---
layout: post
title: "Deep RL (4) - Experience Replay & Target Network"
date: 2026-12-16 18:10:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, dqn, experience-replay, replay-buffer, target-network, soft-update]
description: "Part 4 Deep RL의 Chapter 29. DQN 학습이 불안정해지는 두 원인인 연속 경험의 상관관계와 움직이는 목표값을 Experience Replay와 Target Network로 완화하는 원리를 정리한다. Replay Buffer에 저장하는 전이와 주요 Hyperparameter, Off-policy 재사용과 Sample Efficiency, Hard Update와 Soft Update, PyTorch 학습 루프 구현, Physical AI의 Failure Recovery 사례까지 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-deep-4-experience-replay-target-network/
media_subpath: /blog/robotics/reinforcement-learning/rl-deep-4-experience-replay-target-network/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 26 | Function Approximation |
| 27 | Q-Table의 한계와 신경망의 필요성 |
| 28 | DQN (Deep Q-Network) |
| **29** | **Experience Replay & Target Network** |
| 30 | Double DQN, Dueling DQN, Prioritized Replay |

## Chapter 29. Experience Replay & Target Network

---

지난 챕터에서는 DQN이 한 번의 경험으로 TD Target을 만들고 **Online Network를 학습**하는 과정을 살펴봤다. 이번에는 그 학습을 반복할 때 **<u>어떤 경험을 뽑을지</u>**와 **<u>그 경험의 목표값을 얼마나 자주 바꿀지</u>**를 살펴본다.

<div class="notion-gap" style="--gap: 1"></div>

### 1. DQN의 학습은 왜 불안정해질 수 있을까?

---

Q-table에서는 전이 하나로 해당 상태·행동의 칸을 갱신한다. DQN에서는 상태와 행동 간에 파라미터를 공유하므로, 한 전이로 신경망을 학습시켜도 여러 Q-value가 함께 달라질 수 있다.

![](images/img-001.png){: w="571" }

연속 경험에 비슷한 상황이 몰리는 문제는 Experience Replay로 완화한다. 같은 신경망에 현재 예측과 미래 가치가 함께 의존해 목표값이 움직이는 문제는 Target Network로 완화한다.

### 2. Experience Replay는 왜 필요할까?

---

로봇이 컵을 집어서 바구니에 넣는 상상을 해보자. 로봇을 10 Hz로 제어하면 연속된 행동 사이의 간격은 0.1초이다. 로봇이 컵에 접근하는 동안에는 관측과 행동, 경우에 따라 보상도 연속해서 비슷할 수 있다. 이 순서대로 학습하면 접근 장면에 대한 갱신이 한동안 반복되고, 컵을 놓는 장면은 나중에야 반영된다.

![](images/img-002.png){: w="573" }

Experience Replay는 전이를 저장해 두었다가 여러 시점에서 무작위로 뽑아 하나의 Mini-batch를 만드는 방법이다. 접근, 잡기, 운반, 놓기가 같은 Batch에 섞일 수 있어 시간적 상관관계를 줄일 수 있다. 표본 간에 남는 유사성과 각 상황이 뽑히는 빈도는 버퍼에 어떤 경험이 쌓여 있는지에 달려 있다.

### 3. Replay Buffer에는 무엇을 저장할까?

---

`Replay Buffer`는 환경과 상호작용해서 얻은 전이를 저장하는 공간이다. 기본 DQN에서는 상태, 실제로 수행한 행동, 즉각 보상, 다음 상태, 실제 종료 여부를 저장한다.

> 저장할때는 Transition을 저장하는게 핵심이다 에피소드가 아니라.
{: .callout .callout-brown data-icon="💡" }

$$
e_t=(s_t,a_t,r_{t+1},s_{t+1},d_t)
$$

$d\_t=1$이면 에피소드가 실제로 종료되었음을 뜻한다. 외부 시간 제한으로 수집만 잘린 경우에는 환경을 Reset하기 전 마지막 관측을 다음 상태로 저장하고 미래 가치 항을 유지한다.

| ID | 현재 상태 | 행동 | 보상 | 다음 상태 | 실제 종료 |
|---|---|---|---|---|---|
| 1 | $s\_0$ | 접근 | 0.1 | $s\_1$ | 아니오 |
| 2 | $s\_1$ | 잡기 | 0.5 | $s\_2$ | 아니오 |
| 3 | $s\_2$ | 들어 올리기 | 0.3 | $s\_3$ | 아니오 |
| 4 | $s\_3$ | 이동 | 0.2 | $s\_4$ | 아니오 |
| 5 | $s\_4$ | 놓기 | 1.0 | $s\_5$ | 예 |
| 6 | $s'\_0$ | 접근 | 0.1 | $s'\_1$ | 아니오 |

Batch Size가 3이면 ID 1, 3, 5처럼 중복 없이 세 개를 뽑을 수 있다. 한 번 뽑힌 전이는 버퍼에 남아 있으므로 다음 Batch에서 다시 뽑힐 수 있다.

### 4. 과거 정책의 경험을 재사용할 수 있는 이유

---

버퍼에는 과거 정책이 수집한 데이터도 들어 있다. DQN은 `Off-policy 방식`이므로 그 정책이 실행한 전이 $(s\_t,a\_t,r\_{t+1},s\_{t+1},d\_t)$를 가져와 지금 학습하는 Q-Network를 갱신할 수 있다.

![](images/img-003.png){: w="561" }

> 이부분이 정말 재미있는데 (s,a) → (r, s’, Q) 이 전이 자체를 학습하고, 거기서 Q 를 평가하는 것이기 때문에 정책이 중간중간에 바뀌어도 하나의 데이터로 사용할 수 있는 것이다. 이부분이 굉장히 별거 아닌 것 같지만 off policy의 엄청난 장점이다. (데이터가 부족한 상황에서 매우 행복해지는 순간이다)
{: .callout .callout-brown data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 5. Experience Replay와 Sample Efficiency

---

30초짜리 로봇 작업을 10 Hz로 수행하면 에피소드당 전이 300개가 생긴다. 같은 길이의 에피소드를 1,000개 수집하면 총 30만 개가 된다. 이 전이를 여러 학습 업데이트에 재사용할 수 있다.

예를 들어 전이 10,000개 중 100개를 균일하게 중복 없이 뽑는다면, 특정 전이가 한 Batch에 들어갈 확률은 $100/10{,}000=1\%$이다. 버퍼가 그대로인 상태에서 1,000번의 Batch를 뽑으면 그 전이는 평균 10번 사용된다.

이처럼 로봇을 다시 움직이지 않고도 여러 번 학습할 수 있다. 다만 재사용 횟수가 늘어도 새로운 상황의 경험이 생기는 것은 아니므로, 데이터가 부족한 구간의 성능은 별도로 확인해야 한다.

### 6. Replay Buffer의 주요 Hyperparameter

---

| Hyperparameter | 예시 | 의미 |
|---|---|---|
| Buffer Size | 100,000 | 최대 저장할 전이 수 |
| Batch Size | 64 | 한 번의 학습에 사용할 전이 수 |
| Learning Starts | 1,000 | 학습 시작 전에 버퍼에 모을 전이 수 |
| Training Frequency | 4 | 몇 번의 환경 Step마다 학습할지 정하는 간격 |
| Gradient Steps | 1 | 학습 시점 한 번에 수행할 최적화 횟수 |

<div class="notion-gap" style="--gap: 1"></div>

#### 6.1 버퍼가 가득 찼을 때

정해진 용량을 초과하면 가장 오래된 전이를 지우고 새 전이를 넣는 FIFO 방식을 사용할 수 있다.

![](images/img-004.png){: w="568" }

작은 버퍼에서는 드문 경험이 빠르게 밀려날 수 있다. 큰 버퍼에는 더 다양한 경험을 담을 수 있지만 저장 공간이 늘고 오래된 정책의 데이터도 더 오래 남는다.

<div class="notion-gap" style="--gap: 1"></div>

### 7. Target Network는 왜 필요할까?

---

현재 Q-value와 다음 상태의 Q-value를 같은 신경망으로 계산한다고 가정한다. 현재 예측은 5이고, 다음 상태의 최대 Q-value는 6이다. 보상 2와 할인율 0.9를 사용하면 TD Target은 $2+0.9\times6=7.4$이다.

그런데 현재 예측을 학습하여 5에서 5.4로 바꾸는 동안, 공유된 가중치 때문에 다음 상태의 최대 Q-value도 6에서 6.5로 바뀔 수 있다. **같은 전이로 Target을 다시 계산해도** $2+0.9\times6.5=7.85$가 된다.

![](images/img-005.png){: w="566" }

그러니까 예측값을 목표 쪽으로 움직였는데, 동시에 그 목표도 움직인 것이다. Target Network를 별도로 두면 같은 전이의 목표를 일정 기간 그대로 사용하며 Online Network를 갱신할 수 있다.

### 8. Online Network와 Target Network의 역할

---

두 네트워크는 같은 구조를 사용하며, 가중치는 따로 보관한다. 처음에는 Online Network의 가중치를 Target Network에 복사한다. $Q\_\theta$는 학습되는 Online Network이고, $Q\_{\theta^-}$는 목표값을 계산하는 Target Network이다.

![](images/img-006.png){: w="566" }

Online Network로 행동을 선택하고, 실제 수행한 행동의 현재 예측값 $Q\_\theta(s\_t,a\_t)$을 얻는다. Target Network로 다음 상태의 최대 Q-value를 구한다. (실제 종료 전이에서는 $1-d\_t$가 0이 되어 보상만 Target으로 사용한다, $d\_t$ 는 종료체크를 위한 파라미터)

$$
y_t=r_{t+1}+\gamma(1-d_t)\max_{a'}Q_{\theta^-}(s_{t+1},a')
$$

$$
L(\theta)=\frac12\left[y_t-Q_\theta(s_t,a_t)\right]^2,
\qquad
\theta\leftarrow\theta-\alpha\nabla_\theta L
$$

역전파에서는 $y\_t$를 고정하고 `Online Network`의 예측값을 통해 `Gradient`를 계산한다. 이것이 앞 챕터에서 다룬 Stop Gradient이다. Target Network 가중치를 복사하거나 섞는 작업은 역전파와 별도로 진행한다. Hard Update의 복사 사이에 가중치가 같아도, 서로 다른 전이를 뽑으면 각 전이의 Target은 달라질 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 9. Target Network의 가중치는 언제 업데이트할까?

---

#### 9.1 Hard Update

Online Network는 매 학습 업데이트에서 갱신한다. Target Network는 정한 주기에 맞춰 그 시점의 Online 가중치 전체를 복사한다.

$$
\theta^-\leftarrow\theta
$$

![](images/img-007.png){: w="572" }

그림은 한 파라미터를 예로 든 것이다. 이번 코드에서는 환경에서 행동한 횟수와 Optimizer가 Online Network를 업데이트한 횟수를 따로 센다. 복사 주기를 **학습 업데이트 100번**으로 정했다면 100번째 Online 업데이트를 마친 직후 복사하고, 200번째에서 다시 복사한다. 첫 복사 전에는 초기 가중치를, 첫 복사 이후에는 100번째 가중치를 Target으로 사용한다.

#### 9.2 Soft Update

동기화할 때 기존 Target 가중치에 Online 가중치를 일부 섞는 방식이다. 여기서는 $\tau$를 새 Online 가중치의 반영 비율로 쓴다.

$$
\theta^-\leftarrow(1-\tau)\theta^-+\tau\theta
$$

예를 들어 현재 Target이 2, Online이 10이고 $\tau=0.05$라면, 한 번 반영한 값은 $0.95\times2+0.05\times10=2.4$이다. $\tau=0.10$으로 바꾸고 Online을 10에 고정하면 Target은 처음 한 번에 2.8이 되고, 20번 뒤에는 $10+(2-10)\times0.9^{20}\approx9.027$이 된다.

| 방식 | 동기화할 때 하는 일 | 주요 설정 |
|---|---|---|
| Hard Update | Online 가중치 전체를 복사한다. | 복사 간격 |
| Soft Update | Target에 Online 가중치를 정한 비율만큼 섞는다. | 반영 비율 $\tau$와 적용 빈도 |

### 10. Learning Rate와 Soft Update 비율의 차이

---

| 기호 | 바뀌는 네트워크 | 무엇을 조절하는가? |
|---|---|---|
| $\alpha$ | Online Network | Optimizer가 Gradient를 이용해 학습하는 크기 |
| $\tau$ | Target Network | 한 번의 Soft Update에서 Online 가중치를 반영하는 비율 |

예를 들어 $\tau=0.05$는 Target 가중치에서 기존 값 95%와 현재 Online 값 5%를 섞는다는 뜻이다. 여기에는 Loss의 Gradient가 들어가지 않는다.

<div class="notion-gap" style="--gap: 1"></div>

### 11. Experience Replay와 Target Network를 결합하면?

---

#### 11.1 환경에서 경험 수집하기

Online Network의 Q-value를 기준으로 $\epsilon$-greedy 행동을 선택하고, 환경에서 얻은 전이를 Replay Buffer에 저장한다.

![](images/img-008.png){: w="503" }

#### 11.2 버퍼에서 꺼낸 경험으로 학습하기

버퍼에서 전이를 뽑아 Online 예측값과 Target 목표값을 비교한다. Loss로 Online Network를 갱신하고, 정해 둔 방식으로 Target Network에 가중치를 반영한다.

![](images/img-009.png){: w="503" }

두 그림을 이어 보면 Replay Buffer는 **학습에 들어갈 전이**를 공급하고, Target Network는 **그 전이의 학습 목표값**을 만드는 데 쓰인다.

<div class="notion-gap" style="--gap: 1"></div>

### 12. Python으로 구현하기

#### 12.1 Replay Buffer

```py
import random
import numpy as np
import torch
from collections import deque


class ReplayBuffer:

    def __init__(self, capacity):
        self.buffer = deque(maxlen=capacity)

    def push(self, state, action, reward,
             next_state, terminated):

        self.buffer.append((
            np.array(state, copy=True),
            action,
            reward,
            np.array(next_state, copy=True),
            terminated
        ))

    def sample(self, batch_size):

        batch = random.sample(
            self.buffer, batch_size
        )

        states, actions, rewards, next_states, dones = zip(*batch)

        return (
            torch.tensor(
                np.stack(states), dtype=torch.float32
            ),
            torch.tensor(actions, dtype=torch.long),
            torch.tensor(rewards, dtype=torch.float32),
            torch.tensor(
                np.stack(next_states), dtype=torch.float32
            ),
            torch.tensor(dones, dtype=torch.float32)
        )

    def __len__(self):
        return len(self.buffer)
```

`deque(maxlen=capacity)`는 용량을 넘으면 가장 오래된 전이를 자동으로 제거한다. `random.sample()`은 현재 버퍼에서 중복 없이 Batch를 뽑는다. 아래처럼 Learning Starts를 Batch Size 이상으로 두면, 학습을 시작할 때 Batch 하나를 뽑을 만큼 전이가 모여 있다.

#### 12.2 Hard Update

```py
target_update_interval = 100

# gradient_step은 Online Network의 누적 학습 횟수
if gradient_step % target_update_interval == 0:
    target_net.load_state_dict(
        online_net.state_dict()
    )
```

아래 학습 루프에서는 `train_step()`으로 Online을 한 번 갱신한 뒤 `gradient_step`을 늘리고, 그 값을 기준으로 복사 시점을 확인한다.

#### 12.3 Soft Update

```py
tau = 0.005

with torch.no_grad():

    for target_param, online_param in zip(
        target_net.parameters(),
        online_net.parameters()
    ):

        target_param.mul_(1.0 - tau)

        target_param.add_(
            online_param,
            alpha=tau
        )
```

Target의 기존 값에 $1-\tau$를 곱한 뒤 Online의 값에 $\tau$를 곱해 더한다. 전체 학습 루프 예시에서는 Hard Update를 사용한다.

#### 12.4 전체 학습 루프

Chapter 28에서 만든 `online_net`, Online 가중치로 초기화한 `target_net`, `train_step()`과 고정 길이의 1차원 수치 관측과 이산 행동을 사용하는 단일 환경 `env`가 준비되어 있다고 가정한다. 환경이 실제 종료되거나 시간 제한으로 잘리면 Reset하고, 버퍼에는 TD Target을 계산할 때 사용할 실제 종료 여부를 저장한다.

```py
buffer = ReplayBuffer(capacity=100000)

batch_size = 64
learning_starts = 1000
target_update_interval = 100

gradient_step = 0
env_step = 0
epsilon = 0.1

state, _ = env.reset()

for _ in range(100000):

    # 1. Epsilon-greedy 행동 선택
    if random.random() < epsilon:
        action = env.action_space.sample()
    else:
        with torch.no_grad():
            state_tensor = torch.tensor(
                state, dtype=torch.float32
            ).unsqueeze(0)

            action = online_net(
                state_tensor
            ).argmax(dim=1).item()

    # 2. 환경과 상호작용
    next_state, reward, terminated, truncated, _ = (
        env.step(action)
    )

    # 3. Replay Buffer 저장
    buffer.push(
        state, action, reward,
        next_state, terminated
    )

    env_step += 1

    # 4. 데이터 샘플링 및 Online Network 학습
    if (
        len(buffer) >= learning_starts
        and env_step % 4 == 0
    ):
        batch = buffer.sample(batch_size)

        loss = train_step(*batch)

        gradient_step += 1

        # 5. Target Network 업데이트
        if gradient_step % target_update_interval == 0:
            target_net.load_state_dict(
                online_net.state_dict()
            )

    # 6. 환경 상태 업데이트
    if terminated or truncated:
        state, _ = env.reset()
    else:
        state = next_state
```

<div class="notion-gap" style="--gap: 1"></div>

### 13. Physical AI에서의 적용

---

로봇 Failure Recovery에서는 정상 수행, 실패, 복구 경험을 함께 모아 고수준 Recovery Skill을 학습하는 구조를 생각해 볼 수 있다.

![](images/img-010.png){: w="567" }

실패 관련 전이가 전체의 1%라면 균일 샘플링으로 뽑은 100개짜리 Batch에 해당 전이는 평균 한 개 들어간다. 희귀한 실패나 복구 경험은 버퍼에 있어도 학습에서 드물게 사용될 수 있다. 이 사례는 전이마다 다른 확률로 샘플링하는 Prioritized Experience Replay로 연결된다. 대표적인 우선순위 기준은 TD Error의 크기이며, 실패 여부 자체와는 별개의 신호이다.

### 14. 이번 챕터 핵심 요약

---

![](images/img-011.png){: w="566" }

**Experience Replay는 경험을 섞어 재사용한다. Target Network는 학습 목표에 쓰는 가중치를 천천히 바꾼다.** Hard Update를 쓸 때는 설정한 주기에 Online 가중치 전체를 복사한다.

---

<div class="notion-gap" style="--gap: 1"></div>

**다음 Chapter 30. Double DQN, Dueling DQN & Prioritized Experience Replay**

Double DQN은 Q-value 과대평가를 완화하고, Dueling DQN은 상태 가치와 행동 Advantage를 구분하여 추정한다. Prioritized Experience Replay는 학습에 활용할 전이의 샘플링 확률을 조정한다.
