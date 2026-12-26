---
layout: post
title: "Deep RL (2) - Q-Table의 한계와 신경망의 필요성"
date: 2026-12-16 17:30:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, deep-rl, q-network, function-approximation, curse-of-dimensionality, deadly-triad]
description: "Part 4의 두 번째 Chapter. 7-DOF 로봇팔 예제로 Dense Q-table이 4 PB까지 커지는 차원의 저주, 연속 State·Action Space, Generalization 문제를 계산해 보고, 신경망 Q-Network가 Q-table을 어떻게 대체하는지, 두 가지 입출력 구조와 TD Target 기반 Loss, 그리고 Deadly Triad까지 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-deep-2-q-table-limits-neural-networks/
media_subpath: /blog/robotics/reinforcement-learning/rl-deep-2-q-table-limits-neural-networks/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| 26 | Function Approximation |
| **27** | **Q-Table의 한계와 신경망의 필요성** |
| 28 | DQN |
| 29 | Experience Replay & Target Network |
| 30 | Double DQN, Dueling DQN, Prioritized Replay |

## Chapter 27. Q-Table의 한계와 신경망의 필요성

---

지난 챕터에서는 Function Approximation을 통해 Value Function을 학습하는 방법을 배웠다.

이번에는 실제 로봇의 강화학습에서 Q-table이 왜 현실적으로 사용하기 어려운지, 그리고 신경망이 정확하게 어떤 문제를 해결해 주는지 살펴본다.

이번 Chapter의 핵심 목표는 다음과 같다.

> - Curse of Dimensionality(차원의 저주) 이해
> - 연속적인 State Space와 Action Space의 문제
> - 신경망이 Q-table을 대체하는 구조
> - Deep RL에서도 여전히 해결되지 않는 문제
{: .callout .callout-orange data-icon="💡" }

<div class="notion-gap" style="--gap: 1"></div>

### 1. 지금까지 배운 Q-Learning의 구조

---

Chapter 24에서 Q-Learning의 업데이트 식을 배웠다.

$$
Q(s_t,a_t)\leftarrow Q(s_t,a_t)
+\alpha\delta_t
$$

여기서 TD Error는 다음과 같다.

$$
\delta_t=
r_{t+1}+\gamma\max_{a'}Q(s_{t+1},a')
-Q(s_t,a_t)
$$

이때 우리는 각 State-Action 조합에 대한 Q-value를 Q-table에 저장했다.

| State | Action 1 | Action 2 | Action 3 |
|---|---|---|---|
| State 1 | 3 | 5 | 2 |
| State 2 | 1 | 8 | 4 |
| State 3 | 7 | 2 | 3 |
| State 4 | 2 | 4 | 9 |

이것은 매우 직관적인 방법이다.

State가 4개이고 Action이 3개이므로 총 12개의 숫자를 학습하면 된다.

Q-table의 전체 크기는 다음과 같다.

$$
\boxed{N_Q=|\mathcal S|\times|\mathcal A|}
$$

여기서 문제가 되는 것은 실제 환경에서 State와 Action의 개수가 얼마나 큰가이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. 문제 1. Curse of Dimensionality

---

차원의 저주란 문제의 차원이 증가함에 따라 고려해야 하는 조합의 수가 급격하게 증가하는 현상을 의미한다.

![](images/img-001.png){: w="658" }

| State 차원 | 차원당 위치 수 | 전체 State 수 |
|---|---|---|
| 1차원 | 10 | 10 |
| 2차원 | 10 | 100 |
| 3차원 | 10 | 1,000 |

이처럼 State의 차원이 $d$이고, 각 차원을 $n$개의 값으로 나눈다면 전체 State의 수는,

$$
\boxed{|\mathcal S|=n^d}
$$

즉, 차원에 대해 지수적으로 증가하는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. 실제 로봇에서는 얼마나 심각할까?

---

#### 7-DOF Robot Arm

$$
\mathbf q=(q_1,q_2,\ldots,q_7)
$$

7개의 관절 각도만 사용하는 단순화된 State 표현이다.

각 Joint Angle을 100개의 구간으로 나누면,

$$
|\mathcal S|=100^7=10^{14}
$$

가능한 State의 조합이 100조 개이다. 여기서 가능한 Action이 10개라고 가정한다.

$$
N_Q=10^{14}\times10=10^{15}
$$

Q-value 하나를 4바이트(float32)로 저장하면,

$$
M=10^{15}\times4=4\times10^{15}\text{ bytes}
$$

$$
\boxed{M=4\text{ PB}}
$$

즉, 로봇의 관절 위치만 고려했는데도 Q-table을 저장하기 위해 약 4,000 TB의 메모리가 필요하다.

#### 3.1 Dense Q-table의 메모리 계산

| 설정 및 계산 항목 | 값 |
|---|---|
| State 차원 | 7 |
| 각 차원의 이산화 구간 수 | 100 |
| 가능한 Action 수 | 10 |
| 필요한 Q-value 수 | $100^7\times10=10^{15}$ |
| 필요한 메모리(float32) | $10^{15}\times4$ bytes = 4 PB |

이 계산은 가능한 모든 조합을 저장하는 Dense Q-table 기준이다. 이 Chapter의 PB·TB·KB·MB는 십진 단위로 계산한다.

물론 실제 로봇에서 모든 관절 조합이 가능한 것은 아니고, 방문한 상태만 저장하는 Sparse Q-table을 사용할 수도 있다.

그러나 그것만으로는 방문하지 않은 상태의 가치를 추정하거나 연속적인 상태 공간에 대응하는 문제가 해결되지 않는다.

### 4. 문제 2. 연속적인 State Space

---

지금까지는 Joint Angle을 일정한 구간으로 나누었다. 하지만 실제 Joint Angle은 연속적인 값을 가질 수 있다. 다음은 한 관절의 범위를 단순화한 예시이며, 모든 로봇 관절의 실제 가동 범위가 같다는 뜻은 아니다.

$$
q_1\in[-\pi,\pi]
$$

예를 들어,

- 30.0°
- 30.1°
- 30.01°
- 30.001°

**<u>이러한 값들은 수학적으로 모두 다른 State가 될 수 있다.</u>**

따라서 연속적인 State를 Q-table에 저장하려면 먼저 `Discretization`(이산화) 과정을 수행해야 한다.

#### 4.1 연속적인 각도를 이산적인 State로 변환

넓은 구간에서는 서로 다른 두 관절 각도가 동일한 State로 처리되지만, 구간을 좁히면 서로 구분할 수 있다.

구간을 넓게 나누면 State의 개수는 줄어들지만 서로 다른 상태를 구분하지 못하게 된다.

반대로 구간을 좁게 나누면 표현의 정확도는 향상되지만 Q-table의 크기가 증가한다.

| 이산화 방식 | 장점 | 단점 |
|---|---|---|
| Coarse Discretization | 작은 Table | 상태 구분 정밀도 저하 |
| Fine Discretization | 높은 상태 구분 정밀도 | 메모리 및 학습량 증가 |

물체를 집는 로봇에게는 End-effector 위치의 1mm 차이가 성공과 실패를 결정할 수도 있기 때문에 이러한 문제가 특히 중요하다.

### 5. 문제 3. 데이터 수집 비용과 Generalization

---

Q-table의 또 다른 중요한 문제는 상태마다 각각 학습해야 한다는 것이다.

예를 들어 100만 개의 State와 10개의 Action이 존재한다고 가정한다.

$$
N_Q=10^6\times10=10^7
$$

즉, 1,000만 개의 State-Action 조합이 존재한다.

모든 조합을 직접 한 번씩 경험하는 데만 1,000만 Transition이 필요하다.

그리고 확률적인 환경에서는 한 번의 경험만으로 정확한 Q-value를 학습하기도 어렵다.

#### 5.1 Q-table과 Function Approximation의 차이

![](images/img-002.png){: w="663" }

**Q-Table은** 방문한 State-Action의 값을 직접 수정.

**Function Approximation 은** 공유 파라미터를 통해 다른 상태에도 학습 효과가 전달될 수 있음.

<div class="notion-gap" style="--gap: 1"></div>

### 6. 문제 4. 연속적인 Action Space

---

지금까지는 Action이 몇 가지의 이산적인 선택지라고 가정했다.

> - 왼쪽 이동
> - 오른쪽 이동
> - 정지
> - 물체 잡기
{: .callout .callout-blue data-icon="💡" }

하지만 실제 VLA 모델에서 사용하는 Action은 이보다 복잡하다.

End-effector 제어 방식을 예로 들 수 있다.

$$
\mathbf a=
(\Delta x,\Delta y,\Delta z,
\Delta R_x,\Delta R_y,\Delta R_z,g)
$$

| Action 요소 | 의미 |
|---|---|
| $\Delta x,\Delta y,\Delta z$ | 3차원 위치 변화 |
| $\Delta R\_x,\Delta R\_y,\Delta R\_z$ | 3차원 회전 변화 |
| $g$ | Gripper 제어 |

위치와 회전의 각 요소를 21개의 값으로 이산화하고, Gripper는 열기와 닫기 두 가지 행동만 가능하다고 가정한다.

$$
|\mathcal A|=21^6\times2
$$

$$
\boxed{|\mathcal A|=171,532,242}
$$

하나의 State에서 선택 가능한 Action만 약 1억 7,153만 개이다.

여기서 Q-Learning의 다음 식을 살펴본다.

$$
\max_{a'}Q(s_{t+1},a')
$$

모든 행동 중 가장 큰 Q-value를 찾아야 한다는 뜻이다.

그런데 가능한 행동이 1억 개가 넘는 경우를 생각할 수 있다.

모든 행동의 Q-value를 하나씩 계산하고 비교하는 과정도 굉장히 비효율적이다.

> **따라서, 연속적인 Action Space에서는 Q-function을 신경망으로 근사하더라도 최적 행동을 탐색하는 문제가 별도로 남는다.**
{: .callout .callout-blue data-icon="💡" }

(이것이 이후에 배울 Policy-based Method와 Actor-Critic 구조가 중요한 이유 중 하나지만, 자세한 내용은 해당 Chapter에서 다룬다.)

<div class="notion-gap" style="--gap: 1"></div>

### 7. 그렇다면 신경망은 Q-Table을 어떻게 대체할까?

---

기존 Q-table에서 Q-value를 계산하는 과정은 다음과 같았다.

$$
Q(s,a)=\text{Table}[s,a]
$$

이제는 다음과 같이 변경하는 것이다.

$$
\boxed{Q(s,a)\approx Q_\theta(s,a)}
$$

여기서 $Q\_\theta$는 Neural Network이며, $\theta$는 신경망의 모든 학습 가능한 파라미터이다. 현재 Q-Learning 문맥에서는 $Q\_\theta$가 최적 행동 가치 $Q^\*$를 근사하도록 학습하지만, 학습 중인 추정값이 참 최적 가치와 같다는 보장은 없다. 여기서, 출력은 행동 선택 확률이 아니라 기대 할인 누적 보상의 추정값이다.

<div class="notion-gap" style="--gap: 1"></div>

여기서 그런데 재미있는 사실은, 신경망으로 Q-value를 예측할 때는 크게 두 가지 구조가 가능하다.

#### 7.1 State와 Action을 모두 입력

![](images/img-003.png){: w="658" }

| 방식 A의 구성 | 예시 |
|---|---|
| State 입력 | $s\_t$ |
| Action 입력 | $a\_t$ |
| Q-Network 출력 | $Q\_\theta(s\_t,a\_t)$, 예시 값 5.2 |

State와 Action의 조합을 입력하면 하나의 Q-value가 출력되는 방식이다.

$$
(s,a)\rightarrow Q_\theta(s,a)\in\mathbb R
$$

연속적인 Action도 입력으로 사용할 수 있다.

그러나 어떤 Action이 가장 높은 Q-value를 가지는지를 별도로 탐색해야 한다.

<div class="notion-gap" style="--gap: 1"></div>

#### 7.2 State만 입력하고 모든 Action의 Q-value 출력

![](images/img-004.png){: w="664" }

Action이 3개라고 가정해보자, State만 신경망에 입력하면 각 행동에 해당하는 Q-value를 동시에 출력할 수 있다. 여기서, 공유된 Neural Network에 State $s\_t$를 입력하고, 각 Action의 추정 Q를 출력하는 예시이다.

| Action | 추정 Q-value |
|---|---|
| A | 3.1 |
| B | 8.4(최대 출력값) |
| C | 2.5 |

$$
s\rightarrow
\begin{bmatrix}
Q_\theta(s,a_1)\\
Q_\theta(s,a_2)\\
Q_\theta(s,a_3)
\end{bmatrix}
$$

그리고 가장 높은 추정 Q-value를 가진 Action B를 선택하는 Greedy 행동을 구성할 수 있다. $a\_g$는 신경망의 현재 추정값을 기준으로 선택한 행동이며, 참 최적 행동이라는 보장은 없다. 동률이면 최대 출력값을 가진 행동 중 하나를 선택한다.

$$
a_g(s)\in\arg\max_a Q_\theta(s,a)
$$

이것이 다음 Chapter에서 배울 **DQN에서 일반적으로 사용하는 신경망의 입출력 구조**이다. 여기서는 고정된 유한 개수의 이산 Action을 가정한다. 이 구조만으로 연속 Action의 최댓값 탐색까지 해결되는 것은 아니다.

| 비교 | 방식 A | 방식 B |
|---|---|---|
| 입력 | State + Action | State |
| 출력 | Q-value 하나 | 각 Action의 Q-value |
| 연속 Action 입력 | 가능 | 직접 표현하기 어려움 |
| 최적 Action 탐색 | 별도 최적화 또는 비교 | 최대 출력값 선택 |

### 8. 신경망은 실제로 얼마나 많은 메모리를 절약할까?

---

앞서 7-DOF 로봇의 각 관절 위치를 100개 구간으로 나눈다고 가정했다.

가능한 Action은 10개라고 가정한 상태에서, 이번에는 단순한 Neural Network를 설계한다.

- Input Layer: 7개
- Hidden Layer 1: 64개
- Hidden Layer 2: 64개
- Output Layer: 10개

신경망의 Layer별 입출력 차원은 다음과 같다.

$$
7\rightarrow64\rightarrow64\rightarrow10
$$

각 Layer의 Weight와 Bias 개수를 계산한다.

| Layer | Parameter 수 |
|---|---|
| Input → Hidden 1 | $7\times64+64=512$ |
| Hidden 1 → Hidden 2 | $64\times64+64=4,160$ |
| Hidden 2 → Output | $64\times10+10=650$ |
| **전체** | **5,322** |

전체 파라미터를 float32로 저장하면,

$$
5,322\times4=21,288\text{ bytes}
$$

약 21.3 KB이다.

| 가치 표현 | 저장할 값 | float32 메모리 |
|---|---|---|
| Dense Q-table | Q-value $10^{15}$개(1,000조 개) | 4 PB |
| 예시 Neural Network | 학습 파라미터 5,322개 | 21,288 bytes, 약 21.3 KB |

여기서 중요한 점은 5,322개의 파라미터가 반드시 기존 Q-table과 동일한 정확도를 제공하는 것은 아니라는 것이다.

이 작은 신경망은 단지 가능한 함수 근사 구조의 예시이다. 실제로는 문제의 복잡도에 맞는 모델 용량이 필요하고, 학습 중에는 Gradient, Activation 등의 추가 메모리도 사용한다.

그럼에도 불구하고 모든 State-Action 조합을 개별적으로 저장하지 않아도 된다는 것이 핵심이다.

<div class="notion-gap" style="--gap: 1"></div>

### 9. 그러면 Q-Network는 어떻게 학습할까?

---

이번에는 앞서 배운 Q-Learning과 Function Approximation을 연결한다.

기존 Q-Learning에서는

$$
Q(s_t,a_t)
$$

자체를 갱신했다. 신경망에서는 반대로 다음 값이 예측값이 된다.

$$
Q_\theta(s_t,a_t)
$$

아래 Target과 수치 예시는 다음 State가 비종료 상태인 경우이다. 실제 종료 전이에서는 이후 보상이 없어 $y\_t=r\_{t+1}$로 두고 Bootstrap하지 않는다.

TD Target은 다음과 같다.

$$
y_t=r_{t+1}
+\gamma\max_{a'}Q_\theta(s_{t+1},a')
$$

따라서 Loss는 다음과 같이 구성할 수 있다.

$$
\boxed{
L(\theta)=\frac12[\operatorname{sg}[y_t]-Q_\theta(s_t,a_t)]^2
}
$$

여기서 $\operatorname{sg}$는 Stop Gradient이다. 이번 미분에서는 Target을 고정하고 현재 State–Action의 예측값만 미분하여 신경망의 Weight를 갱신한다. 이후 Weight가 바뀐 상태에서 새로 계산하는 Target은 달라질 수 있다.

$$
\theta\leftarrow
\theta-\alpha\nabla_\theta L
$$

#### 9.1 실제 숫자로 계산하기

현재 상태에서 신경망이 다음과 같은 Q-value를 출력했다고 가정한다.

$$
Q_\theta(s_t,\cdot)=[3,\ 5,\ 2]
$$

실제로 Action B를 선택했다면,

$$
Q_\theta(s_t,B)=5
$$

그 결과 Reward 2를 얻었고, 다음 상태의 Q-value는 아래와 같다고 가정한다.

$$
Q_\theta(s_{t+1},\cdot)=[6,\ 8,\ 4]
$$

Discount Factor는 0.9이다.

TD Target을 계산하면,

$$
y_t=2+0.9\max(6,8,4)=9.2
$$

Loss는,

$$
L=\frac{1}{2}(9.2-5)^2=8.82
$$

#### 9.2 Q-Network의 학습 과정

| 학습 계산 항목 | 값 |
|---|---|
| 현재 Action B의 예측 Q | 5.0 |
| TD Target | 9.2 |
| TD Error | 4.2 |
| Squared Error Loss | 8.82 |

Backpropagation을 이용하여 이 오차를 줄이는 방향으로 신경망의 파라미터를 수정한다.

기존 Q-table이라면 Action B의 값인 5를 직접 수정했을 것이다.

신경망에서는 Action B의 예측 오차를 이용하여 여러 Layer의 Weight를 수정한다. 파라미터를 공유하는 다른 행동과 상태의 Q-value도 이에 따라 변할 수 있다.

여기서는 신경망에 Q-Learning의 갱신 원리를 적용하는 과정까지 살펴본 것이다. 실제 DQN에서 사용하는 Experience Replay와 별도의 Target Network는 이후 Chapter에서 다룬다.

### 10. Python으로 간단한 Q-Network 구현하기

---

```py
import torch
import torch.nn as nn

class QNetwork(nn.Module):

    def __init__(self, state_dim, n_actions):
        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(state_dim, 64),
            nn.ReLU(),

            nn.Linear(64, 64),
            nn.ReLU(),

            nn.Linear(64, n_actions)
        )

    def forward(self, state):
        return self.network(state)


# 7차원 State, 가능한 Action은 10개
model = QNetwork(state_dim=7, n_actions=10)

# 현재 관절 위치 (예시)
state = torch.tensor([
    [0.2, 0.4, -0.5, 0.1, 0.3, -0.2, 0.6]
])

# 모든 Action의 Q-value 예측
q_values = model(state)

# 가장 높은 Q-value를 가진 Action
best_action = torch.argmax(q_values, dim=1)

# 전체 Parameter 수
n_parameters = sum(
    p.numel() for p in model.parameters()
)

print("Q-value shape:", q_values.shape)
print("Best action:", best_action)
print("Parameters:", n_parameters)
```

예상 출력 형태:

```txt
Q-value shape: torch.Size([1, 10])
Best action: tensor([...])
Parameters: 5322
```

코드의 문법과 파라미터 수는 확인했지만, 현재 환경에서는 PyTorch 실행을 확인하지 못했다.

아직 강화학습으로 모델을 훈련하지 않았기 때문에 `best_action`은 초기 랜덤 Weight에 따라 결정되는 행동이며, 실제 최적 행동이 아니다.

다음 챕터에서는 이 신경망을 실제 Q-Learning 알고리즘으로 학습시키는 방법을 다룬다.

<div class="notion-gap" style="--gap: 1"></div>

### 11. 신경망을 사용하면 모든 문제가 해결되는가?

---

신경망은 Q-table의 여러 한계를 극복할 수 있지만, 새로운 문제도 발생한다.

| 문제 | Q-Table | Neural Network |
|---|---|---|
| 고차원 State | 어려움 | 표현 학습으로 대응 가능하나 성능 보장은 아님 |
| 연속적인 State | 이산화 필요 | 직접 입력 가능하나 정확한 가치 추정은 별도 학습 문제 |
| Generalization | 제한적 | 가능하지만 정확도 보장은 아님 |
| 메모리 | State-Action 수에 의존 | 모델 파라미터 수에 의존 |
| 연속 Action에서 최대 Q 탐색 | 어려움 | 별도 최적화 필요 |
| 학습 안정성 | 적절한 조건에서 수렴 보장 | 수렴 보장이 더 어려움 |
| 값의 표현 | 상태·행동별 추정값을 개별 저장 | 공유 파라미터로 값을 근사 |

특히 Deep RL에서는 다음 세 가지를 동시에 사용할 때 학습이 불안정하거나 발산할 수 있다.

> - Function Approximation
> - Bootstrapping
> - Off-policy Learning
{: .callout .callout-blue data-icon="💡" }

이 세 가지의 조합을 **Deadly Triad**라고 부르기도 한다. 이를 어떻게 더 안정적으로 학습할 수 있을지는 DQN 및 Experience Replay, Target Network 이후 챕터에서 다룰 예정이다.

### 12. Physical AI에서의 적용

---

로봇의 전체 State 또는 Observation을 생각할 수 있다.

![](images/img-005.png){: w="587" }

여기서 그러니까 우리가 Neural Network를 가지고  (a, V(s), Q(s,a)) 를 다 output 하도록 설계를 할 수도 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 13. 이번 챕터 핵심 요약

---

![](images/img-006.png){: w="608" }

---

<div class="notion-gap" style="--gap: 1"></div>

### 다음 Chapter: Chapter 28. DQN (Deep Q-Network)

**DQN의 전체 아키텍처, Loss Function, 학습 과정**을 수학적으로 살펴본다.

참고 자료

- [Sutton & Barto — §11.3 The Deadly Triad](https://web.stanford.edu/class/psych209/Readings/SuttonBartoRL.pdf#page=267)
- [Mnih et al. — Human-level control through deep reinforcement learning](https://deepmind-media.storage.googleapis.com/dqn/DQNNaturePaper.pdf)
