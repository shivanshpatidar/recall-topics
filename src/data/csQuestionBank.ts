import { BadgeDefinition, ModeDefinition, QuestionItem, StageDefinition } from '../types/arena';

export const STAGES: StageDefinition[] = [
  {
    id: 1,
    name: 'Memory Foundation',
    levelRange: [1, 10],
    summary: 'Anchor crisp definitions, core terminology, and 3–5 foundational keywords from closed-book memory.',
    expectations: [
      'Recall core definitions without cueing',
      'Retrieve 3–5 foundational technical keywords',
      'Write concise 2-mark explanations independently',
    ],
    targetKeywords: [3, 5],
    hintLevel: 'guided',
    timePressureNote: 'Untimed or generous 120s comfort window',
  },
  {
    id: 2,
    name: 'Active Recall',
    levelRange: [11, 20],
    summary: 'Reconstruct 7-part answer architectures, sequence algorithmic steps, and retrieve 5–10 points.',
    expectations: [
      'Recall 5–10 technical points per prompt',
      'Reconstruct structured exam answers across sections',
      'Begin spaced retention checks across multi-day intervals',
    ],
    targetKeywords: [5, 8],
    hintLevel: 'minimal',
    timePressureNote: 'Soft 90s–110s pacing guidance',
  },
  {
    id: 3,
    name: 'Deep Retrieval',
    levelRange: [21, 30],
    summary: 'Synthesize complete answers across mixed CS chapters, contrast similar mechanisms, and drill rapid recall.',
    expectations: [
      'Connect related architectural trade-offs',
      'Switch cleanly across mixed CS subjects',
      'Distinguish closely related concepts under time bounds',
    ],
    targetKeywords: [6, 10],
    hintLevel: 'none',
    timePressureNote: 'Moderate 45s–75s rapid retrieval windows',
  },
  {
    id: 4,
    name: 'Exam Pressure',
    levelRange: [31, 40],
    summary: 'Respond to unfamiliar exam phrasing and long-form prompts under strict countdown timers.',
    expectations: [
      'Decode non-standard examination question stems',
      'Write complete 5-mark and 10-mark answers before expiry',
      'Maintain structural discipline across rapid subject switches',
    ],
    targetKeywords: [7, 10],
    hintLevel: 'none',
    timePressureNote: 'Strict exam countdowns with zero structural hints',
  },
  {
    id: 5,
    name: 'Elite Recall',
    levelRange: [41, 50],
    summary: 'Master-level synthesis combining formulas, ASCII architecture diagrams, edge cases, and multi-mark papers.',
    expectations: [
      'Reproduce full diagrams, invariants, and Big-O formulas',
      'Sustain 85%+ accuracy on mixed-topic exam papers',
      'Demonstrate durable 7-day and 14-day retention',
    ],
    targetKeywords: [8, 10],
    hintLevel: 'none',
    timePressureNote: 'Full realistic university examination conditions',
  },
];

export const GAME_MODES: ModeDefinition[] = [
  {
    id: 'blind',
    code: 'Mode A',
    title: 'Blind Recall',
    subtitle: 'Unassisted retrieval from blank slate',
    description:
      'Read the prompt with notes and choices hidden. Write everything you remember, then inspect matched keywords and confirm paraphrased concepts.',
    unlockLevel: 1,
    unlockStage: 1,
    cognitiveFocus: 'Independent free recall',
  },
  {
    id: 'keyword',
    code: 'Mode B',
    title: 'Keyword Recall',
    subtitle: 'Precision terminology extraction',
    description:
      'Retrieve 5–10 essential technical keywords and invariants from memory. Required keyword depth scales smoothly with your level.',
    unlockLevel: 4,
    unlockStage: 1,
    cognitiveFocus: 'Concept & invariant indexing',
  },
  {
    id: 'reconstruction',
    code: 'Mode C',
    title: 'Answer Reconstruction',
    subtitle: '7-part exam structure builder',
    description:
      'Rebuild answers across Definition, Explanation, Features, Working Steps, Advantages, Applications, and Diagram/Formula as scaffolds fade.',
    unlockLevel: 11,
    unlockStage: 2,
    cognitiveFocus: 'Structured answer organization',
  },
  {
    id: 'delayed',
    code: 'Mode F',
    title: 'Delayed Recall',
    subtitle: 'Spaced retention (1d · 3d · 7d · 14d)',
    description:
      'Re-test concepts after expanding delays. Forgotten items return immediately to remediation while durable memories space out.',
    unlockLevel: 16,
    unlockStage: 2,
    cognitiveFocus: 'Long-term exam durability',
  },
  {
    id: 'rapid',
    code: 'Mode D',
    title: 'Rapid Recall',
    subtitle: 'Timed mixed-chapter sprint',
    description:
      'Short free-text retrieval windows across randomized CS chapters. Builds fast memory access without multiple-choice crutches.',
    unlockLevel: 21,
    unlockStage: 3,
    cognitiveFocus: 'Retrieval fluency under pressure',
  },
  {
    id: 'exam',
    code: 'Mode E',
    title: 'Exam Simulation',
    subtitle: 'Multi-mark university paper',
    description:
      'Complete a timed paper combining 2-mark, 5-mark, and 10-mark questions. Scored on correctness, completeness, structure, and pacing.',
    unlockLevel: 31,
    unlockStage: 4,
    cognitiveFocus: 'Full examination endurance',
  },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-retrieval',
    title: 'Closed-Book Initiate',
    criteria: 'Complete your first unassisted recall session',
    category: 'milestone',
  },
  {
    id: 'precision-scholar',
    title: 'Precision Scholar',
    criteria: 'Score 90%+ composite recall on a 5-mark or 10-mark prompt',
    category: 'accuracy',
  },
  {
    id: 'keyword-architect',
    title: 'Terminology Architect',
    criteria: 'Unlock Keyword Recall and hit 8/8 keywords in a single round',
    category: 'accuracy',
  },
  {
    id: 'structure-master',
    title: 'Seven-Part Builder',
    criteria: 'Complete Answer Reconstruction with 85%+ structural completeness',
    category: 'milestone',
  },
  {
    id: 'streak-3',
    title: 'Three-Day Cadence',
    criteria: 'Maintain a 3-day active recall streak',
    category: 'retention',
  },
  {
    id: 'retention-guardian',
    title: 'Spaced Retention Proof',
    criteria: 'Pass a Delayed Recall check at 3-day or higher interval',
    category: 'retention',
  },
  {
    id: 'exam-survivor',
    title: 'Exam Hall Ready',
    criteria: 'Finish a full timed Exam Simulation with 75%+ accuracy',
    category: 'milestone',
  },
  {
    id: 'note-author',
    title: 'Curriculum Author',
    criteria: 'Add custom lecture notes or manual Q&A cards to your deck',
    category: 'authoring',
  },
];

export const BUILTIN_CS_QUESTIONS: QuestionItem[] = [
  {
    id: 'db-norm-01',
    subject: 'Database Systems',
    chapter: 'Relational Design & Normalization',
    marks: 10,
    difficultyTier: 1,
    prompt: 'Explain Database Normalization and distinguish between 1NF, 2NF, 3NF, and BCNF.',
    examAltPrompt:
      'Why do unnormalized relational schemas suffer from update anomalies, and how do progressive normal forms eliminate functional dependency defects up to BCNF?',
    modelAnswer:
      'Database Normalization is a systematic process of organizing relational tables to minimize data redundancy and eliminate insertion, update, and deletion anomalies. First Normal Form (1NF) enforces atomic column values with no repeating groups. Second Normal Form (2NF) requires 1NF and removes partial dependencies so non-prime attributes depend on the full candidate key. Third Normal Form (3NF) removes transitive dependencies between non-key attributes. Boyce-Codd Normal Form (BCNF) strengthens 3NF by requiring every non-trivial functional dependency X -> Y to have X as a superkey.',
    keywords: [
      { term: 'redundancy', synonyms: ['duplicate data', 'duplication'], weight: 1, hint: 'Repeated storage cost' },
      { term: 'anomalies', synonyms: ['insertion anomaly', 'update anomaly', 'deletion anomaly'], weight: 1.5, hint: 'Write/delete hazards' },
      { term: '1NF', synonyms: ['first normal form', 'atomic'], weight: 1.2, hint: 'Indivisible attributes' },
      { term: '2NF', synonyms: ['second normal form', 'partial dependency'], weight: 1.4, hint: 'Composite key dependency rule' },
      { term: '3NF', synonyms: ['third normal form', 'transitive dependency'], weight: 1.4, hint: 'Indirect non-key dependency' },
      { term: 'BCNF', synonyms: ['boyce-codd', 'superkey'], weight: 1.5, hint: 'Strict determinant rule' },
      { term: 'functional dependency', synonyms: ['determinant', 'X -> Y'], weight: 1.3, hint: 'Attribute determination relationship' },
      { term: 'lossless join', synonyms: ['dependency preservation', 'decomposition'], weight: 1.2, hint: 'Safe table splitting property' },
    ],
    structure: {
      definition:
        'Database Normalization is a formal schema-design technique that decomposes relational tables to reduce redundancy and prevent insertion, update, and deletion anomalies.',
      explanation:
        'Unnormalized tables mix multiple entity facts into a single relation, forcing repeated attributes and creating inconsistent state when only one row is modified or deleted.',
      features: [
        '1NF guarantees atomic domains and unique rows with no repeating groups',
        '2NF eliminates partial functional dependencies on subsets of composite candidate keys',
        '3NF eliminates transitive dependencies among non-prime attributes',
        'BCNF mandates that the determinant of every non-trivial functional dependency is a superkey',
      ],
      workingSteps: [
        'Identify candidate keys and all functional dependencies (X -> Y)',
        'Flatten repeating groups to satisfy 1NF atomicity',
        'Decompose attributes dependent on part of a composite key into separate relations (2NF)',
        'Extract transitively dependent attributes into referenced lookup tables (3NF)',
        'Verify every determinant is a superkey; decompose if violated while preserving lossless joins (BCNF)',
      ],
      advantages: [
        'Eliminates insertion, update, and deletion anomalies',
        'Reduces storage bloat and enforces referential integrity',
        'Makes schema evolution predictable across services',
      ],
      applications: [
        'OLTP financial ledgers, order management, and inventory systems',
        'Relational schema refactoring during backend domain modeling',
      ],
      diagramOrFormula: '1NF (Atomic) -> 2NF (No Partial FD) -> 3NF (No Transitive FD) -> BCNF (Determinant = Superkey)',
    },
    keyTakeaway: 'Normalization trades join simplicity for write integrity by isolating each fact to a single canonical key.',
    source: 'builtin',
    createdAt: 1700000000001,
  },
  {
    id: 'db-acid-02',
    subject: 'Database Systems',
    chapter: 'Transactions & Concurrency Control',
    marks: 5,
    difficultyTier: 1,
    prompt: 'Define ACID properties in database transactions and explain how they preserve consistency under concurrent load.',
    examAltPrompt:
      'How does a relational DBMS guarantee transaction safety across concurrent clients and sudden power loss?',
    modelAnswer:
      'ACID stands for Atomicity, Consistency, Isolation, and Durability. Atomicity ensures a transaction executes all-or-nothing using undo logs. Consistency guarantees valid state transitions adhering to schema constraints. Isolation prevents concurrent transactions from observing intermediate uncommitted state via locking or MVCC, avoiding dirty, non-repeatable, and phantom reads. Durability persists committed changes to non-volatile storage using Write-Ahead Logging (WAL).',
    keywords: [
      { term: 'atomicity', synonyms: ['all or nothing', 'rollback'], weight: 1.5, hint: 'A in ACID' },
      { term: 'consistency', synonyms: ['constraints', 'invariants'], weight: 1.3, hint: 'C in ACID' },
      { term: 'isolation', synonyms: ['concurrency', 'mvcc', 'serializability'], weight: 1.5, hint: 'I in ACID' },
      { term: 'durability', synonyms: ['non-volatile', 'persistent'], weight: 1.3, hint: 'D in ACID' },
      { term: 'write-ahead log', synonyms: ['wal', 'redo log', 'undo log'], weight: 1.4, hint: 'Crash recovery mechanism' },
      { term: 'dirty read', synonyms: ['phantom read', 'non-repeatable'], weight: 1.2, hint: 'Concurrency anomaly' },
    ],
    structure: {
      definition:
        'ACID is a set of four transactional guarantees—Atomicity, Consistency, Isolation, and Durability—that ensure reliable database state transitions.',
      explanation:
        'Without ACID guarantees, interleaved writes and mid-flight crashes leave partial mutations, broken foreign keys, and lost commits.',
      features: [
        'Atomicity: commits all operations or rolls back completely',
        'Consistency: preserves integrity constraints, triggers, and invariants',
        'Isolation: shields concurrent readers/writers via isolation levels',
        'Durability: survives process crashes once COMMIT returns',
      ],
      workingSteps: [
        'Begin transaction and record before-images in an undo buffer',
        'Acquire row locks or snapshot versions (MVCC) for read/write isolation',
        'Flush transaction redo records to Write-Ahead Log (WAL) on disk',
        'Commit atomically and release locks; replay WAL if crash occurs',
      ],
      advantages: [
        'Prevents race conditions in banking, booking, and inventory',
        'Simplifies application error recovery via transactional rollback',
      ],
      applications: [
        'Payment transfers, double-entry accounting, and seat reservation systems',
      ],
      diagramOrFormula: 'BEGIN -> [Undo/WAL Log + MVCC/Locks] -> COMMIT (fsync WAL) | ABORT (Rollback)',
    },
    keyTakeaway: 'WAL powers Atomicity and Durability, while locks or MVCC snapshots enforce Isolation.',
    source: 'builtin',
    createdAt: 1700000000002,
  },
  {
    id: 'db-btree-03',
    subject: 'Database Systems',
    chapter: 'Storage & Indexing',
    marks: 5,
    difficultyTier: 2,
    prompt: 'Compare B+ Tree indexes and Hash indexes in relational databases.',
    examAltPrompt:
      'Why do SQL engines default to B+ Trees over hash tables for primary and secondary indexes?',
    modelAnswer:
      'A B+ Tree is a self-balancing m-ary search tree where internal nodes store routing keys and all data pointers reside in doubly-linked leaf nodes, supporting O(log n) equality lookups and fast range scans. A Hash index maps keys via a hash function into buckets for O(1) average equality lookup, but cannot accelerate range queries, prefix matching, or ORDER BY sorting.',
    keywords: [
      { term: 'B+ tree', synonyms: ['balanced tree', 'm-ary'], weight: 1.4, hint: 'Self-balancing disk structure' },
      { term: 'leaf nodes', synonyms: ['linked leaves', 'doubly linked'], weight: 1.4, hint: 'Where sorted records live' },
      { term: 'range query', synonyms: ['range scan', 'between', 'order by'], weight: 1.5, hint: 'Inequality lookup advantage' },
      { term: 'O(log n)', synonyms: ['logarithmic'], weight: 1.2, hint: 'Tree lookup complexity' },
      { term: 'O(1)', synonyms: ['constant time', 'bucket'], weight: 1.2, hint: 'Hash lookup complexity' },
      { term: 'hash collision', synonyms: ['hash function', 'buckets'], weight: 1.1, hint: 'Mapping conflict' },
    ],
    structure: {
      definition:
        'B+ Trees are balanced disk-oriented search trees with linked leaf nodes, whereas Hash indexes map keys directly to storage buckets using a hash function.',
      explanation:
        'High branching factor in B+ Trees keeps tree height shallow (3–4 disk pages for millions of rows), while linked leaves allow sequential scanning without re-traversing the root.',
      features: [
        'B+ Tree keeps internal nodes small so fan-out is high',
        'All record pointers reside in sorted, linked B+ Tree leaves',
        'Hash indexes offer O(1) point lookups with zero sort order',
      ],
      workingSteps: [
        'Traverse root-to-leaf using binary search within each B+ Tree node',
        'Follow sibling leaf pointers to satisfy BETWEEN, >, or ORDER BY queries',
        'In Hash indexing, compute h(k) mod B and probe bucket chain for exact key match',
      ],
      advantages: [
        'B+ Tree supports equality, prefix LIKE, min/max, and range predicates',
        'Hash index minimizes CPU work for pure equality key-value lookups',
      ],
      applications: [
        'PostgreSQL/InnoDB primary & composite indexes (B+ Tree)',
        'In-memory join hash tables and Redis key-value dictionaries (Hash)',
      ],
      diagramOrFormula: 'B+ Tree: [Internal Keys] -> [Leaf1] <-> [Leaf2] <-> [Leaf3] | Search: O(log_B N)',
    },
    keyTakeaway: 'B+ Trees win general SQL workloads because linked sorted leaves handle range scans in addition to point lookups.',
    source: 'builtin',
    createdAt: 1700000000003,
  },
  {
    id: 'os-proc-04',
    subject: 'Operating Systems',
    chapter: 'Process Management',
    marks: 5,
    difficultyTier: 1,
    prompt: 'Contrast a Process and a Thread, and explain what happens during a Context Switch.',
    examAltPrompt:
      'Why is switching between threads of the same process substantially cheaper than switching between two independent processes?',
    modelAnswer:
      'A Process is an isolated execution unit with its own virtual address space, file descriptors, and Process Control Block (PCB). A Thread is the smallest schedulable execution path within a process; peer threads share heap, code, and open files while keeping private stacks and registers. A Context Switch saves CPU registers and program counter of the outgoing unit and restores the incoming one; switching processes also requires swapping page tables and flushing or invalidating TLB entries.',
    keywords: [
      { term: 'address space', synonyms: ['virtual memory', 'isolated memory'], weight: 1.4, hint: 'Memory boundary' },
      { term: 'PCB', synonyms: ['process control block', 'TCB'], weight: 1.3, hint: 'Kernel bookkeeping struct' },
      { term: 'shared heap', synonyms: ['shared memory', 'code segment'], weight: 1.3, hint: 'What threads share' },
      { term: 'private stack', synonyms: ['registers', 'program counter'], weight: 1.4, hint: 'Per-thread state' },
      { term: 'context switch', synonyms: ['save state', 'restore'], weight: 1.3, hint: 'Scheduler handoff' },
      { term: 'TLB', synonyms: ['page table', 'translation lookaside buffer'], weight: 1.5, hint: 'Hardware cache hit on process switch' },
    ],
    structure: {
      definition:
        'A Process is an independent OS-isolated program instance, whereas a Thread is a lightweight execution stream sharing its parent process memory.',
      explanation:
        'Because threads share virtual address mappings, switching threads avoids changing the active page table directory and preserves warm TLB translations.',
      features: [
        'Processes provide fault and memory isolation via separate page tables',
        'Threads share heap, global variables, and file descriptors',
        'Each thread retains its own stack, stack pointer, registers, and program counter',
      ],
      workingSteps: [
        'Timer interrupt or blocking syscall traps CPU into kernel mode',
        'Save outgoing thread/process registers, PC, and flags into PCB/TCB',
        'If switching processes, load new CR3/page-table base and handle TLB/ASID',
        'Restore incoming registers and return from trap to user mode',
      ],
      advantages: [
        'Threads enable low-overhead concurrency and shared-memory communication',
        'Processes contain crashes so one faulty service cannot corrupt another',
      ],
      applications: [
        'Multi-process browser tab isolation (Chrome)',
        'Thread pools in high-throughput HTTP servers and database engines',
      ],
      diagramOrFormula: 'Process = [Address Space + Files + PCB] + Thread1(Stack, Regs) + Thread2(Stack, Regs)',
    },
    keyTakeaway: 'Process switches incur page-table and TLB overhead; thread switches only swap registers and stack pointers.',
    source: 'builtin',
    createdAt: 1700000000004,
  },
  {
    id: 'os-vmem-05',
    subject: 'Operating Systems',
    chapter: 'Memory Management',
    marks: 10,
    difficultyTier: 2,
    prompt: 'Explain Virtual Memory, Paging, Page Faults, and Thrashing.',
    examAltPrompt:
      'Describe how the MMU translates virtual addresses via page tables, what occurs during a page fault, and how working-set exhaustion leads to thrashing.',
    modelAnswer:
      'Virtual Memory gives each process the illusion of a large, contiguous private address space decoupled from physical RAM. Fixed-size Virtual Pages map to physical Frames via Page Tables cached in the TLB. Accessing a valid-bit=0 page triggers a Page Fault trap to the OS, which loads the page from backing store, updates the page table, and restarts the instruction. Thrashing occurs when active working sets exceed physical frames, causing constant page swapping and collapsing CPU utilization.',
    keywords: [
      { term: 'page table', synonyms: ['virtual page', 'frame'], weight: 1.4, hint: 'Address translation map' },
      { term: 'MMU', synonyms: ['memory management unit'], weight: 1.2, hint: 'Translation hardware' },
      { term: 'TLB', synonyms: ['translation lookaside buffer'], weight: 1.3, hint: 'Fast page-entry cache' },
      { term: 'page fault', synonyms: ['valid bit', 'trap'], weight: 1.5, hint: 'Missing-page exception' },
      { term: 'LRU', synonyms: ['replacement policy', 'clock algorithm'], weight: 1.2, hint: 'Eviction strategy' },
      { term: 'thrashing', synonyms: ['swapping', 'disk I/O'], weight: 1.5, hint: 'Pathological paging collapse' },
      { term: 'working set', synonyms: ['locality'], weight: 1.3, hint: 'Active memory footprint' },
    ],
    structure: {
      definition:
        'Virtual Memory is an OS and hardware abstraction that maps per-process virtual addresses to non-contiguous physical RAM frames and secondary storage.',
      explanation:
        'By splitting memory into fixed-size pages (typically 4 KB), the OS avoids external fragmentation and runs programs larger than installed RAM.',
      features: [
        'Process isolation via independent page tables',
        'Demand paging loads pages lazily on first access',
        'TLB caches recent virtual-to-physical translations in hardware',
      ],
      workingSteps: [
        'CPU issues virtual address split into Virtual Page Number (VPN) and Offset',
        'MMU checks TLB; on miss, walks page table in RAM',
        'If valid bit is 0, hardware raises Page Fault trap to OS kernel',
        'OS selects a victim frame (LRU/Clock), writes back if dirty, loads page from disk, updates PTE, and retries instruction',
      ],
      advantages: [
        'Prevents processes from overwriting each other’s memory',
        'Supports shared libraries via copy-on-write and memory-mapped files',
      ],
      applications: [
        'Modern POSIX/Windows process isolation, mmap() file I/O, and container memory limits',
      ],
      diagramOrFormula: 'VA = [VPN | Offset] --(TLB / Page Table)--> PA = [PFN | Offset]',
    },
    keyTakeaway: 'When total working sets exceed physical RAM frames, page faults cascade into thrashing.',
    source: 'builtin',
    createdAt: 1700000000005,
  },
  {
    id: 'os-deadlock-06',
    subject: 'Operating Systems',
    chapter: 'Synchronization & Deadlocks',
    marks: 5,
    difficultyTier: 2,
    prompt: 'State the four Coffman conditions for Deadlock and describe prevention or avoidance strategies.',
    examAltPrompt:
      'What four conditions must hold simultaneously for a system deadlock, and how does Banker’s Algorithm avoid unsafe states?',
    modelAnswer:
      'Deadlock requires four Coffman conditions simultaneously: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Prevention breaks at least one condition structurally—most commonly Circular Wait via strict global lock ordering. Avoidance uses resource-allocation inspection such as Banker’s Algorithm to grant requests only when a safe execution sequence remains.',
    keywords: [
      { term: 'mutual exclusion', synonyms: ['exclusive'], weight: 1.4, hint: 'Non-shareable resource' },
      { term: 'hold and wait', synonyms: ['holding'], weight: 1.4, hint: 'Retaining while requesting' },
      { term: 'no preemption', synonyms: ['non-preemptive'], weight: 1.4, hint: 'Cannot forcibly take lock' },
      { term: 'circular wait', synonyms: ['cycle', 'lock ordering'], weight: 1.5, hint: 'Closed dependency loop' },
      { term: 'safe state', synonyms: ['banker', 'safe sequence'], weight: 1.3, hint: 'Avoidance check' },
    ],
    structure: {
      definition:
        'A deadlock is a permanent blocking state where a set of processes each wait for resources held by other processes in the same set.',
      explanation:
        'All four Coffman conditions are necessary together; breaking even one guarantees deadlock cannot occur.',
      features: [
        'Mutual Exclusion: resource held by one process at a time',
        'Hold and Wait: holding allocated resources while waiting for more',
        'No Preemption: resources released only voluntarily',
        'Circular Wait: cycle in the resource allocation graph',
      ],
      workingSteps: [
        'Check resource allocation graph for cycles (single-instance) or run safety check (multi-instance)',
        'For prevention, assign total numerical order to locks and acquire strictly ascending',
        'For Banker’s Algorithm, simulate granting request and verify Need <= Available for a safe sequence',
      ],
      advantages: [
        'Lock ordering eliminates deadlocks with zero runtime tracking overhead',
        'Detection + recovery allows optimistic concurrency when deadlocks are rare',
      ],
      applications: [
        'Kernel mutex hierarchies, database lock managers, and distributed transaction coordinators',
      ],
      diagramOrFormula: 'Deadlock <=> Mutual Exclusion AND Hold&Wait AND NoPreemption AND CircularWait',
    },
    keyTakeaway: 'Ordering locks globally breaks Circular Wait—the easiest Coffman condition to eliminate in practice.',
    source: 'builtin',
    createdAt: 1700000000006,
  },
  {
    id: 'dsa-hash-07',
    subject: 'Data Structures & Algorithms',
    chapter: 'Hashing & Dictionaries',
    marks: 5,
    difficultyTier: 1,
    prompt: 'Explain how Hash Tables achieve O(1) average lookup and compare Separate Chaining vs Open Addressing.',
    examAltPrompt:
      'Analyze collision resolution strategies in hash tables, including load factor impact and cache locality trade-offs.',
    modelAnswer:
      'A Hash Table maps arbitrary keys to array indices using a deterministic hash function h(k) mod m, yielding O(1) expected insert, search, and delete when load factor alpha = n/m is bounded. Separate Chaining stores colliding keys in per-bucket linked lists or dynamic arrays. Open Addressing keeps all entries inside the main array via probing sequences (linear, quadratic, or double hashing), improving CPU cache locality at the cost of clustering and sensitive load factors.',
    keywords: [
      { term: 'hash function', synonyms: ['deterministic', 'mod'], weight: 1.3, hint: 'Key-to-index mapper' },
      { term: 'collision', synonyms: ['collide'], weight: 1.4, hint: 'Two keys, same slot' },
      { term: 'separate chaining', synonyms: ['chaining', 'linked list'], weight: 1.5, hint: 'External bucket structure' },
      { term: 'open addressing', synonyms: ['linear probing', 'double hashing'], weight: 1.5, hint: 'In-table probing' },
      { term: 'load factor', synonyms: ['alpha', 'rehash', 'resize'], weight: 1.4, hint: 'Ratio n/m triggering resize' },
      { term: 'cache locality', synonyms: ['clustering', 'tombstone'], weight: 1.2, hint: 'Hardware memory trade-off' },
    ],
    structure: {
      definition:
        'A Hash Table is an associative data structure that maps keys to array slots using a hash function for O(1) expected-time operations.',
      explanation:
        'Because the key universe exceeds table capacity, collisions are inevitable (Pigeonhole Principle) and require deterministic resolution plus periodic rehashing.',
      features: [
        'O(1) expected lookup, O(n) worst-case under adversarial collisions',
        'Separate Chaining tolerates load factors > 1.0 gracefully',
        'Open Addressing stores entries contiguously for better cache performance',
      ],
      workingSteps: [
        'Compute index = h(key) mod capacity',
        'On collision in Chaining, append/search the bucket chain',
        'On collision in Open Addressing, advance along probe sequence (e.g. (h(k) + i) mod m) until empty slot or match',
        'Double capacity and rehash all live entries when load factor exceeds threshold (~0.7)',
      ],
      advantages: [
        'Constant-time average dictionary lookups outperforming O(log n) trees',
        'SwissTable / flat open-addressing tables minimize pointer chasing',
      ],
      applications: [
        'Compiler symbol tables, in-memory caches, deduplication sets, and database hash joins',
      ],
      diagramOrFormula: 'Load Factor alpha = n / m  |  Linear Probe: h(k, i) = (h(k) + i) mod m',
    },
    keyTakeaway: 'Bounding load factor via rehashing preserves O(1) expected operations across both chaining and probing.',
    source: 'builtin',
    createdAt: 1700000000007,
  },
  {
    id: 'dsa-dijkstra-08',
    subject: 'Data Structures & Algorithms',
    chapter: 'Graph Algorithms',
    marks: 5,
    difficultyTier: 2,
    prompt: 'Explain Dijkstra’s Shortest Path Algorithm, its priority queue implementation, and why negative weights break it.',
    examAltPrompt:
      'Trace how Dijkstra’s greedy relaxation invariant guarantees shortest paths on non-negative graphs and construct a counterexample with negative edges.',
    modelAnswer:
      'Dijkstra’s algorithm computes single-source shortest paths on graphs with non-negative edge weights. Using a min-priority queue keyed by tentative distance dist[v], it repeatedly extracts the unvisited vertex u with minimum dist[u], marks it finalized, and relaxes outgoing edges (u, v). With a binary heap, complexity is O((V + E) log V). Negative edges violate the greedy invariant because a later path through a negative edge could reduce an already-finalized vertex’s distance—requiring Bellman-Ford instead.',
    keywords: [
      { term: 'single-source', synonyms: ['shortest path'], weight: 1.2, hint: 'Problem scope' },
      { term: 'non-negative', synonyms: ['positive weights', 'negative edge'], weight: 1.5, hint: 'Mandatory weight constraint' },
      { term: 'priority queue', synonyms: ['min-heap', 'binary heap'], weight: 1.4, hint: 'Vertex selection structure' },
      { term: 'relaxation', synonyms: ['relax', 'dist[u] + w'], weight: 1.5, hint: 'Distance update step' },
      { term: 'greedy', synonyms: ['finalized', 'invariant'], weight: 1.3, hint: 'Why popped vertex is optimal' },
      { term: 'O((V + E) log V)', synonyms: ['E log V', 'bellman-ford'], weight: 1.2, hint: 'Complexity or negative fallback' },
    ],
    structure: {
      definition:
        'Dijkstra’s Algorithm is a greedy graph algorithm that finds minimum-cost paths from a source vertex to all reachable vertices in non-negative weighted graphs.',
      explanation:
        'Because all remaining unvisited edges have weight >= 0, no future path can undercut the smallest tentative vertex currently at the front of the min-heap.',
      features: [
        'Greedy finalization of the minimum tentative distance vertex',
        'Edge relaxation updates dist[v] = min(dist[v], dist[u] + w(u, v))',
        'Fails on negative edge weights; use Bellman-Ford O(VE) instead',
      ],
      workingSteps: [
        'Initialize dist[source] = 0, all other dist[v] = infinity; push (0, source) to min-heap',
        'Pop vertex u with minimum distance; skip stale heap entries',
        'For each neighbor v of u, relax edge if dist[u] + w(u, v) < dist[v] and push updated distance',
        'Repeat until priority queue is empty',
      ],
      advantages: [
        'Substantially faster than Bellman-Ford on sparse non-negative graphs',
        'Easily adapted into A* search by adding an admissible heuristic h(v)',
      ],
      applications: [
        'OSPF network routing protocols, GPS road navigation, and dependency latency analysis',
      ],
      diagramOrFormula: 'Relax(u, v): if dist[u] + w(u,v) < dist[v] => dist[v] = dist[u] + w(u,v) | Time: O((V+E) log V)',
    },
    keyTakeaway: 'Non-negative weights ensure a popped vertex can never be improved later—that single assumption fails with negative edges.',
    source: 'builtin',
    createdAt: 1700000000008,
  },
  {
    id: 'dsa-dp-09',
    subject: 'Data Structures & Algorithms',
    chapter: 'Algorithm Design Paradigms',
    marks: 5,
    difficultyTier: 2,
    prompt: 'Compare Dynamic Programming and Greedy Algorithms, stating the key structural properties of DP.',
    examAltPrompt:
      'When must an optimization problem be solved with Dynamic Programming rather than a Greedy choice, and how do memoization and tabulation differ?',
    modelAnswer:
      'Dynamic Programming solves problems exhibiting Optimal Substructure and Overlapping Subproblems by storing subproblem solutions rather than recomputing them. Greedy Algorithms also require optimal substructure plus the Greedy Choice Property—making a locally optimal decision without revisiting choices. DP explores all relevant transitions via top-down Memoization or bottom-up Tabulation, guaranteeing global optimality where greedy heuristics fail (such as 0/1 Knapsack).',
    keywords: [
      { term: 'optimal substructure', synonyms: ['subproblem'], weight: 1.5, hint: 'Shared requirement' },
      { term: 'overlapping subproblems', synonyms: ['recomputation', 'cache'], weight: 1.5, hint: 'Why DP caches results' },
      { term: 'greedy choice', synonyms: ['locally optimal'], weight: 1.4, hint: 'Unique greedy requirement' },
      { term: 'memoization', synonyms: ['top-down'], weight: 1.3, hint: 'Recursive caching' },
      { term: 'tabulation', synonyms: ['bottom-up', 'dp table'], weight: 1.3, hint: 'Iterative table filling' },
      { term: '0/1 knapsack', synonyms: ['coin change'], weight: 1.1, hint: 'Classic DP example' },
    ],
    structure: {
      definition:
        'Dynamic Programming is an optimization paradigm that decomposes problems into overlapping subproblems and caches results, whereas Greedy commits to one local optimum per step.',
      explanation:
        'Greedy avoids state tables by proving a single local rule is globally safe; when choices interact across items (like indivisible 0/1 Knapsack weights), DP is required.',
      features: [
        'Optimal Substructure: global optimum builds from optimal sub-solutions',
        'Overlapping Subproblems: recursive tree revisits identical states',
        'Memoization computes lazily top-down; Tabulation iterates bottom-up with O(1) stack overhead',
      ],
      workingSteps: [
        'Define DP state parameters cleanly (e.g., dp[i][w])',
        'Derive recurrence relation linking current state to smaller states',
        'Specify base cases and topological evaluation order',
        'Optionally compress table dimensions when only previous row is needed',
      ],
      advantages: [
        'Reduces exponential O(2^n) brute force to polynomial time',
        'Guarantees exact global optima for combinatorial optimization',
      ],
      applications: [
        'Sequence alignment (edit distance), shortest paths (Floyd-Warshall), and compiler instruction scheduling',
      ],
      diagramOrFormula: 'DP = Optimal Substructure + Overlapping Subproblems | Memoization (Top-Down) vs Tabulation (Bottom-Up)',
    },
    keyTakeaway: 'Both need optimal substructure, but DP solves overlapping coupled choices while Greedy requires an uncontested local choice.',
    source: 'builtin',
    createdAt: 1700000000009,
  },
  {
    id: 'net-tcp-10',
    subject: 'Computer Networks',
    chapter: 'Transport Layer',
    marks: 10,
    difficultyTier: 2,
    prompt: 'Explain the TCP 3-Way Handshake, Flow Control, and Congestion Control.',
    examAltPrompt:
      'Distinguish receiver-driven Flow Control (rwnd) from network-driven Congestion Control (cwnd) in TCP after connection setup.',
    modelAnswer:
      'TCP establishes reliable full-duplex connections via a 3-Way Handshake: Client sends SYN(seq=x), Server replies SYN-ACK(seq=y, ack=x+1), and Client confirms ACK(ack=y+1) to synchronize sequence numbers. Flow Control uses the receiver’s advertised window (rwnd) so a fast sender does not overflow the receiver buffer. Congestion Control limits inflight bytes via Congestion Window (cwnd) using Slow Start, Congestion Avoidance (AIMD), and Fast Retransmit/Recovery so routers are not overwhelmed.',
    keywords: [
      { term: 'SYN', synonyms: ['SYN-ACK', '3-way handshake'], weight: 1.5, hint: 'Handshake control flags' },
      { term: 'sequence number', synonyms: ['ISN', 'ACK'], weight: 1.3, hint: 'Byte stream numbering' },
      { term: 'flow control', synonyms: ['rwnd', 'receive window'], weight: 1.4, hint: 'Protects receiver buffer' },
      { term: 'congestion control', synonyms: ['cwnd', 'congestion window'], weight: 1.5, hint: 'Protects network routers' },
      { term: 'slow start', synonyms: ['AIMD', 'additive increase'], weight: 1.4, hint: 'Exponential then linear growth' },
      { term: 'fast retransmit', synonyms: ['triple duplicate ack'], weight: 1.2, hint: 'Loss recovery trigger' },
    ],
    structure: {
      definition:
        'TCP is a connection-oriented, reliable byte-stream transport protocol that coordinates setup via a 3-Way Handshake and regulates transmission via Flow and Congestion Control.',
      explanation:
        'Effective sending window is min(rwnd, cwnd), ensuring neither the destination socket buffer nor intermediate router queues overflow.',
      features: [
        '3-Way Handshake prevents stale duplicate segments from opening connections',
        'Flow Control adapts to receiver buffer capacity via rwnd header field',
        'Congestion Control probes bottleneck bandwidth via cwnd and AIMD',
      ],
      workingSteps: [
        'Client -> SYN(x); Server -> SYN(y)+ACK(x+1); Client -> ACK(y+1)',
        'Begin Slow Start: cwnd doubles every RTT up to ssthresh',
        'Enter Congestion Avoidance: increase cwnd linearly (+1 MSS per RTT)',
        'On 3 duplicate ACKs, trigger Fast Retransmit and halve cwnd; on timeout, reset cwnd to 1 MSS',
      ],
      advantages: [
        'Guarantees ordered, lossless delivery across unreliable IP networks',
        'Fairly shares bottleneck bandwidth among competing flows',
      ],
      applications: [
        'HTTP/1.1, HTTP/2, SSH, database wire protocols, and SMTP',
      ],
      diagramOrFormula: 'In-flight <= min(rwnd, cwnd) | Client --SYN--> Server --SYN-ACK--> Client --ACK--> Established',
    },
    keyTakeaway: 'rwnd protects the receiver; cwnd protects the network—TCP enforces min(rwnd, cwnd).',
    source: 'builtin',
    createdAt: 1700000000010,
  },
  {
    id: 'net-https-11',
    subject: 'Computer Networks',
    chapter: 'Network Security & Web Protocols',
    marks: 5,
    difficultyTier: 3,
    prompt: 'Explain how HTTPS combines Asymmetric and Symmetric cryptography during a TLS Handshake.',
    examAltPrompt:
      'Why does TLS perform asymmetric operations only during connection setup before switching to symmetric encryption for HTTP payloads?',
    modelAnswer:
      'HTTPS runs HTTP inside TLS to ensure confidentiality, integrity, and server authentication. During the TLS Handshake, the server presents an X.509 certificate signed by a trusted Certificate Authority (CA). Asymmetric cryptography (ECDHE/RSA) authenticates the server and derives a shared ephemeral session key with Forward Secrecy. Bulk HTTP data then uses fast symmetric AEAD ciphers (AES-GCM or ChaCha20-Poly1305) for low CPU overhead.',
    keywords: [
      { term: 'certificate', synonyms: ['X.509', 'certificate authority', 'CA'], weight: 1.4, hint: 'Identity verification chain' },
      { term: 'asymmetric', synonyms: ['public key', 'private key', 'ECDHE'], weight: 1.5, hint: 'Key exchange & signing' },
      { term: 'symmetric', synonyms: ['AES', 'session key', 'AEAD'], weight: 1.5, hint: 'Bulk payload cipher' },
      { term: 'forward secrecy', synonyms: ['ephemeral', 'Diffie-Hellman'], weight: 1.4, hint: 'Past sessions stay safe' },
      { term: 'integrity', synonyms: ['authentication', 'MAC', 'HMAC'], weight: 1.2, hint: 'Tamper detection' },
    ],
    structure: {
      definition:
        'HTTPS secures web traffic using TLS, combining asymmetric authentication/key-exchange with high-speed symmetric encryption.',
      explanation:
        'Asymmetric math is orders of magnitude slower than symmetric block/stream ciphers, so TLS uses it strictly to establish trust and agree on a shared session secret.',
      features: [
        'Confidentiality via symmetric AEAD encryption',
        'Authentication via CA-signed X.509 certificates',
        'Forward Secrecy in TLS 1.3 via ephemeral Diffie-Hellman (ECDHE)',
      ],
      workingSteps: [
        'ClientHello proposes TLS version, cipher suites, and ECDHE key share',
        'ServerHello sends chosen cipher, server key share, X.509 certificate, and signature',
        'Client verifies CA signature chain and computes shared symmetric session keys',
        'Both sides switch to encrypted AEAD records for HTTP requests and responses',
      ],
      advantages: [
        'Stops passive eavesdropping and active man-in-the-middle tampering',
        'TLS 1.3 completes handshake in 1-RTT for lower latency',
      ],
      applications: [
        'All authenticated web apps, REST/GraphQL APIs, OAuth flows, and payment checkouts',
      ],
      diagramOrFormula: 'ClientHello -> ServerHello + Cert(CA) + ECDHE -> Shared Session Key -> AES-GCM/ChaCha20',
    },
    keyTakeaway: 'Asymmetric crypto establishes identity and shared keys; symmetric AEAD encrypts the actual data stream.',
    source: 'builtin',
    createdAt: 1700000000011,
  },
  {
    id: 'se-solid-12',
    subject: 'Software Engineering',
    chapter: 'Object-Oriented Design',
    marks: 10,
    difficultyTier: 2,
    prompt: 'Explain all five SOLID principles of maintainable software design with concrete engineering impact.',
    examAltPrompt:
      'How do the SOLID design principles reduce coupling and prevent regression risk in evolving object-oriented codebases?',
    modelAnswer:
      'SOLID comprises five design principles: Single Responsibility (SRP—one reason to change per module), Open/Closed (OCP—open for extension, closed for modification), Liskov Substitution (LSP—subtypes must honor base behavioral contracts), Interface Segregation (ISP—prefer small role-focused interfaces over fat interfaces), and Dependency Inversion (DIP—high-level policy depends on abstractions, not concrete low-level details).',
    keywords: [
      { term: 'Single Responsibility', synonyms: ['SRP', 'one reason to change'], weight: 1.4, hint: 'S in SOLID' },
      { term: 'Open/Closed', synonyms: ['OCP', 'extension', 'modification'], weight: 1.4, hint: 'O in SOLID' },
      { term: 'Liskov Substitution', synonyms: ['LSP', 'subtype'], weight: 1.4, hint: 'L in SOLID' },
      { term: 'Interface Segregation', synonyms: ['ISP', 'fat interface'], weight: 1.4, hint: 'I in SOLID' },
      { term: 'Dependency Inversion', synonyms: ['DIP', 'abstractions'], weight: 1.5, hint: 'D in SOLID' },
      { term: 'coupling', synonyms: ['cohesion', 'testability'], weight: 1.1, hint: 'Architectural payoff' },
    ],
    structure: {
      definition:
        'SOLID is a cohesive set of five object-oriented principles designed to make software modular, testable, and resilient to requirement changes.',
      explanation:
        'Together they separate business policy from volatile infrastructure details so changing a database or payment provider does not cascade through core logic.',
      features: [
        'SRP: isolates unrelated change drivers into separate cohesive units',
        'OCP: adds new behaviors via polymorphism/plugins instead of editing switch statements',
        'LSP: preserves behavioral invariants across inheritance hierarchies',
        'ISP: shields clients from unused method dependencies',
        'DIP: decouples high-level domain services from concrete drivers via interfaces',
      ],
      workingSteps: [
        'Split mixed I/O, formatting, and domain logic into dedicated classes (SRP)',
        'Introduce strategy/adapter interfaces where variants grow over time (OCP/DIP)',
        'Verify subtypes never strengthen preconditions or throw unexpected contract errors (LSP)',
        'Decompose bloated interfaces into narrow consumer-specific contracts (ISP)',
      ],
      advantages: [
        'Enables fast unit testing via mock/stub implementations',
        'Contains blast radius when adding features',
      ],
      applications: [
        'Clean/Hexagonal architecture, plugin SDKs, and multi-provider backend services',
      ],
      diagramOrFormula: 'High-Level Policy ---> [Interface / Abstraction] <--- Low-Level Adapter (DIP)',
    },
    keyTakeaway: 'SOLID prevents brittle ripple effects by aligning module boundaries around abstractions and reasons to change.',
    source: 'builtin',
    createdAt: 1700000000012,
  },
  {
    id: 'se-micro-13',
    subject: 'Software Architecture',
    chapter: 'System Architecture Trade-offs',
    marks: 10,
    difficultyTier: 3,
    prompt: 'Compare Modular Monolith and Microservices architectures across operational complexity, consistency, and scaling.',
    examAltPrompt:
      'Evaluate when a software organization should adopt a Modular Monolith versus decomposing into distributed Microservices.',
    modelAnswer:
      'A Modular Monolith deploys a single unified binary with strict internal domain boundaries, enjoying in-process function calls, single-database ACID transactions, and simple CI/CD. Microservices split bounded contexts into independently deployable network services with isolated databases. Microservices enable independent scaling, fault isolation, and team autonomy, but introduce network latency, distributed tracing, Saga eventual consistency, and DevOps overhead.',
    keywords: [
      { term: 'modular monolith', synonyms: ['monolith', 'single deployment'], weight: 1.4, hint: 'Unified runtime option' },
      { term: 'bounded context', synonyms: ['domain boundary', 'decoupled'], weight: 1.3, hint: 'Clean slice rule' },
      { term: 'independent scaling', synonyms: ['deploy independently', 'autonomy'], weight: 1.4, hint: 'Microservice strength' },
      { term: 'network latency', synonyms: ['RPC', 'partial failure'], weight: 1.4, hint: 'Cost of crossing process boundary' },
      { term: 'eventual consistency', synonyms: ['saga', 'distributed transaction'], weight: 1.5, hint: 'Cross-service data trade-off' },
      { term: 'observability', synonyms: ['distributed tracing', 'devops'], weight: 1.2, hint: 'Operational tax' },
    ],
    structure: {
      definition:
        'Modular Monoliths package cleanly separated domain modules into one deployable unit, whereas Microservices run each bounded context as an independent networked process.',
      explanation:
        'Moving from in-memory calls to network RPC converts compiler-checked contracts into failure-prone I/O requiring retries, timeouts, and distributed consistency patterns.',
      features: [
        'Monolith: ACID transactions, zero serialization overhead, single debugger',
        'Microservices: polyglot stacks, isolated scaling, independent release cadence',
        'Database-per-service prevents hidden schema coupling',
      ],
      workingSteps: [
        'Start with a Modular Monolith enforcing strict module interfaces',
        'Measure genuine scaling or team-velocity bottlenecks before splitting',
        'Extract bounded context with its own private schema and API contract',
        'Add circuit breakers, idempotency keys, Saga orchestration, and distributed tracing',
      ],
      advantages: [
        'Monolith maximizes early iteration speed and transactional simplicity',
        'Microservices let large orgs scale hot paths and release teams independently',
      ],
      applications: [
        'Early-stage SaaS platforms (Modular Monolith) vs high-scale multi-team platforms (Microservices)',
      ],
      diagramOrFormula: 'Monolith: [ModA <-> ModB] -> Single ACID DB | Microservices: [SvcA -> DB_A] --Async/Saga--> [SvcB -> DB_B]',
    },
    keyTakeaway: 'Never pay the distributed-systems tax of microservices until organizational scale or asymmetric load demands it.',
    source: 'builtin',
    createdAt: 1700000000013,
  },
  {
    id: 'dist-cap-14',
    subject: 'Distributed Systems',
    chapter: 'Consistency & Replication',
    marks: 5,
    difficultyTier: 3,
    prompt: 'Explain the CAP Theorem and distinguish CP vs AP trade-offs during a Network Partition.',
    examAltPrompt:
      'Why is "pick any two of C, A, P" misleading in distributed databases, and how do CP and AP systems behave when nodes lose connectivity?',
    modelAnswer:
      'The CAP Theorem states that in a distributed data store, when a Network Partition (P) occurs, a system must choose between Consistency (C—linearizable reads returning the latest write or error) and Availability (A—every non-failing node returns a non-error response). Because partitions are unavoidable in real networks, systems are fundamentally CP (rejecting writes/reads on the minority side, like ZooKeeper/etcd) or AP (serving potentially stale replicas and reconciling later, like Dynamo/Cassandra).',
    keywords: [
      { term: 'consistency', synonyms: ['linearizability', 'latest write'], weight: 1.4, hint: 'C in CAP' },
      { term: 'availability', synonyms: ['non-error response'], weight: 1.4, hint: 'A in CAP' },
      { term: 'network partition', synonyms: ['partition tolerance', 'split brain'], weight: 1.5, hint: 'P in CAP' },
      { term: 'CP', synonyms: ['reject', 'quorum'], weight: 1.3, hint: 'Consistency over availability' },
      { term: 'AP', synonyms: ['eventual consistency', 'stale'], weight: 1.3, hint: 'Availability over freshness' },
    ],
    structure: {
      definition:
        'The CAP Theorem proves that during a network partition, a distributed store can guarantee either linearizable Consistency or total Availability, never both simultaneously.',
      explanation:
        'When a link drops between two data centers, allowing both sides to accept writes causes divergence (violating C), while blocking the minority side refuses requests (violating A).',
      features: [
        'Partition Tolerance (P) is mandatory in real distributed networks',
        'CP systems preserve linearizability via quorum consensus (Raft/Paxos)',
        'AP systems stay writable on both sides and resolve conflicts later (CRDTs/LWW)',
      ],
      workingSteps: [
        'Detect partition preventing majority quorum acknowledgment',
        'CP branch rejects or stalls operations lacking quorum majority',
        'AP branch accepts local reads/writes and reconciles state upon partition heal',
      ],
      advantages: [
        'Clarifies correctness guarantees for leader election vs shopping carts',
      ],
      applications: [
        'CP: etcd, ZooKeeper, distributed locks, financial balances',
        'AP: Cassandra, DynamoDB eventual reads, DNS, CDN edge caches',
      ],
      diagramOrFormula: 'Network Partition (P) => Choose C (Quorum / Reject Minority) OR A (Serve Stale / Reconcile)',
    },
    keyTakeaway: 'Partitions are not optional—CAP is really a choice between CP and AP when the network splits.',
    source: 'builtin',
    createdAt: 1700000000014,
  },
  {
    id: 'dist-hash-15',
    subject: 'Distributed Systems',
    chapter: 'Sharding & Load Balancing',
    marks: 5,
    difficultyTier: 4,
    prompt: 'Explain Consistent Hashing and why Virtual Nodes are required in distributed caches.',
    examAltPrompt:
      'Compare modulo hashing against consistent hashing when nodes join or fail, and explain how vnodes prevent key skew.',
    modelAnswer:
      'Naive modulo hashing hash(key) mod N remaps nearly all keys whenever node count N changes, triggering massive cache misses. Consistent Hashing maps both nodes and keys onto a circular hash ring [0, 2^32 - 1] and assigns each key clockwise to the first node encountered, moving only O(K/N) keys when a node joins or leaves. Virtual Nodes (vnodes) assign multiple ring positions per physical server to smooth data distribution and balance heterogeneous hardware.',
    keywords: [
      { term: 'hash ring', synonyms: ['circular', 'clockwise'], weight: 1.5, hint: 'Ring topology' },
      { term: 'modulo hashing', synonyms: ['hash(k) mod N', 'cache stampede'], weight: 1.3, hint: 'Why naive hashing fails' },
      { term: 'virtual nodes', synonyms: ['vnodes'], weight: 1.5, hint: 'Prevents hot spots' },
      { term: 'O(K/N)', synonyms: ['minimal remapping', 'rebalance'], weight: 1.4, hint: 'Fraction of keys moved' },
      { term: 'data skew', synonyms: ['load balance', 'hotspot'], weight: 1.2, hint: 'Uneven key distribution' },
    ],
    structure: {
      definition:
        'Consistent Hashing maps servers and keys onto a shared circular hash space so adding or removing a node relocates only a minimal O(K/N) subset of keys.',
      explanation:
        'With few physical servers, random ring placement creates uneven arc lengths; virtual nodes split each machine into dozens of ring tokens to flatten variance.',
      features: [
        'Clockwise successor lookup on ring (often O(log V) via binary search)',
        'Only adjacent key range migrates on node join/leave',
        'Vnodes allow weighted capacity allocation for stronger machines',
      ],
      workingSteps: [
        'Hash each physical server with multiple suffixes (NodeA#1..#100) onto the ring',
        'Hash incoming key onto the same 32/64-bit ring',
        'Walk clockwise (binary search sorted token array) to locate owning vnode',
        'On node failure, only its predecessor arc shifts to the next clockwise node',
      ],
      advantages: [
        'Prevents catastrophic thundering-herd cache invalidation during autoscaling',
        'Achieves uniform shard distribution even in small clusters',
      ],
      applications: [
        'Amazon Dynamo, Apache Cassandra token rings, Memcached clients, and CDN routing',
      ],
      diagramOrFormula: 'Ring [0..2^32-1]: Key -> Clockwise Next VNode | Rebalanced Keys ~ K / N',
    },
    keyTakeaway: 'Consistent hashing bounds key movement to K/N, and virtual nodes eliminate ring hotspots.',
    source: 'builtin',
    createdAt: 1700000000015,
  },
  {
    id: 'os-sched-16',
    subject: 'Operating Systems',
    chapter: 'CPU Scheduling',
    marks: 5,
    difficultyTier: 1,
    prompt: 'Compare Round Robin, Shortest Job First (SJF), and Multi-Level Feedback Queue (MLFQ) scheduling.',
    examAltPrompt:
      'How does MLFQ approximate SJF without knowing future CPU burst durations while preventing starvation?',
    modelAnswer:
      'Shortest Job First (SJF) minimizes average waiting time but requires knowing burst lengths ahead of time and risks starving long jobs. Round Robin gives every ready process a fixed time quantum q for fair interactivity, though overly small q increases context-switch overhead. Multi-Level Feedback Queue (MLFQ) maintains priority queues with escalating quanta: new/I/O-bound jobs stay high-priority, CPU hogs demote downward, and periodic priority boosts prevent starvation.',
    keywords: [
      { term: 'time quantum', synonyms: ['time slice', 'round robin'], weight: 1.4, hint: 'Preemption interval' },
      { term: 'waiting time', synonyms: ['turnaround time', 'response time'], weight: 1.3, hint: 'Scheduling metrics' },
      { term: 'SJF', synonyms: ['shortest job first', 'burst'], weight: 1.4, hint: 'Optimal average wait' },
      { term: 'starvation', synonyms: ['priority boost', 'aging'], weight: 1.5, hint: 'Indefinite blocking & fix' },
      { term: 'MLFQ', synonyms: ['feedback queue', 'demote'], weight: 1.5, hint: 'Adaptive multi-queue scheduler' },
    ],
    structure: {
      definition:
        'CPU scheduling algorithms decide which ready thread receives the processor next, balancing throughput, turnaround time, responsiveness, and fairness.',
      explanation:
        'Interactive workloads need fast response time while batch workloads prioritize throughput; MLFQ learns job behavior dynamically from past CPU usage.',
      features: [
        'SJF: provably optimal average waiting time when burst times are known',
        'Round Robin: bounded response time proportional to N * q',
        'MLFQ: favors interactive I/O-bound jobs and demotes CPU-bound bursts',
      ],
      workingSteps: [
        'Insert newly arrived processes at highest priority queue in MLFQ',
        'Run highest non-empty queue using Round Robin',
        'If process exhausts its full quantum without yielding for I/O, demote its priority',
        'Periodically boost all processes to top queue (aging) to prevent starvation',
      ],
      advantages: [
        'MLFQ requires zero prior knowledge of burst duration',
        'Protects UI/interactive latency even under heavy background compilation',
      ],
      applications: [
        'General-purpose desktop/server OS kernels (Linux CFS/EEVDF, BSD, Windows schedulers)',
      ],
      diagramOrFormula: 'Q_high (q=10ms) --exhausts quantum--> Q_mid (q=20ms) --exhausts--> Q_low (q=40ms) | Periodic Boost -> Q_high',
    },
    keyTakeaway: 'MLFQ uses observed quantum exhaustion to infer CPU-bound jobs and periodic boosts to cure starvation.',
    source: 'builtin',
    createdAt: 1700000000016,
  },
  {
    id: 'se-rest-17',
    subject: 'Software Engineering',
    chapter: 'API Design',
    marks: 2,
    difficultyTier: 1,
    prompt: 'Define Idempotency in REST APIs and identify which HTTP methods are idempotent.',
    examAltPrompt:
      'Why must payment or retry-safe endpoints enforce idempotency, and how do PUT and POST differ in retry semantics?',
    modelAnswer:
      'An HTTP operation is idempotent if executing the same request multiple times produces the identical server resource state as executing it once. GET, HEAD, PUT, and DELETE are idempotent by specification, whereas POST is non-idempotent because repeated calls typically create duplicate resources unless guarded by an Idempotency-Key header.',
    keywords: [
      { term: 'idempotent', synonyms: ['same state', 'repeated'], weight: 1.5, hint: 'Core mathematical property' },
      { term: 'GET', synonyms: ['HEAD', 'safe'], weight: 1.2, hint: 'Read-only methods' },
      { term: 'PUT', synonyms: ['replace', 'DELETE'], weight: 1.4, hint: 'Idempotent write methods' },
      { term: 'POST', synonyms: ['non-idempotent', 'duplicate'], weight: 1.5, hint: 'Unsafe to blindly retry' },
      { term: 'idempotency key', synonyms: ['retry'], weight: 1.3, hint: 'Client token pattern' },
    ],
    structure: {
      definition:
        'Idempotency means applying an API operation multiple times leaves the system in the exact same state as a single successful execution.',
      explanation:
        'Networks drop responses after servers finish processing; clients can only retry safely without double-charging if endpoints are idempotent.',
      features: [
        'Safe + Idempotent: GET, HEAD, OPTIONS',
        'Mutating + Idempotent: PUT (full replace), DELETE',
        'Non-Idempotent: POST (requires explicit Idempotency-Key deduplication)',
      ],
      workingSteps: [
        'Client attaches unique UUID Idempotency-Key header on mutating request',
        'Server checks persisted key store before executing side effects',
        'If key already completed, return cached original response without re-running mutation',
      ],
      advantages: [
        'Eliminates duplicate orders or double charges during network timeouts',
      ],
      applications: [
        'Stripe payment intents, webhook consumers, and mobile offline sync queues',
      ],
      diagramOrFormula: 'f(f(x)) = f(x)  |  GET, PUT, DELETE: Idempotent  |  POST: Non-Idempotent unless keyed',
    },
    keyTakeaway: 'Idempotency lets distributed clients retry ambiguous timeouts safely without duplicating side effects.',
    source: 'builtin',
    createdAt: 1700000000017,
  },
  {
    id: 'dsa-avl-18',
    subject: 'Data Structures & Algorithms',
    chapter: 'Balanced Search Trees',
    marks: 5,
    difficultyTier: 3,
    prompt: 'Explain how AVL Trees maintain O(log n) height using Balance Factors and Tree Rotations.',
    examAltPrompt:
      'Why can an unbalanced BST degrade to O(n), and how do LL, RR, LR, and RL rotations restore AVL invariants?',
    modelAnswer:
      'A standard Binary Search Tree degrades to O(n) linked-list height when keys arrive in sorted order. An AVL Tree is a self-balancing BST where every node maintains a Balance Factor BF = height(left) - height(right) within {-1, 0, +1}. After insertion or deletion, if |BF| becomes 2, the tree rebalances in O(1) pointer updates using single (LL/RR) or double (LR/RL) rotations, guaranteeing worst-case O(log n) search, insert, and delete.',
    keywords: [
      { term: 'balance factor', synonyms: ['height difference', '{-1, 0, 1}'], weight: 1.5, hint: 'Invariant per node' },
      { term: 'degrade to O(n)', synonyms: ['skewed', 'sorted input'], weight: 1.3, hint: 'Unbalanced BST failure' },
      { term: 'single rotation', synonyms: ['LL', 'RR', 'left rotation', 'right rotation'], weight: 1.4, hint: 'Outer imbalance fix' },
      { term: 'double rotation', synonyms: ['LR', 'RL'], weight: 1.4, hint: 'Zig-zag imbalance fix' },
      { term: 'O(log n)', synonyms: ['logarithmic height'], weight: 1.2, hint: 'Guaranteed bound' },
    ],
    structure: {
      definition:
        'An AVL Tree is a strictly height-balanced Binary Search Tree enforcing a balance factor of -1, 0, or +1 at every node.',
      explanation:
        'By keeping left and right subtree heights within 1 everywhere, tree height remains bounded by ~1.44 log2(n), eliminating worst-case linear skew.',
      features: [
        'Maintains in-order BST key ordering across all rotations',
        'Stricter balance than Red-Black trees (faster reads, slightly more rotations on writes)',
      ],
      workingSteps: [
        'Perform standard BST insert/delete and walk back up ancestor path updating heights',
        'Check Balance Factor = height(L) - height(R)',
        'If BF = +2 and left child BF >= 0 -> Right Rotate (LL); if < 0 -> Left-Right Rotate (LR)',
        'If BF = -2 and right child BF <= 0 -> Left Rotate (RR); if > 0 -> Right-Left Rotate (RL)',
      ],
      advantages: [
        'Strict worst-case O(log n) lookups even on adversarial sorted inputs',
      ],
      applications: [
        'Read-heavy in-memory ordered dictionaries and spatial/interval indexing',
      ],
      diagramOrFormula: 'BF(v) = h(v.left) - h(v.right) in {-1, 0, +1}  |  Height <= 1.44 * log2(n + 2)',
    },
    keyTakeaway: 'AVL trees preserve BST order during O(1) rotations to cap height strictly at O(log n).',
    source: 'builtin',
    createdAt: 1700000000018,
  },
  {
    id: 'dist-raft-19',
    subject: 'Distributed Systems',
    chapter: 'Consensus Protocols',
    marks: 10,
    difficultyTier: 4,
    prompt: 'Explain the Raft Consensus Algorithm: Leader Election, Log Replication, and Safety.',
    examAltPrompt:
      'How does Raft guarantee replicated state machine consistency across crash faults without split-brain leadership?',
    modelAnswer:
      'Raft achieves consensus across a cluster of N servers (tolerating up to (N-1)/2 crash failures) by decomposing consensus into Leader Election, Log Replication, and Safety. Time is divided into monotonically increasing Terms. Candidates win election only by securing a majority quorum of votes with an up-to-date log. The elected Leader appends client commands to its log, sends AppendEntries RPCs to followers, and commits an entry once replicated on a majority, ensuring committed entries survive future leader changes.',
    keywords: [
      { term: 'leader election', synonyms: ['candidate', 'follower'], weight: 1.4, hint: 'Node roles' },
      { term: 'term', synonyms: ['monotonic', 'election timeout'], weight: 1.4, hint: 'Logical clock epoch' },
      { term: 'majority quorum', synonyms: ['majority', 'split vote'], weight: 1.5, hint: 'Prevents two leaders' },
      { term: 'AppendEntries', synonyms: ['heartbeat', 'log replication'], weight: 1.4, hint: 'Leader-to-follower RPC' },
      { term: 'committed', synonyms: ['state machine', 'up-to-date log'], weight: 1.4, hint: 'Durability threshold' },
      { term: 'randomized timeout', synonyms: ['election timer'], weight: 1.2, hint: 'Breaks election ties' },
    ],
    structure: {
      definition:
        'Raft is an understandable distributed consensus protocol that keeps a replicated log identical across a cluster through strong leadership and majority quorums.',
      explanation:
        'Because any two majorities overlap in at least one server, a new leader is guaranteed to inherit every previously committed log entry.',
      features: [
        'Three roles: Leader, Follower, Candidate',
        'Randomized election timeouts (e.g. 150–300ms) resolve split votes rapidly',
        'Log Matching and Leader Completeness properties guarantee safety',
      ],
      workingSteps: [
        'Follower election timeout expires -> increments Term, becomes Candidate, sends RequestVote RPC',
        'Voters grant vote at most once per Term and only if candidate log is at least as up-to-date',
        'Leader sends periodic AppendEntries heartbeats to suppress new elections',
        'On client write, Leader replicates log entry and commits once majority acknowledges',
      ],
      advantages: [
        'Easier to reason about and implement than Multi-Paxos',
        'Eliminates split-brain writes under network partitions',
      ],
      applications: [
        'etcd (Kubernetes control plane), Consul, CockroachDB, and TiKV metadata replication',
      ],
      diagramOrFormula: 'Quorum >= floor(N/2) + 1  |  Faults Tolerated = floor((N - 1)/2)',
    },
    keyTakeaway: 'Majority overlap and log-completeness checks ensure Raft never loses committed entries across leader transitions.',
    source: 'builtin',
    createdAt: 1700000000019,
  },
  {
    id: 'se-resilience-20',
    subject: 'Software Architecture',
    chapter: 'Resilience Patterns',
    marks: 5,
    difficultyTier: 4,
    prompt: 'Explain the Circuit Breaker and Token Bucket Rate Limiting patterns in distributed backends.',
    examAltPrompt:
      'How do Circuit Breakers prevent cascading microservice failures, and how do their three states transition?',
    modelAnswer:
      'A Circuit Breaker wraps remote dependency calls to prevent cascading timeouts when a downstream service degrades. It transitions across three states: Closed (requests pass normally while tracking failure rate), Open (requests fail fast locally for a cooldown period without hitting the struggling service), and Half-Open (allows limited probe requests to test recovery before closing). Token Bucket Rate Limiting refills tokens at a steady rate up to burst capacity, smoothing traffic spikes while rejecting excess requests with HTTP 429.',
    keywords: [
      { term: 'cascading failure', synonyms: ['thread pool exhaustion', 'fail fast'], weight: 1.5, hint: 'Primary motivation' },
      { term: 'Closed', synonyms: ['normal state'], weight: 1.3, hint: 'Initial breaker state' },
      { term: 'Open', synonyms: ['cooldown', 'trip'], weight: 1.4, hint: 'Short-circuit state' },
      { term: 'Half-Open', synonyms: ['probe', 'trial'], weight: 1.4, hint: 'Recovery test state' },
      { term: 'Token Bucket', synonyms: ['burst', 'refill rate', '429'], weight: 1.4, hint: 'Traffic shaping algorithm' },
    ],
    structure: {
      definition:
        'Circuit Breakers halt calls to failing dependencies to prevent cascading exhaustion, while Token Bucket Rate Limiters bound request throughput and burst size.',
      explanation:
        'Retrying a dead downstream service exhausts caller threads and worsens outage recovery; failing fast preserves upstream capacity.',
      features: [
        'Three breaker states: Closed, Open, Half-Open',
        'Token Bucket supports controlled short bursts up to bucket capacity',
      ],
      workingSteps: [
        'Monitor rolling error/timeout ratio in Closed state',
        'Trip to Open state once error threshold is breached; serve fallback or 503 immediately',
        'After cooldown timer expires, enter Half-Open and send probe calls',
        'Close breaker if probes succeed; re-open immediately if probes fail',
      ],
      advantages: [
        'Protects upstream thread pools and accelerates downstream recovery',
        'Rate limiting enforces fair multi-tenant API quotas',
      ],
      applications: [
        'API gateways (Envoy, NGINX), Resilience4j service meshes, and cloud rate limiters',
      ],
      diagramOrFormula: 'Closed --(err > threshold)--> Open --(timeout)--> Half-Open --(probe ok)--> Closed',
    },
    keyTakeaway: 'Fail fast when downstream degrades—threads blocked waiting on timeouts are what turn a local fault into a global outage.',
    source: 'builtin',
    createdAt: 1700000000020,
  },
  {
    id: 'net-dns-21',
    subject: 'Computer Networks',
    chapter: 'Application Layer',
    marks: 2,
    difficultyTier: 1,
    prompt: 'Trace Recursive vs Iterative DNS resolution and explain the role of TTL caching.',
    examAltPrompt:
      'Walk through the DNS hierarchy from stub resolver to Authoritative Nameserver when resolving an uncached domain name.',
    modelAnswer:
      'A client sends a recursive query to its local DNS Resolver. If uncached, the Resolver performs iterative queries down the hierarchy: Root nameserver returns the TLD (.com) server, TLD returns the domain’s Authoritative nameserver, and the Authoritative server returns the IP record (A/AAAA). Time-To-Live (TTL) specifies how many seconds resolvers may cache the record before re-querying.',
    keywords: [
      { term: 'recursive', synonyms: ['stub resolver'], weight: 1.4, hint: 'Client-to-resolver query' },
      { term: 'iterative', synonyms: ['referral'], weight: 1.4, hint: 'Resolver-to-hierarchy query' },
      { term: 'root', synonyms: ['TLD', 'top-level domain'], weight: 1.4, hint: 'Upper DNS tiers' },
      { term: 'authoritative', synonyms: ['A record', 'AAAA'], weight: 1.4, hint: 'Final source of truth' },
      { term: 'TTL', synonyms: ['time to live', 'cache'], weight: 1.3, hint: 'Cache expiration control' },
    ],
    structure: {
      definition:
        'DNS translates human-readable domain names into IP addresses using a hierarchical, distributed directory cached via TTL values.',
      explanation:
        'Separating client recursive requests from resolver iterative referrals keeps root servers scalable and shields end devices from multi-hop lookups.',
      features: [
        'Hierarchical namespace: Root -> TLD -> Authoritative',
        'UDP port 53 for standard lookups; TCP/DoH/DoT for large or encrypted queries',
      ],
      workingSteps: [
        'Browser checks OS and local DNS cache',
        'Stub resolver sends recursive query to ISP/public resolver',
        'Resolver iteratively queries Root -> TLD -> Authoritative server',
        'Resolver caches record for TTL seconds and returns IP to client',
      ],
      advantages: [
        'Eliminates single-point bottleneck via distributed TTL caching',
      ],
      applications: [
        'Global web routing, GeoDNS load balancing, and email MX discovery',
      ],
      diagramOrFormula: 'Client --(Recursive)--> Resolver --(Iterative)--> Root -> TLD -> Authoritative',
    },
    keyTakeaway: 'Clients ask recursively once; the resolver walks Root -> TLD -> Authoritative iteratively and caches by TTL.',
    source: 'builtin',
    createdAt: 1700000000021,
  },
  {
    id: 'se-testing-22',
    subject: 'Software Engineering',
    chapter: 'Quality & Verification',
    marks: 5,
    difficultyTier: 2,
    prompt: 'Explain the Automated Testing Pyramid and contrast Unit, Integration, and End-to-End tests.',
    examAltPrompt:
      'Why does an inverted "ice-cream cone" test suite slow down CI/CD pipelines compared to the Testing Pyramid?',
    modelAnswer:
      'The Testing Pyramid organizes automated verification by speed, isolation, and cost: a broad base of fast deterministic Unit tests verifying pure logic, a middle layer of Integration tests verifying module boundaries (database queries, HTTP handlers, serialization), and a narrow apex of End-to-End (E2E) tests verifying critical user journeys in a real browser/environment. Over-relying on E2E tests creates slow, flaky CI pipelines.',
    keywords: [
      { term: 'unit test', synonyms: ['isolated', 'mock'], weight: 1.5, hint: 'Broad fast base' },
      { term: 'integration test', synonyms: ['database', 'contract'], weight: 1.5, hint: 'Middle boundary layer' },
      { term: 'end-to-end', synonyms: ['E2E', 'browser'], weight: 1.4, hint: 'Narrow user-flow apex' },
      { term: 'flaky', synonyms: ['feedback loop', 'CI'], weight: 1.3, hint: 'Why too many E2E hurt' },
      { term: 'determinism', synonyms: ['isolation', 'cost'], weight: 1.2, hint: 'Trade-off criteria' },
    ],
    structure: {
      definition:
        'The Testing Pyramid is a test-portfolio heuristic recommending many fast unit tests, moderate integration tests, and targeted end-to-end tests.',
      explanation:
        'Lower-layer tests execute in milliseconds and pinpoint exact failing functions, whereas upper-layer tests prove real wiring at higher runtime and maintenance cost.',
      features: [
        'Unit: millisecond runtime, zero external I/O, pinpoints regressions precisely',
        'Integration: tests real SQL queries, serialization, and API routes',
        'E2E: exercises full UI + backend + persistence as a real user',
      ],
      workingSteps: [
        'Cover edge cases, algorithms, and domain rules thoroughly in Unit tests',
        'Verify repository queries, auth middleware, and external adapters in Integration tests',
        'Reserve E2E specs for high-value critical flows (signup, checkout, core workflow)',
      ],
      advantages: [
        'Delivers rapid developer feedback in CI/CD without sacrificing system confidence',
      ],
      applications: [
        'GitHub Actions PR gates, continuous deployment pipelines, and regression suites',
      ],
      diagramOrFormula: 'Apex: Few E2E (Slow, Real) -> Mid: Integration (Boundaries) -> Base: Many Unit (ms, Isolated)',
    },
    keyTakeaway: 'Push edge-case permutations down to fast unit tests and use integration/E2E tests to prove boundary wiring.',
    source: 'builtin',
    createdAt: 1700000000022,
  },
];
