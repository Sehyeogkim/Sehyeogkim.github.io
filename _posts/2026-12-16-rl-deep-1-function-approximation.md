---
layout: post
title: "Deep RL (1) - Function Approximation"
date: 2026-12-16 16:50:00 +0900
categories: [Study, Robotics]
section: Study
study_area: Robotics
topic: "Reinforcement Learning"
tags: [robotics, reinforcement-learning, deep-rl, function-approximation, semi-gradient-td, generalization]
description: "Part 4의 첫 Chapter. Q-table 대신 파라미터를 가진 함수로 Value를 근사하는 Function Approximation을 정리한다. Linear Function으로 시작해 Loss와 Gradient Descent, TD Target과 Stop Gradient, Semi-gradient TD 업데이트를 실제 숫자로 계산해 보고, Generalization과 Neural Network로의 확장, 로봇 Value Model과의 연결까지 살펴본다."
permalink: /blog/robotics/reinforcement-learning/rl-deep-1-function-approximation/
media_subpath: /blog/robotics/reinforcement-learning/rl-deep-1-function-approximation/
math: true
---

| Chapter | 학습 내용 |
|---|---|
| **26** | **Function Approximation** |
| 27 | Q-Table의 한계와 신경망의 필요성 |
| 28 | DQN |
| 29 | Experience Replay & Target Network |
| 30 | Double DQN, Dueling DQN, Prioritized Replay |

<div class="notion-gap" style="--gap: 1"></div>

## Chapter 26. Function Approximation

---

드디어 Deep Reinforcement Learning 파트에 들어왔다…

> 지금까지는 강화학습을 이해하기 위해 주로 Q-table을 사용했지만, 이제부터는 **신경망의 파라미터가 어떻게 강화학습을 통해 업데이트되는지** 배운다.
{: .callout .callout-orange data-icon="💡" }

이번 Chapter의 핵심 목표는 다음과 같다.

> `Function Approximation`이 무엇이고 왜 필요한가?

> `Q-table`을 어떻게 파라미터를 가진 함수로 대체하는가?

> `TD Error`를 이용하여 함수의 파라미터를 어떻게 업데이트하는가?

> 이러한 원리가 어떻게 `Deep Reinforcement Learning`으로 연결되는가?

<div class="notion-gap" style="--gap: 1"></div>

### 1. Function Approximation은 왜 필요할까?

---

지금까지 배운 Q-Learning에서는 다음과 같은 Q-table을 사용했다.

| State | Action A | Action B | Action C |
|---|---|---|---|
| $s\_1$ | 3 | 5 | 2 |
| $s\_2$ | 1 | 8 | 4 |
| $s\_3$ | 7 | 2 | 3 |
| $s\_4$ | 2 | 4 | 9 |

특정 State와 Action의 가치를 알고 싶으면 Q-table에서 해당 값을 찾으면 되었다.

$$
Q(s_2,B)=8
$$

그리고 새로운 경험을 수집하면 해당 칸의 값을 갱신했다.

<div class="notion-gap" style="--gap: 1"></div>

그런데 실제 로봇에서는 State가 이렇게 단순하지 않다.

<div class="notion-gap" style="--gap: 1"></div>

예를 들어 7-DOF 로봇팔의 각 Joint Angle을 각각 100개의 구간으로 나눈다고 가정한다.

가능한 관절 위치의 조합은 다음과 같다.

$$
100^7=10^{14}
$$

100조 개이다. 여기에 관절 속도, 물체 위치, 카메라 영상과 Action까지 추가된다면 훨씬 커진다.

| 가정 및 계산 항목 | 값 |
|---|---|
| 7-DOF 관절 위치, 관절마다 100개 구간 | $100^7=10^{14}$, 즉 100조 개 State |
| 각 State마다 행동 10개 저장 | $10^{15}$개 Q-value |
| 각 Q-value를 float32(4 bytes)로 저장 | 약 4 PB(십진 단위) |

이렇게 거대한 Q-table을 만드는 것도 어렵고, 모든 상태와 행동을 실제로 경험하면서 각각의 값을 학습하는 것은 더욱 어렵다.

<div class="notion-gap" style="--gap: 1"></div>

그렇다면 어떻게 해결할 수 있을까?

> 모든 상태와 행동의 Q-value를 직접 저장하지 말고, State와 Action을 입력하면 적절한 Q-value를 계산해 주는 함수를 학습한다.
{: .callout .callout-orange data-icon="💡" }

이것이 Function Approximation의 기본 아이디어이다.

<div class="notion-gap" style="--gap: 1"></div>

### 2. Function Approximation의 정확한 정의

---

Function Approximation은 우리가 정확하게 알지 못하는 함수를 파라미터를 가진 다른 함수로 근사하는 방법이다. 즉, 강화학습에서는 실제 Value Function을 정확히 알지 못하기 때문에 다음과 같은 추정 함수를 사용한다.

#### 2.1 State Value Function의 근사 (가중치 등장)

$$
V^\pi(s)\approx\hat V(s;\mathbf w)
$$

#### 2.2 Action Value Function의 근사 (가중치 등장)

$$
Q^\pi(s,a)\approx\hat Q(s,a;\mathbf w)
$$

여기서 $\mathbf w$는 학습 가능한 파라미터를 의미한다.

(예를 들어 Neural Network의 Weight와 Bias가 될 수도 있다.)

![](images/img-001.png){: w="568" }

중요한 것은 Function Approximation이 반드시 Neural Network를 의미하는 것은 아니라는 것이다!!!

다음과 같은 다양한 함수를 사용할 수 있다.

> - Linear Function
> - Polynomial Function
> - Neural Network
{: .callout .callout-orange data-icon="💡" }

이번 Chapter에서는 가장 간단한 Linear Function부터 시작한다. 이를 통해 이후 신경망을 사용하는 경우에도 파라미터가 어떻게 갱신되는지 이해할 수 있다.

<div class="notion-gap" style="--gap: 1"></div>

### 3. Linear Function Approximation

---

여기서는 Policy를 고정하고 그 정책의 상태 가치 $V^\pi$를 추정하는 TD Prediction의 파라미터 학습을 설명한다. 주의할 점은 이 갱신 자체가 Policy를 개선하는 단계는 아니라는 것이다. 즉 가치함수 자체를 갱신하는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

로봇의 현재 상태를 두 가지 특징으로 표현한다고 가정한다.

| Feature | 의미 | 현재 값 |
|---|---|---|
| $x\_1(s)$ | 물체의 목표 위치에 대한 근접도 | 0.5 |
| $x\_2(s)$ | 물체를 잡았는지 여부 | 1 |

이를 이용하여 State Value Function을 정의한다.

$$
\hat V(s;\mathbf w)
=w_0+w_1x_1(s)+w_2x_2(s)
$$

이 식의 파라미터가 다음과 같다고 가정한다.

$$
w_0=1,\quad w_1=2,\quad w_2=-1
$$

그러면 현재 상태의 Value는 다음과 같다.

$$
\hat V(s)=1+2(0.5)-1(1)
$$

$$
\boxed{\hat V(s)=1}
$$

이제 더 이상 Q-table이나 V-table에서 값을 찾아오는 것이 아니다.

현재 State를 함수에 입력해서 Value를 계산한 것이다.

<div class="notion-gap" style="--gap: 1"></div>

#### 3.1 벡터 형태의 표현

Feature Vector를 다음과 같이 정의할 수 있다.

$$
\mathbf x(s)=
\begin{bmatrix}
1\\0.5\\1
\end{bmatrix}
$$

Weight Vector는,

$$
\mathbf w=
\begin{bmatrix}
w_0\\w_1\\w_2
\end{bmatrix}
$$

따라서 Linear Function Approximation은 다음과 같이 간결하게 표현할 수 있다.

$$
\boxed{
\hat V(s;\mathbf w)=\mathbf w^\top\mathbf x(s)
}
$$

앞으로 신경망을 사용하면 함수의 구조는 훨씬 복잡해지겠지만, **State를 입력받아 학습 가능한 파라미터를 이용해 Value를 출력한다는 기본 원리는 동일하다.**

<div class="notion-gap" style="--gap: 1"></div>

### 4. Function Approximation의 가장 큰 장점: Generalization

---

Function Approximation의 핵심적인 장점은 메모리를 절약하는 것뿐만 아니라 Generalization이 가능하다는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

예를 들어 다음 세 가지 상태를 생각할 수 있다.

물체를 잡은 로봇이 목표 위치에 서로 다른 거리만큼 접근한 상태이다.

| 상태 | 목표 위치에 대한 근접도 |
|---|---|
| A | 0.3 |
| B | 0.5 |
| C | 0.7 |

상태 A, B, C는 완전히 동일하지는 않지만 유사한 특징을 가지고 있다.

기존 Tabular Method에서는 상태 B의 Value를 업데이트해도 상태 A와 C의 저장된 Value는 직접적으로 변하지 않는다.

<div class="notion-gap" style="--gap: 1"></div>

반면 `Function Approximation`에서는 세 상태가 동일한 Weight를 공유한다.

$$
\hat V(s_A;\mathbf w)=\mathbf w^\top\mathbf x(s_A)
$$

$$
\hat V(s_B;\mathbf w)=\mathbf w^\top\mathbf x(s_B)
$$

$$
\hat V(s_C;\mathbf w)=\mathbf w^\top\mathbf x(s_C)
$$

따라서 상태 B에서 얻은 경험으로 $\mathbf w$를 업데이트하면 상태 A와 C의 예측값에도 영향을 미칠 수 있다.

> **한 상태에서 학습한 지식을 유사한 다른 상태에도 적용할 수 있는 것이다.**
{: .callout .callout-orange data-icon="💡" }

물론 이러한 일반화가 항상 올바른 방향으로 진행된다는 것은 아니다. 그것은 Feature의 품질, 함수의 표현 능력 및 학습 데이터에 따라 달라진다.

<div class="notion-gap" style="--gap: 1"></div>

### 5. 그렇다면 Weight는 어떻게 학습할까?

---

여기서부터가 이번 챕터의 가장 중요한 부분이다.

우리가 지금까지 배운 TD Learning의 업데이트 식을 다시 살펴본다.

$$
V(s_t)\leftarrow V(s_t)
+\alpha[r_{t+1}+\gamma V(s_{t+1})-V(s_t)]
$$

기존에는 TD Error를 계산한 다음에 V-table의 특정 값을 직접 수정했다.

그러나 Function Approximation에서는 Value 자체를 직접 저장하지 않는다.

$$
\hat V(s;\mathbf w)
$$

Value는 Weight를 이용한 계산 결과이기 때문이다.

따라서 우리가 수정해야 하는 것은 Value 자체가 아니라 **Weight** $\mathbf w$이다.

<div class="notion-gap" style="--gap: 1"></div>

#### Q. 그렇다면 Weight를 어느 방향으로 수정해야 할까?

> 우리가 원하는 Value와 현재 예측한 Value의 차이가 줄어드는 방향으로 갱신하면 된다.
{: .callout .callout-orange data-icon="💡" }

이를 위해 Loss Function과 Gradient Descent를 이용하는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 6. Loss Function과 Gradient Descent

---

#### 6.1 Loss Function 정의

우리가 원하는 목표값을 $y$, 현재 모델의 예측값을 $\hat V(s;\mathbf w)$라고 가정한다.

Squared Error Loss는 다음과 같다.

$$
\boxed{
L(\mathbf w)
=\frac{1}{2}
[y-\hat V(s;\mathbf w)]^2
}
$$

(여기서 $\frac{1}{2}$는 미분을 편리하게 하기 위해 넣은 상수이다.)

<div class="notion-gap" style="--gap: 1"></div>

예를 들어 모델이 Value를 1이라고 예측했는데 우리가 원하는 목표값은 3이라면,

$$
L=\frac{1}{2}(3-1)^2=2
$$

Weight를 수정하여 모델의 예측값이 3에 가까워질수록 Loss가 작아진다.

<div class="notion-gap" style="--gap: 1"></div>

#### 6.2 Gradient Descent

Gradient Descent의 일반적인 업데이트 식은 다음과 같다.

$$
\boxed{
\mathbf w\leftarrow
\mathbf w-\alpha\nabla_{\mathbf w}L
}
$$

(Learning Rate $\alpha$는 한 번의 업데이트에서 Weight를 얼마나 수정할지 결정한다.)

그리고 Loss를 Weight에 대해 미분한다. 목표값 $y$는 고정되어 있다고 가정한다.

$$
L(\mathbf w)
=\frac{1}{2}[y-\hat V(s;\mathbf w)]^2
$$

Chain Rule을 적용하면,

$$
\nabla_{\mathbf w}L
=
-[y-\hat V(s;\mathbf w)]
\nabla_{\mathbf w}\hat V(s;\mathbf w)
$$

이것을 Gradient Descent 식에 대입하면,

$$
\boxed{
\mathbf w\leftarrow
\mathbf w+
\alpha[y-\hat V(s;\mathbf w)]
\nabla_{\mathbf w}\hat V(s;\mathbf w)
}
$$

즉, 예측 오차와 각 Weight가 Value에 얼마나 영향을 주는지를 함께 고려하여 파라미터를 갱신하는 것이다.

### 7. TD Learning과 Function Approximation의 결합

---

그런데 여기서 이제 우리가 loss를 구하려면 우리가 지금 예상하는 V와 정답을 비교해서 loss를 구해야한다. 그 정답지를 어디서 가져오지???

→ 바로, Chapter 21에서 배운 **`TD Target`**을 사용한다.

$$
y_t=r_{t+1}
+\gamma\hat V(s_{t+1};\mathbf w)
$$

현재 모델의 예측값은,

$$
\hat V(s_t;\mathbf w)
$$

그러므로 두 값의 차이는 우리가 이미 배운 `TD Error`이다.

$$
\boxed{
\delta_t=
r_{t+1}
+\gamma\hat V(s_{t+1};\mathbf w)
-\hat V(s_t;\mathbf w)
}
$$

이제 Loss Function은 TD Error를 이용하여 다음과 같이 구성할 수 있다.

$$
L(\mathbf w)=\frac12\left[\operatorname{sg}[y_t]-\hat V(s_t;\mathbf w)\right]^2
$$

여기서 $\operatorname{sg}$는 Stop Gradient이다. 괄호 안의 값($y\_t$)은 Loss 계산에는 그대로 쓰지만, 미분할 때는 상수로 취급해서 Gradient가 흘러가지 않게 막는다는 뜻이다. (PyTorch로 치면 `y_t.detach()`)

<div class="notion-gap" style="--gap: 1"></div>

이번 미분에서 TD Target을 고정하고 현재 상태의 예측값만 미분하면 다음과 같다.

$$
\boxed{
\mathbf w\leftarrow
\mathbf w+
\alpha\delta_t
\nabla_{\mathbf w}\hat V(s_t;\mathbf w)
}
$$

이것이 Function Approximation을 사용하는 대표적인 TD 업데이트 식이다.

#### 7.1 Tabular TD와 Function Approximation TD

#### 기존 Tabular TD

$$
V(s_t)\leftarrow V(s_t)+\alpha\delta_t
$$

Table에 저장된 Value를 직접 업데이트한다.

#### Function Approximation TD

$$
\mathbf w\leftarrow\mathbf w+
\alpha\delta_t\nabla_\mathbf w\hat V(s_t;\mathbf w)
$$

Value를 예측하는 함수의 파라미터를 업데이트한다.

결국 기존 강화학습 원리가 바뀐 것이 아니라, **학습되는 대상이 Table의 개별 숫자에서 함수의 파라미터로 바뀐 것**이다.

<div class="notion-gap" style="--gap: 1"></div>

#### 7.2 Semi-gradient라고 부르는 이유

잘 생각해보면, 정답지인 TD Target 안에도 현재 모델의 Weight가 포함되어 있다.

$$
y_t=r_{t+1}+\gamma\hat V(s_{t+1};\mathbf w)
$$

하지만 일반적인 TD 학습에서는 업데이트할 때 이 Target을 고정된 값으로 취급하고, 현재 상태의 예측값에 대해서만 Gradient를 계산한다.

따라서, 이를 **`Semi-gradient TD`**라고 한다. Target을 고정한다는 것은 이번 Gradient 계산에서 고정한다는 뜻이며, Weight를 갱신한 뒤 새로 계산하는 Target까지 영구히 같다는 뜻은 아니다.

<div class="notion-gap" style="--gap: 1"></div>

### 8. 실제 숫자로 Weight를 갱신하기

---

앞에서 만들었던 Linear Value Function을 다시 살펴본다.

$$
\hat V(s;\mathbf w)
=w_0+w_1x_1+w_2x_2
$$

현재 Weight는 다음과 같다.

$$
\mathbf w=
\begin{bmatrix}
1\\2\\-1
\end{bmatrix}
$$

현재 State의 Feature Vector는,

$$
\mathbf x(s_t)=
\begin{bmatrix}
1\\0.5\\1
\end{bmatrix}
$$

#### 8.1 현재 Value 예측

$$
\hat V(s_t)=1+2(0.5)-1(1)
$$

$$
\hat V(s_t)=1
$$

#### 8.2 TD Target 계산

다음 조건을 가정한다.

$$
r_{t+1}=1.2
$$

$$
\hat V(s_{t+1})=2
$$

$$
\gamma=0.9
$$

그러면,

$$
y_t=1.2+0.9(2)=3
$$

#### 8.3 TD Error 계산

$$
\delta_t=3-1=2
$$

#### 8.4 Gradient 계산

Linear Function을 Weight에 대해 미분하면 아주 간단해진다.

$$
\frac{\partial\hat V}{\partial w_0}=1
$$

$$
\frac{\partial\hat V}{\partial w_1}=x_1=0.5
$$

$$
\frac{\partial\hat V}{\partial w_2}=x_2=1
$$

따라서,

$$
\nabla_{\mathbf w}\hat V
=
\begin{bmatrix}
1\\0.5\\1
\end{bmatrix}
=\mathbf x(s_t)
$$

Linear Function에서는 Gradient가 바로 Feature Vector가 되는 것이다.

#### 8.5 Weight 업데이트

Learning Rate를 $0.1$이라고 가정한다.

$$
\mathbf w_{\text{new}}
=
\mathbf w+\alpha\delta_t\mathbf x(s_t)
$$

$$
= \begin{bmatrix}
1\\2\\-1
\end{bmatrix}
+0.1(2)
\begin{bmatrix}
1\\0.5\\1
\end{bmatrix}
$$

$$
\boxed{
\mathbf w_{\text{new}}
=
\begin{bmatrix}
1.2\\2.1\\-0.8
\end{bmatrix}
}
$$

#### 8.6 업데이트된 모델의 예측값 확인

$$
\hat V_{\text{new}}(s_t)
=1.2+2.1(0.5)-0.8(1)
$$

$$
\boxed{\hat V_{\text{new}}(s_t)=1.45}
$$

기존 Value는 1이었지만 Weight를 업데이트한 후에는 1.45가 되었다.

우리가 원했던 TD Target인 3에 가까워진 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 9. 업데이트된 Weight는 다른 State에도 영향을 미친다

---

이제 Function Approximation의 Generalization이 실제로 어떻게 발생하는지 확인한다.

앞 절에서 학습에 사용한 현재 State를 A라고 부르고, 이와 약간 다른 State B가 있다고 가정한다.

$$
\mathbf x(s_B)=
\begin{bmatrix}
1\\0.6\\1
\end{bmatrix}
$$

기존 Weight를 사용한 State B의 예측값은,

$$
\hat V_{\text{old}}(s_B)=1+2(0.6)-1(1)
$$

$$
=1.2
$$

업데이트된 Weight를 사용하면,

$$
\hat V_{\text{new}}(s_B)
=1.2+2.1(0.6)-0.8(1)
$$

$$
=1.66
$$

#### 9.1 한 상태에서 학습한 결과

State A의 경험만 이용하여 Weight를 업데이트했다.

| State | 학습에 직접 사용 | 업데이트 전 예측 | 업데이트 후 예측 |
|---|---|---|---|
| A | 사용 | 1.00 | 1.45 |
| B | 미사용 | 1.20 | 1.66 |

우리가 State B를 직접 학습에 사용한 것은 아니다.

그런데도 모든 State가 공통된 Weight를 공유하고 있기 때문에 State B의 예측값도 달라졌다.

이것이 기존 Q-table 방식과 Function Approximation 방식의 가장 중요한 차이 중 하나이다.

<div class="notion-gap" style="--gap: 1"></div>

### 10. Table도 Function Approximation으로 표현할 수 있을까?

---

흥미로운 사실이 하나 있다.

우리가 지금까지 사용했던 Table도 사실 특수한 형태의 Linear Function으로 표현할 수 있다.

State가 세 개라고 가정한다.

| State | Feature Vector |
|---|---|
| $s\_1$ | (1, 0, 0) |
| $s\_2$ | (0, 1, 0) |
| $s\_3$ | (0, 0, 1) |

아래 예시는 V-table의 표현이며, 이러한 Feature를 One-hot Encoding이라고 한다. Q-table도 각 State–Action 쌍에 독립적인 One-hot Feature를 부여하면 같은 원리로 표현할 수 있다.

Weight가 다음과 같다면,

$$
\mathbf w=(3,5,7)
$$

각 상태의 Value는,

$$
\hat V(s_1)=3
$$

$$
\hat V(s_2)=5
$$

$$
\hat V(s_3)=7
$$

만약 $s\_2$에 대한 Weight를 업데이트하면 Gradient는 다음과 같다.

$$
\nabla_{\mathbf w}\hat V(s_2)
=
\begin{bmatrix}
0\\1\\0
\end{bmatrix}
$$

그래서 두 번째 Weight만 업데이트되고 다른 State의 예측값은 변하지 않는다.

> 즉, **Tabular Method는 각 State가 서로 독립적인 파라미터를 가지는 특수한 Linear Function Approximation으로도 해석할 수 있다.**
{: .callout .callout-orange data-icon="💡" }

반면 서로 유사한 State들이 공통된 Feature와 Weight를 사용하면 일반화가 가능해지는 것이다.

(아이건 벡터로 표현하는거임, 그러니까 linearly independent한 벡터들의 집합으로 표현해버리면, 하나의 state에 대해서 가중치를 업데이트해도, 나머지는 흔들리지 않는다는거임)

<div class="notion-gap" style="--gap: 1"></div>

### 11. Linear Function에서 Neural Network로

---

지금까지는 다음과 같은 단순한 함수를 사용했다.

$$
\hat V(s;\mathbf w)=\mathbf w^\top\mathbf x(s)
$$

그런데 실제 로봇의 State와 Value 사이의 관계는 매우 복잡하고 비선형적일 수 있다.

그러면 더 복잡한 함수를 사용할 수 있다.

![](images/img-002.png){: w="568" }

$$
\boxed{
\hat V(s;\theta)=f_\theta(s)
}
$$

여기서 $f\_\theta$가 Neural Network이고, $\theta$가 그 모델의 학습 가능한 파라미터라고 생각하면 된다.

State를 입력받아 하나의 Value를 예측하는 Neural Network의 단순화된 구조이다.

그런데 신경망으로 변경해도 TD Target의 정의는 동일하다.

$$
y_t=r_{t+1}+\gamma V_\theta(s_{t+1})
$$

TD Error도 동일하다.

$$
\delta_t=y_t-V_\theta(s_t)
$$

그리고 Semi-gradient 업데이트 원리도 동일하다.

$$
\boxed{
\theta\leftarrow\theta+
\alpha\delta_t\nabla_\theta V_\theta(s_t)
}
$$

> 달라지는 것은 nothing but, Gradient를 계산하는 과정이다.
{: .callout .callout-orange data-icon="💡" }

Linear Function에서는 Feature Vector가 Gradient 자체였지만, Neural Network에서는 Backpropagation을 이용하여 각 Layer의 파라미터에 대한 Gradient를 계산해야 한다.

이것이 Deep Reinforcement Learning의 핵심적인 수학적 기초이다. 다만 신경망을 사용한다고 학습 안정성이나 수렴이 자동으로 보장되는 것은 아니다. 한 표본의 고정 Target에 대한 Loss가 줄어도 모든 State의 참 가치 오차가 줄어든다고 볼 수는 없다.

<div class="notion-gap" style="--gap: 1"></div>

### 12. Python으로 Linear Function Approximation 구현하기

---

앞에서 직접 계산한 예제를 Python으로 구현한다.

```py
import numpy as np

# Hyperparameters
alpha = 0.1
gamma = 0.9

# 초기 Weight
w = np.array([1.0, 2.0, -1.0])

# 현재 상태의 Feature
x = np.array([1.0, 0.5, 1.0])

# 다음 상태의 Feature (비종료 상태)
x_next = np.array([1.0, 1.0, 1.0])

reward = 1.2

# 1. 현재 Value 예측
value = np.dot(w, x)

# 2. 다음 상태의 Value 예측
next_value = np.dot(w, x_next)

# 3. TD Target 계산
td_target = reward + gamma * next_value

# 4. TD Error 계산
td_error = td_target - value

# 5. Gradient 계산
gradient = x

# 6. Weight 업데이트
w += alpha * td_error * gradient

# 7. 새로운 Value 예측
new_value = np.dot(w, x)

print("TD Target:", td_target)
print("Updated weights:", w)
print("Updated value:", new_value)
```

아래는 위 코드를 실행한 출력이다:

```txt
TD Target: 3.0
Updated weights: [ 1.2  2.1 -0.8]
Updated value: 1.45
```

코드의 출력은 앞의 수치 예시와 일치한다.

중요하게 봐야 하는 부분은 다음 한 줄이다.

```py
w += alpha * td_error * gradient
```

기존에는,

```py
V[state] += alpha * td_error
```

이렇게 해당 State의 Value를 직접 수정했다면, 이제는 Value를 예측하는 함수의 Weight를 수정하는 것이다.

<div class="notion-gap" style="--gap: 1"></div>

### 13. Physical AI 및 로봇 학습과 연결

---

연구 중인 VLM 기반 Reward Model과 비교하여 이해할 수 있다. 현재 로봇의 시각적 관측과 자연어 Instruction을 입력받아서 Value를 예측하는 모델을 생각해보자.

![](images/img-003.png){: w="573" }

| 구성 요소 | 내용 |
|---|---|
| Observation | 현재 로봇의 카메라 영상 |
| Instruction | Place the object into the basket. |
| Visual Encoder + Feature Network | 학습에 필요한 상태의 표현 생성 |
| Value Head | 학습 가능한 Neural Network 파라미터 $\theta$를 사용하여 Value 출력 |
| Value Prediction | 모델이 예측한 가상의 Value 0.72 |

이러한 구조도 넓은 의미에서 `Function Approximation`이다. 다만 카메라 이미지는 Observation이며, 이미지와 지시문만으로 완전한 Markov State가 보장되는 것은 아니다. 이 구조와 출력값은 설명을 위한 가상 예시이다.

<div class="notion-gap" style="--gap: 1"></div>

다만 모델의 출력이 무엇을 의미하는지에 따라 학습 목표가 달라진다.

| 모델 출력 | 근사하는 함수 |
|---|---|
| Instant Reward | $\hat r\_\theta(s,a,s')$ |
| State Value | $V\_\theta(s)$ |
| Action Value | $Q\_\theta(s,a)$ |
| 최종 성공 확률 | $P\_\theta(s)$ |
| 행동 확률 분포 | $\pi\_\theta(a\mid s)$ |

예를 들어 연구 중인 모델의 출력 $p\_t$도 무엇을 학습 목표로 정했는지에 따라 의미가 달라진다. 최종 성공 확률과 작업 진행률은 서로 다른 예측 대상이므로 구분해야 한다.

단, **성공 확률을 예측하는 모델과 할인된 누적 보상을 예측하는 Value Function은 일반적으로 동일하지 않다.** 성공 상태에 진입할 때 한 번만 +1을 받고, 나머지 보상은 모두 0이며 $\gamma=1$인 등의 조건에서, 아직 종료되지 않은 상태에 대해서는 성공 확률을 Value Function으로 해석할 수 있다.

결국 앞으로 등장할 Critic, Q-Network, Policy Network 등은 각자 서로 다른 함수를 신경망으로 근사한 것이라고 큰 틀에서 이해하면 된다.

<div class="notion-gap" style="--gap: 1"></div>

### 14. 이번 챕터 핵심 요약

---

#### Function Approximation

모든 State의 값을 개별적으로 저장하는 대신, 학습 가능한 파라미터를 가진 함수로 가치를 예측하는 방법이다.

#### Linear Function Approximation

$$
\hat V(s;\mathbf w)=\mathbf w^\top\mathbf x(s)
$$

#### Neural Network Function Approximation

$$
\hat V(s;\theta)=f_\theta(s)
$$

#### TD Error

$$
\delta_t=r_{t+1}+\gamma\hat V(s_{t+1})-\hat V(s_t)
$$

#### Semi-gradient Parameter Update

$$
\boxed{
\mathbf w\leftarrow\mathbf w+
\alpha\delta_t\nabla_\mathbf w\hat V(s_t;\mathbf w)
}
$$

**기존 Tabular RL -** Value 자체를 직접 학습한다.

**Function Approximation RL -** Value를 예측하는 함수의 파라미터를 학습한다.

---

<div class="notion-gap" style="--gap: 1"></div>

### 다음 챕터: Chapter 27. Q-Table의 한계와 신경망의 필요성

다음 챕터에서는 실제 로봇의 고차원 State Space와 연속적인 Action Space에서 Q-table이 왜 한계에 도달하는지 살펴보고, DQN을 이해할 수 있는 기반을 마련한다.

참고: [Sutton & Barto — §9.3 Stochastic-gradient and Semi-gradient Methods](https://web.stanford.edu/class/psych209/Readings/SuttonBartoRL.pdf#page=214).
