import { StudyDeck } from "./types";

const NOW = Date.now();

export const SAMPLE_DECKS: StudyDeck[] = [
  {
    id: "os-scheduling",
    title: "CPU Process Scheduling & Context Switching",
    subject: "Operating Systems",
    createdAt: NOW,
    sections: [
      {
        id: "§1",
        heading: "Process Control Block & Context Switch",
        content:
          "The Operating System represents every active process using a Process Control Block (PCB), which stores the process state, program counter, CPU registers, and memory-management limits. Switching the CPU from one process to another requires saving the state of the old process into its PCB and loading the saved state of the new process—a pure overhead operation called a context switch.",
      },
      {
        id: "§2",
        heading: "Preemptive vs. Non-Preemptive Scheduling",
        content:
          "Under non-preemptive scheduling, once the CPU is allocated to a process, it keeps the CPU until it terminates or switches to the waiting state. Preemptive scheduling allows the OS kernel to interrupt a running process via a hardware timer interrupt, preventing a single CPU-bound process from monopolizing the processor.",
      },
      {
        id: "§3",
        heading: "Convoy Effect & Turnaround Metrics",
        content:
          "First-Come, First-Served (FCFS) scheduling is simple to implement with a FIFO queue but suffers from the convoy effect, where short I/O-bound processes wait behind one long CPU-bound process. Shortest Job First (SJF) achieves the provably minimum average waiting time for a given set of processes, though burst lengths must be predicted via exponential averaging.",
      },
    ],
    summary: [
      {
        id: "s1",
        category: "Definition",
        title: "Process Control Block (PCB)",
        detail:
          "Kernel data structure holding PID, program counter, registers, and scheduling state for each process.",
        citationId: "§1",
      },
      {
        id: "s2",
        category: "Exam Trap",
        title: "Context Switch Overhead",
        detail:
          "During a context switch, the CPU executes zero useful user work; switch speed depends heavily on hardware register sets.",
        citationId: "§1",
      },
      {
        id: "s3",
        category: "Core Concept",
        title: "Convoy Effect in FCFS",
        detail:
          "Multiple short processes stall behind one long CPU-bound process, degrading average waiting time and device utilization.",
        citationId: "§3",
      },
      {
        id: "s4",
        category: "Formula",
        title: "Turnaround vs. Waiting Time",
        detail:
          "Turnaround Time = Completion Time − Arrival Time; Waiting Time = Turnaround Time − CPU Burst Time.",
        citationId: "§3",
      },
    ],
    flashcards: [
      {
        id: "fc1",
        front: "What information is saved inside a Process Control Block (PCB) during a context switch?",
        back: "Process state, program counter, CPU registers, CPU scheduling priorities, and memory-management pointers.",
        citationId: "§1",
        easinessFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: NOW,
      },
      {
        id: "fc2",
        front: "Why does First-Come, First-Served (FCFS) suffer from the convoy effect?",
        back: "Because FCFS is non-preemptive: short I/O-bound processes get stuck waiting behind a single long CPU-bound process.",
        citationId: "§3",
        easinessFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: NOW,
      },
      {
        id: "fc3",
        front: "Which scheduling algorithm yields the provably minimum average waiting time?",
        back: "Shortest Job First (SJF), because executing shorter bursts first reduces cumulative wait across all queued processes.",
        citationId: "§3",
        easinessFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: NOW,
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "Which hardware mechanism enables preemptive multitasking in modern operating systems?",
        options: [
          "Direct Memory Access (DMA) controller",
          "Periodic hardware timer interrupts",
          "Translation Lookaside Buffer (TLB) flush",
          "FIFO disk seek queues",
        ],
        correctIndex: 1,
        explanation:
          "Timer interrupts periodically return control to the OS kernel so it can preempt long-running user processes.",
        citationId: "§2",
        conceptTag: "Preemption",
      },
      {
        id: "q2",
        question: "What happens to useful user computation while the CPU performs a context switch?",
        options: [
          "User instructions execute in parallel via hyperthreading",
          "Zero useful user work occurs; context switching is pure system overhead",
          "Only I/O-bound threads continue executing on the same core",
          "The PCB compresses inactive registers into L1 cache",
        ],
        correctIndex: 1,
        explanation:
          "Saving the old PCB and restoring the new PCB consumes CPU cycles without advancing any user program.",
        citationId: "§1",
        conceptTag: "Context Switching",
      },
    ],
    concepts: [
      { id: "c1", label: "Process Control Block", prerequisiteIds: [], mastery: 90 },
      { id: "c2", label: "Context Switching", prerequisiteIds: ["c1"], mastery: 75 },
      { id: "c3", label: "Preemptive Scheduling", prerequisiteIds: ["c2"], mastery: 60 },
      { id: "c4", label: "SJF & FCFS Trade-offs", prerequisiteIds: ["c3"], mastery: 50 },
    ],
  },
  {
    id: "dl-backprop",
    title: "Backpropagation & Gradient Descent Mechanics",
    subject: "Deep Learning",
    createdAt: NOW - 3600000,
    sections: [
      {
        id: "§1",
        heading: "Forward Pass & Loss Computation",
        content:
          "During the forward pass, input vectors propagate layer by layer through affine transformations (z = Wx + b) followed by non-linear activation functions such as ReLU or Sigmoid. At the output layer, a scalar loss function (such as Cross-Entropy or Mean Squared Error) quantifies the discrepancy between predicted outputs and ground-truth labels.",
      },
      {
        id: "§2",
        heading: "Chain Rule & Reverse-Mode Autodiff",
        content:
          "Backpropagation applies the multivariable chain rule backward from the loss scalar to compute partial derivatives with respect to every weight matrix and bias vector. Caching intermediate activations during the forward pass allows reverse-mode automatic differentiation to compute all gradients in a single backward sweep.",
      },
      {
        id: "§3",
        heading: "Vanishing Gradients & Learning Rate",
        content:
          "Saturating activations like Sigmoid compress large inputs into flat regions where derivatives approach zero, causing gradients to shrink exponentially across deep layers (vanishing gradients). ReLU mitigates this by maintaining a constant derivative of 1 for positive inputs, while Adam adapts per-parameter learning rates using first and second moment estimates.",
      },
    ],
    summary: [
      {
        id: "dl-s1",
        category: "Core Concept",
        title: "Reverse-Mode Automatic Differentiation",
        detail:
          "Computes gradients for millions of weights in one backward pass by reusing cached forward-pass activations.",
        citationId: "§2",
      },
      {
        id: "dl-s2",
        category: "Exam Trap",
        title: "Why Sigmoid Causes Vanishing Gradients",
        detail:
          "Maximum derivative of Sigmoid is 0.25; multiplying values ≤ 0.25 across many layers drives early-layer gradients toward zero.",
        citationId: "§3",
      },
    ],
    flashcards: [
      {
        id: "dl-fc1",
        front: "Why must intermediate activations be cached during the forward pass?",
        back: "Reverse-mode backpropagation requires those exact forward activation values to evaluate local derivatives via the chain rule.",
        citationId: "§2",
        easinessFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: NOW,
      },
      {
        id: "dl-fc2",
        front: "How does ReLU help prevent the vanishing gradient problem compared to Sigmoid?",
        back: "ReLU has a constant gradient of 1 for all positive inputs (z > 0), avoiding exponential shrinkage across deep layers.",
        citationId: "§3",
        easinessFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: NOW,
      },
    ],
    quiz: [
      {
        id: "dl-q1",
        question: "What is the maximum possible value of the derivative of the standard Sigmoid function?",
        options: ["1.0", "0.5", "0.25", "0.1"],
        correctIndex: 2,
        explanation:
          "σ'(0) = σ(0)(1 − σ(0)) = 0.5 × 0.5 = 0.25, which causes repeated multiplication across layers to shrink gradients rapidly.",
        citationId: "§3",
        conceptTag: "Activation Functions",
      },
    ],
    concepts: [
      { id: "dl-c1", label: "Affine Layer & Activations", prerequisiteIds: [], mastery: 85 },
      { id: "dl-c2", label: "Chain Rule & Autodiff", prerequisiteIds: ["dl-c1"], mastery: 70 },
      { id: "dl-c3", label: "Vanishing Gradients & Adam", prerequisiteIds: ["dl-c2"], mastery: 55 },
    ],
  },
];