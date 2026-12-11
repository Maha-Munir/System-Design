
// ==========================================
// CHEATSHEETS SECTION
// ==========================================


// ==========================================
// CHEATSHEET CONTENT
// ==========================================

// Each lesson contains:
// 1. Definition
// 2. Important points
// 3. Example
// 4. Formula or comparison, where applicable

const cheatNotes = {

    // ======================================
    // CHAPTER 01: FOUNDATIONS
    // ======================================

    "request": {

        definition: "A request travels from a client to a server to retrieve information or perform an operation.",

        points: [
            "DNS resolves a domain name to a network address.",
            "The client establishes a connection.",
            "HTTPS uses TLS to protect communication.",
            "The server processes the request.",
            "The server returns a response."
        ],

        example: "Opening a shopping website sends a request to its server, which retrieves and returns the required information.",

        formula: "Client → DNS lookup → Connection → HTTP request → Server → Response"
    },


    "latency": {

        definition: "Latency measures how long an operation takes. Throughput measures how much work is completed per unit of time.",

        points: [
            "Lower latency means faster individual operations.",
            "Higher throughput means more work completed per second.",
            "P50 represents the median response time.",
            "P95 means 95% of measured response times are at or below that value.",
            "High throughput does not necessarily mean low latency."
        ],

        example: "A server completes 500 requests every second, while each request takes approximately 100 milliseconds.",

        formula: "Throughput = Completed requests / Time in seconds"
    },


    "napkin-math": {

        definition: "Napkin math uses approximate calculations to estimate system requirements.",

        points: [
            "Estimate daily and peak request volumes.",
            "Estimate storage requirements.",
            "Estimate network bandwidth.",
            "Include additional capacity for traffic spikes.",
            "One day contains 86,400 seconds."
        ],

        example: "A system receives 864,000 requests daily. Its average traffic is 10 requests per second.",

        formula: "Average QPS = Daily requests / 86,400\nStorage = Number of records × Size per record\nBandwidth ≈ Requests per second × Bytes per request"
    },


    // ======================================
    // CHAPTER 02: SCALING
    // ======================================

    "vertical-horizontal": {

        definition: "Scaling increases a system's capacity to handle additional workloads.",

        points: [
            "Vertical scaling increases resources on one machine.",
            "Horizontal scaling adds more machines.",
            "Vertical scaling has hardware limits.",
            "Horizontal scaling introduces distributed-system complexity.",
            "Autoscaling adjusts capacity according to workload."
        ],

        example: "Upgrading a server from 8 GB to 32 GB RAM is vertical scaling. Adding three more servers is horizontal scaling.",

        formula: "Scale up = Bigger machine\nScale out = More machines"
    },


    "load-balancing": {

        definition: "A load balancer distributes incoming requests across suitable backend servers.",

        points: [
            "Round robin distributes requests in rotation.",
            "Least connections prefers a server with fewer active connections.",
            "Weighted routing considers different server capacities.",
            "Health checks identify unavailable servers.",
            "The load balancer itself may require redundancy."
        ],

        example: "A load balancer distributes 300 requests per second across three equally capable servers.",

        formula: "Ideal equal distribution = Total requests / Number of healthy servers"
    },


    "stateless": {

        definition: "A stateless application instance does not depend on locally stored session state from previous requests.",

        points: [
            "Requests can be handled by different server instances.",
            "Session information can be stored externally.",
            "Suitable tokens can carry identity information.",
            "Failed application instances can be replaced more easily.",
            "Stateless applications can still use databases."
        ],

        example: "A user logs in through Server A but accesses their profile through Server B using shared session information.",

        formula: "Client → Any application instance → Shared state storage"
    },


    "caching": {

        definition: "Caching stores frequently accessed information in a faster storage layer.",

        points: [
            "Cache hit: Requested data exists in the cache.",
            "Cache miss: Requested data must be retrieved elsewhere.",
            "TTL determines how long an entry remains valid.",
            "Cache invalidation removes outdated information.",
            "LRU evicts the least recently used entries."
        ],

        example: "Redis stores frequently requested product information so the database does not need to execute the same query repeatedly.",

        formula: "Cache hit rate = Cache hits / Total cache lookups × 100"
    },


    "content-delivery": {

        definition: "A Content Delivery Network serves cacheable content through geographically distributed edge servers.",

        points: [
            "Edge servers can reduce network travel distance.",
            "Frequently requested files can be cached.",
            "Cache misses retrieve information from the origin.",
            "CDNs reduce workload on origin servers.",
            "Private content requires appropriate access controls."
        ],

        example: "A user in Pakistan downloads a website image from a nearby CDN edge location instead of a distant origin server.",

        formula: "User → CDN edge → Origin server on cache miss"
    },


    // ======================================
    // CHAPTER 03: DATA & STORAGE
    // ======================================

    "sql-nosql": {

        definition: "SQL databases commonly organize relational data into tables, while NoSQL databases support several alternative data models.",

        points: [
            "Relational databases support tables and relationships.",
            "Document databases store document-like records.",
            "Key-value databases retrieve values using keys.",
            "Graph databases represent connected entities.",
            "The appropriate database depends on access patterns and requirements."
        ],

        example: "Use PostgreSQL for structured order records and consider MongoDB for flexible document-oriented information.",

        formula: "SQL: Relational tables\nNoSQL: Document, key-value, wide-column or graph models"
    },


    "indexes": {

        definition: "A database index is an additional data structure that helps locate records efficiently.",

        points: [
            "Indexes can reduce the number of records examined.",
            "B-tree indexes support many equality and range queries.",
            "Composite indexes include multiple columns.",
            "Indexes consume additional storage.",
            "Relevant indexes must be updated when data changes."
        ],

        example: "An index on customer_id helps the database locate a particular customer's orders without scanning every record.",

        formula: "Index benefit: Faster suitable reads\nIndex cost: Extra storage and write maintenance"
    },


    "storage-engines": {

        definition: "A storage engine manages how a database stores, reads and updates information.",

        points: [
            "A Write-Ahead Log records changes before modified data pages are persisted.",
            "B-tree structures maintain ordered data for efficient lookup.",
            "LSM-tree designs commonly buffer and merge writes.",
            "Compaction reorganizes stored data.",
            "Checkpoints help manage recovery work.",
            "Column-oriented storage is useful for many analytical workloads."
        ],

        example: "A write-heavy database may use an LSM-tree-based storage engine to handle large numbers of incoming updates.",

        formula: "WAL: Log changes before persisting modified data pages"
    },


    "replication": {

        definition: "Replication maintains copies of data across multiple database instances.",

        points: [
            "The primary commonly handles writes.",
            "Replicas can serve suitable read requests.",
            "Synchronous replication waits for required acknowledgments.",
            "Asynchronous replication may introduce replication lag.",
            "Failover can promote a healthy replica.",
            "Replication is not a replacement for backups."
        ],

        example: "A primary database stores customer information and replicates updates to two read replicas.",

        formula: "Replication = Multiple copies of data"
    },


    "sharding": {

        definition: "Sharding divides a dataset into different partitions distributed across database instances.",

        points: [
            "Each shard stores a subset of the data.",
            "A shard key determines where records belong.",
            "Hash-based and range-based partitioning are common.",
            "Uneven workload can create hot shards.",
            "Rebalancing redistributes data when required.",
            "Cross-shard queries may introduce additional complexity."
        ],

        example: "Thirty million customer records are distributed evenly across three shards, with ten million records in each.",

        formula: "Ideal records per shard = Total records / Number of shards"
    },


    "consistent-hashing": {

        definition: "Consistent hashing distributes keys across servers while limiting reassignment when servers change.",

        points: [
            "Servers and keys are mapped into a logical hash space.",
            "The hash space can be represented as a ring.",
            "A key belongs to the next server clockwise in a common implementation.",
            "Adding or removing a server affects particular hash ranges.",
            "Virtual nodes can improve distribution."
        ],

        example: "Servers exist at positions 20, 50 and 80. A key at position 42 belongs to the server at position 50.",

        formula: "Key owner = First server clockwise from hash(key)"
    },


    "unique-ids": {

        definition: "Distributed ID generation creates identifiers that distinguish records across multiple machines.",

        points: [
            "Independent local counters can create duplicate IDs.",
            "A centralized sequence coordinates ID assignment.",
            "Random UUIDs have an extremely small collision probability.",
            "Snowflake-style IDs combine several numerical fields.",
            "Worker identities and clock handling must be managed safely."
        ],

        example: "Two servers independently generate customer UUIDs without requesting every identifier from a central database.",

        formula: "Snowflake-style ID = Timestamp + Worker ID + Sequence fields"
    },


    "cap": {

        definition: "The CAP theorem describes the trade-off between consistency and availability during network partitions.",

        points: [
            "Consistency: Operations behave as though there is one up-to-date copy.",
            "Availability: Requests to non-failing nodes receive responses under the CAP definition.",
            "Partition tolerance: The system handles interrupted communication.",
            "CP sacrifices availability for some requests during partitions.",
            "AP may sacrifice strong consistency during partitions.",
            "Eventual consistency allows replicas to converge over time."
        ],

        example: "During a network partition, one database replica rejects unsafe requests rather than returning outdated information.",

        formula: "During a partition: Strong consistency or full CAP availability cannot both be guaranteed."
    },


    "consensus": {

        definition: "Consensus enables distributed participants to agree on decisions despite certain failures.",

        points: [
            "A leader can coordinate operations.",
            "Followers replicate log entries.",
            "A majority is commonly required to make decisions.",
            "Leader elections replace unavailable leaders.",
            "Raft is an example of a consensus protocol.",
            "Loss of majority prevents safe progress in majority-based consensus."
        ],

        example: "A three-server Raft group can continue committing eligible entries with two functioning members.",

        formula: "Majority = floor(Number of members / 2) + 1"
    },


    "transactions": {

        definition: "A transaction groups related database operations into one logical unit of work.",

        points: [
            "Atomicity: All operations succeed together or none take effect.",
            "Consistency: Defined database rules are preserved.",
            "Isolation: Concurrent operations follow isolation guarantees.",
            "Durability: Committed changes survive failures within defined guarantees.",
            "Locks and MVCC help manage concurrent access."
        ],

        example: "A bank transfer deducts money from one account and adds it to another within the same transaction.",

        formula: "ACID = Atomicity + Consistency + Isolation + Durability"
    },


    "files-media": {

        definition: "Large files can be stored in object storage while their descriptive information is stored in a database.",

        points: [
            "Object storage holds actual files.",
            "Metadata describes files and their owners.",
            "Signed URLs grant limited temporary access.",
            "CDNs improve delivery of cacheable media.",
            "Private files require authorization."
        ],

        example: "An uploaded profile photograph is stored in object storage, while its object key is saved in the user's database record.",

        formula: "File contents → Object storage\nFile metadata → Database"
    },


    // ======================================
    // CHAPTER 04: COMMUNICATION
    // ======================================

    "rest-rpc-graphql": {

        definition: "REST, RPC and GraphQL provide different approaches to communication between applications.",

        points: [
            "REST commonly uses resource-oriented HTTP endpoints.",
            "RPC invokes operations on remote services.",
            "GraphQL allows clients to request specific fields.",
            "GraphQL resolvers obtain information from data sources.",
            "The appropriate API style depends on requirements."
        ],

        example: "REST requests GET /users/42, while RPC might call getUser(42).",

        formula: "REST = Resources\nRPC = Remote operations\nGraphQL = Flexible field selection"
    },


    "queues": {

        definition: "A message queue temporarily holds messages until consumers process them.",

        points: [
            "Producers publish messages.",
            "Consumers retrieve and process messages.",
            "Acknowledgments confirm successful handling.",
            "Retries handle certain temporary failures.",
            "Dead-letter queues isolate repeatedly failing messages.",
            "Idempotent processing helps handle duplicate deliveries safely."
        ],

        example: "An order service queues confirmation emails that background workers send asynchronously.",

        formula: "Producer → Message queue → Consumer"
    },


    "pubsub": {

        definition: "Publish-subscribe communication distributes events to interested subscribers.",

        points: [
            "Publishers produce events.",
            "Topics organize related events.",
            "Subscribers receive relevant events.",
            "Fan-out distributes events to multiple subscriptions.",
            "Durable subscriptions can support recovery of missed events."
        ],

        example: "An OrderCreated event triggers separate email, inventory and analytics services.",

        formula: "Publisher → Topic → Multiple subscribers"
    },


    "realtime": {

        definition: "Real-time communication delivers updates with relatively low delay.",

        points: [
            "Polling repeatedly requests information.",
            "Long polling holds requests open until updates or timeouts.",
            "SSE streams events from server to client.",
            "WebSockets support persistent two-way messaging.",
            "Reconnection helps recover interrupted connections."
        ],

        example: "A chat application uses WebSockets to exchange messages without repeatedly refreshing the page.",

        formula: "SSE = Server to client\nWebSocket = Client ↔ Server"
    },


    // ======================================
    // CHAPTER 05: RELIABILITY
    // ======================================

    "failover": {

        definition: "Redundancy provides alternative components, while failover switches work to healthy alternatives.",

        points: [
            "Avoid single points of failure.",
            "Active-active systems use multiple active components.",
            "Active-passive systems maintain standby components.",
            "Health checks identify unavailable instances.",
            "Failover redirects work after failures."
        ],

        example: "When Server A crashes, a load balancer sends new requests to Server B.",

        formula: "Availability ≈ Uptime / Total observed time × 100"
    },


    "rate-limiting": {

        definition: "Rate limiting controls how frequently clients can perform operations.",

        points: [
            "Protects servers from excessive traffic.",
            "Can apply limits per user, API key or endpoint.",
            "HTTP 429 indicates too many requests.",
            "Token bucket algorithms support controlled bursts.",
            "Shared counters can help coordinate distributed limits."
        ],

        example: "An API allows 100 requests in a fixed one-second interval and rejects additional requests during that interval.",

        formula: "For a fixed window:\nAllowed = min(Incoming requests, Limit)\nRejected = Incoming requests - Allowed"
    },


    "timeouts": {

        definition: "Timeouts limit waiting, while retries repeat eligible operations after certain failures.",

        points: [
            "Avoid waiting indefinitely.",
            "A timeout does not necessarily cancel remote work.",
            "Use bounded retries for eligible failures.",
            "Exponential backoff increases retry delays.",
            "Jitter reduces synchronized retries.",
            "Circuit breakers help protect unhealthy dependencies."
        ],

        example: "An application retries a temporary failure after one second, then two seconds, then four seconds.",

        formula: "Uncapped backoff delay = Initial delay × 2^n\nwhere n starts at 0"
    },


    "observability": {

        definition: "Observability helps teams understand system behaviour using externally available signals.",

        points: [
            "Logs record events and errors.",
            "Metrics record numerical measurements.",
            "Traces follow individual requests.",
            "Alerts notify teams about important conditions.",
            "Prometheus, Grafana and OpenTelemetry support observability workflows."
        ],

        example: "A distributed trace reveals that a database query accounts for most of a slow request's execution time.",

        formula: "Error rate = Failed requests / Total requests × 100"
    },


    // ======================================
    // CHAPTER 06: ARCHITECTURE
    // ======================================

    "monolith": {

        definition: "A monolith is one deployable application, while microservices divide functionality into independently deployable services.",

        points: [
            "Monoliths are often simpler to develop initially.",
            "Monoliths can also scale horizontally.",
            "Microservices support independent deployment.",
            "Individual microservices can scale independently.",
            "Distributed communication introduces additional complexity."
        ],

        example: "An online store separates user accounts, orders and payments into three independently deployed services.",

        formula: "Monolith = One deployable unit\nMicroservices = Multiple independently deployable units"
    },


    "discovery": {

        definition: "Service discovery helps applications locate available service instances dynamically.",

        points: [
            "Service locations may change.",
            "Registries maintain instance information.",
            "Clients or routers discover suitable instances.",
            "Health checks help avoid unavailable services.",
            "Consul and Kubernetes support service discovery."
        ],

        example: "An order service discovers the current address of a payment service instead of using a hardcoded IP address.",

        formula: "Service name → Discovery mechanism → Available instance"
    },


    "sagas": {

        definition: "A saga coordinates a business operation through multiple local transactions.",

        points: [
            "Each service performs its own local transaction.",
            "Compensating actions handle certain partial failures.",
            "Orchestration uses a central coordinator.",
            "Choreography uses event-driven coordination.",
            "Sagas do not automatically provide full ACID isolation."
        ],

        example: "If inventory reservation fails after payment succeeds, the system issues a refund and cancels the order.",

        formula: "Order → Payment → Inventory\nFailure → Compensation → Cancel order"
    },


    "batch-stream": {

        definition: "Batch processing handles collected groups of data, while stream processing handles continuously arriving events.",

        points: [
            "Batch jobs are often scheduled.",
            "Streaming provides relatively low processing delay.",
            "Windows group events into intervals.",
            "Event time describes when an event happened.",
            "Processing time describes when it is processed.",
            "Late events require appropriate handling."
        ],

        example: "A daily sales report uses batch processing, while a live sales dashboard uses stream processing.",

        formula: "Batch = Collect, then process\nStream = Process continuously"
    },


    // ======================================
    // CHAPTER 07: SECURITY
    // ======================================

    "authentication": {

        definition: "Authentication verifies the identity of a user or service.",

        points: [
            "Store salted password hashes instead of plaintext passwords.",
            "Argon2id and bcrypt support password hashing.",
            "MFA uses different authentication factors.",
            "Sessions maintain authenticated state.",
            "JWTs may contain signed identity claims.",
            "Sessions and tokens require appropriate expiration controls."
        ],

        example: "A user provides a password and a temporary authenticator code to log in.",

        formula: "Authentication = Who are you?"
    },


    "authorization": {

        definition: "Authorization determines which actions an identity is permitted to perform.",

        points: [
            "Authentication does not grant every permission.",
            "RBAC assigns permissions through roles.",
            "ABAC evaluates relevant attributes.",
            "Least privilege grants only necessary permissions.",
            "Object-level authorization protects individual records.",
            "Backend components must enforce access checks."
        ],

        example: "An editor can modify a document, while a viewer can only read it.",

        formula: "Authorization = What are you allowed to do?"
    },


    "encryption": {

        definition: "Encryption protects information by converting it into a form that requires appropriate keys to recover.",

        points: [
            "TLS protects information during transmission.",
            "Encryption at rest protects stored data.",
            "Symmetric encryption uses shared secret keys.",
            "Asymmetric cryptography uses public and private key pairs.",
            "Secrets managers protect application credentials.",
            "Secret rotation replaces existing credentials."
        ],

        example: "An application uses HTTPS for communication and a secrets manager for database credentials.",

        formula: "Plaintext → Encryption → Ciphertext → Decryption → Plaintext"
    },


    // ======================================
    // CHAPTER 08: SHIPPING
    // ======================================

    "testing": {

        definition: "Software testing evaluates whether an application behaves according to its requirements.",

        points: [
            "Unit tests check individual pieces of code.",
            "Integration tests check component interactions.",
            "End-to-end tests check complete workflows.",
            "Load tests evaluate behaviour under workload.",
            "Regression tests detect problems introduced by changes."
        ],

        example: "An automated browser tests the complete shopping journey from login to checkout.",

        formula: "Test pass rate = Passed tests / Executed tests × 100"
    },


    "cicd": {

        definition: "CI/CD automates software integration, validation and release workflows.",

        points: [
            "Continuous Integration automatically checks code changes.",
            "Continuous Delivery keeps software ready for release.",
            "Continuous Deployment automates eligible production releases.",
            "Rolling deployments update instances gradually.",
            "Blue-green deployments switch between environments.",
            "Canary deployments initially expose limited traffic to new versions.",
            "Rollback restores a previous working version when possible."
        ],

        example: "GitHub Actions builds and tests a project before deploying an approved release.",

        formula: "Code → Build → Test → Release artifact → Deploy → Monitor"
    },


    // ======================================
    // CHAPTER 09: WHOLE SYSTEMS
    // ======================================

    "hld-lld": {

        definition: "High-Level Design describes overall architecture. Low-Level Design describes implementation details.",

        points: [
            "Start by identifying requirements.",
            "Functional requirements describe system behaviour.",
            "Non-functional requirements describe desired qualities.",
            "HLD identifies major components and interactions.",
            "LLD defines internal logic, interfaces and data structures."
        ],

        example: "HLD specifies an application server and database. LLD defines their classes, functions, API endpoints and schemas.",

        formula: "Requirements → HLD → LLD → Implementation"
    },


    "url-shortener": {

        definition: "A URL shortener maps a compact identifier to an original website address.",

        points: [
            "Generate unique short codes.",
            "Base62 can encode numerical IDs compactly.",
            "Store short-to-long URL mappings.",
            "Use suitable HTTP redirects.",
            "Cache frequently requested mappings.",
            "Handle duplicate, invalid and expired codes."
        ],

        example: "The short code aB12x retrieves an original URL and redirects the browser to it.",

        formula: "Base62 code space = 62^n\nwhere n is the number of characters"
    },


    "news-feed": {

        definition: "A news feed collects, organizes and presents relevant content from different sources.",

        points: [
            "Maintain posts and follower relationships.",
            "Fan-out on read builds feeds when requested.",
            "Fan-out on write prepares feed entries in advance.",
            "Popular accounts can create large fan-out workloads.",
            "Hybrid strategies combine push and pull approaches.",
            "Ranking determines content order."
        ],

        example: "Ordinary accounts use fan-out on write, while posts from celebrity accounts may be retrieved when followers open their feeds.",

        formula: "Fan-out on write workload ≈ Posts published × Eligible followers"
    },


    "chat": {

        definition: "A chat system supports real-time message exchange and reliable message synchronization.",

        points: [
            "Use persistent connections such as WebSockets.",
            "Store accepted messages reliably.",
            "Use message identifiers for deduplication.",
            "Track sent, delivered and read states separately.",
            "Synchronize missed messages after reconnecting.",
            "Use message brokers to communicate across server instances."
        ],

        example: "Alice sends a message while Bob is offline. The system stores it and delivers it when Bob reconnects.",

        formula: "Sender → Chat server → Persistent storage → Recipient"
    }
};


// ==========================================
// CHEATSHEET STATE
// ==========================================

const cheatState = {

    search: "",

    chapter: "all",

    expanded: false
};


// ==========================================
// CREATE CHAPTER FILTER OPTIONS
// ==========================================

function cheatChapterOptions() {

    let options = `
        <option value="all">
            All chapters
        </option>
    `;

    chapters.forEach((chapter, index) => {

        options += `

            <option value="${index}">

                ${esc(chapter[0])}
                (${chapter[2].length})

            </option>
        `;
    });

    return options;
}


// ==========================================
// SEARCH AND FILTER CHEATSHEETS
// ==========================================

function cheatFilterLessons() {

    const query = cheatState.search
        .trim()
        .toLowerCase();

    return catalog.filter(lesson => {

        const notes = cheatNotes[lesson.id];

        if (!notes) {

            return false;
        }


        // Filter by chapter

        if (
            cheatState.chapter !== "all" &&
            lesson.ci !== Number(cheatState.chapter)
        ) {

            return false;
        }


        // Search through all lesson information

        const searchableText = [

            lesson.title,

            lesson.chapter,

            notes.definition,

            ...notes.points,

            notes.example,

            notes.formula

        ].join(" ").toLowerCase();


        // Match all entered search words

        return query.split(/\s+/).every(
            word => searchableText.includes(word)
        );
    });
}


// ==========================================
// CREATE INDIVIDUAL CHEATSHEET CARD
// ==========================================

function cheatCreateCard(lesson) {

    const notes = cheatNotes[lesson.id];


    // Important points

    const points = notes.points.map(point => {

        return `<li>${esc(point)}</li>`;

    }).join("");


    return `

        <article class="cheat-card">

            <div class="cheat-card-header">

                <span class="cheat-topic"
                      style="--topic-color: ${lesson.color}">

                    ${esc(lesson.chapter)}

                </span>

                <span class="cheat-lesson-number">

                    LESSON ${lesson.i + 1}

                </span>

            </div>


            <h3>${esc(lesson.title)}</h3>


            <p class="cheat-definition">

                ${esc(notes.definition)}

            </p>


            <details class="cheat-details"
                ${cheatState.expanded ? "open" : ""}>

                <summary>

                    Important points, example and reference

                </summary>


                <div class="cheat-detail-content">

                    <h4>IMPORTANT POINTS</h4>

                    <ul>

                        ${points}

                    </ul>


                    <div class="cheat-example">

                        <h4>PRACTICAL EXAMPLE</h4>

                        <p>${esc(notes.example)}</p>

                    </div>


                    <div class="cheat-formula">

                        <h4>QUICK REFERENCE</h4>

                        <pre>${esc(notes.formula)}</pre>

                    </div>

                </div>

            </details>


            <div class="cheat-card-footer">

                <button data-cheat-lesson="${lesson.id}">

                    View animated lesson →

                </button>

                <button data-cheat-copy="${lesson.id}">

                    Copy notes

                </button>

            </div>

        </article>
    `;
}


// ==========================================
// RENDER FILTERED CHEATSHEETS
// ==========================================

function cheatDrawResults() {

    const results = document.getElementById(
        "cheat-results"
    );

    const filtered = cheatFilterLessons();


    // Update search result count

    document.getElementById(
        "cheat-result-count"
    ).textContent =

        `${filtered.length} of ${catalog.length} lessons`;


    // No matching results

    if (filtered.length === 0) {

        results.innerHTML = `

            <div class="cheat-empty">

                <h3>No matching cheatsheets</h3>

                <p>

                    Try a different keyword
                    or select another chapter.

                </p>

                <button id="cheat-reset-empty">

                    Clear filters

                </button>

            </div>
        `;

        document.getElementById(
            "cheat-reset-empty"
        ).onclick = cheatResetFilters;

        return;
    }


    // Group results by chapter

    results.innerHTML = chapters.map(
        (chapter, index) => {

            const chapterLessons = filtered.filter(
                lesson => lesson.ci === index
            );


            // Skip chapters without matching lessons

            if (chapterLessons.length === 0) {

                return "";
            }


            return `

                <section class="cheat-chapter">

                    <div class="cheat-chapter-heading">

                        <span
                            class="cheat-chapter-dot"
                            style="background: ${chapter[1]}"
                        ></span>

                        <h2>

                            ${String(index + 1).padStart(2, "0")}.
                            ${esc(chapter[0])}

                        </h2>

                        <small>

                            ${chapterLessons.length} lessons

                        </small>

                    </div>


                    <div class="cheat-grid">

                        ${chapterLessons.map(
                            cheatCreateCard
                        ).join("")}

                    </div>

                </section>
            `;
        }
    ).join("");


    // Open the associated animated lesson

    results.querySelectorAll(
        "[data-cheat-lesson]"
    ).forEach(button => {

        button.onclick = function () {

            go(button.dataset.cheatLesson);
        };
    });


    // Copy notes

    results.querySelectorAll(
        "[data-cheat-copy]"
    ).forEach(button => {

        button.onclick = function () {

            cheatCopyNotes(
                button.dataset.cheatCopy,
                button
            );
        };
    });
}


// ==========================================
// COPY A CHEATSHEET
// ==========================================

async function cheatCopyNotes(id, button) {

    const lesson = catalog.find(
        item => item.id === id
    );

    const notes = cheatNotes[id];


    // Create plain text notes

    const text = [

        lesson.title,

        "",

        "DEFINITION",

        notes.definition,

        "",

        "IMPORTANT POINTS",

        ...notes.points.map(
            point => "- " + point
        ),

        "",

        "PRACTICAL EXAMPLE",

        notes.example,

        "",

        "QUICK REFERENCE",

        notes.formula

    ].join("\n");


    // Try copying using the clipboard

    try {

        await navigator.clipboard.writeText(text);

        button.textContent = "Copied ✓";

    } catch {

        // Fallback for local browser environments

        const textarea =
            document.createElement("textarea");

        textarea.value = text;

        textarea.style.position = "fixed";

        textarea.style.opacity = "0";

        document.body.appendChild(textarea);

        textarea.select();

        let copied = false;

        try {

            copied = document.execCommand("copy");

        } catch {

            copied = false;
        }

        textarea.remove();

        button.textContent = copied
            ? "Copied ✓"
            : "Copy unavailable";
    }


    // Restore the original button text

    setTimeout(function () {

        button.textContent = "Copy notes";

    }, 1500);
}


// ==========================================
// RESET SEARCH AND CHAPTER FILTER
// ==========================================

function cheatResetFilters() {

    cheatState.search = "";

    cheatState.chapter = "all";

    document.getElementById(
        "cheat-search"
    ).value = "";

    document.getElementById(
        "cheat-chapter-filter"
    ).value = "all";

    cheatDrawResults();
}


// ==========================================
// EXPAND OR COLLAPSE ALL NOTES
// ==========================================

function cheatToggleDetails() {

    cheatState.expanded =
        !cheatState.expanded;

    document.querySelectorAll(
        ".cheat-details"
    ).forEach(detail => {

        detail.open = cheatState.expanded;
    });

    document.getElementById(
        "cheat-expand"
    ).textContent = cheatState.expanded

        ? "Collapse all"

        : "Expand all";
}


// ==========================================
// RENDER THE COMPLETE CHEATSHEETS PAGE
// ==========================================

function renderCheatsheets() {

    const container = document.getElementById("extra");

    container.onclick = null;


    container.innerHTML = `

        <div class="cheat-page">

            <div class="cheat-page-header">

                <small>

                    SYSTEM DESIGN / CHEATSHEETS

                </small>

                <h1>Cheatsheets</h1>

                <p>

                    Your quick reference for system design.
                    Revise important concepts, formulas
                    and architecture patterns.

                </p>

            </div>


            <div class="cheat-overview">

                <div class="cheat-stat">

                    <small>CHAPTERS</small>

                    <strong>${chapters.length}</strong>

                </div>

                <div class="cheat-stat">

                    <small>LESSONS</small>

                    <strong>${catalog.length}</strong>

                </div>

                <div class="cheat-stat">

                    <small>REFERENCE CARDS</small>

                    <strong>

                        ${Object.keys(cheatNotes).length}

                    </strong>

                </div>

            </div>


            <div class="cheat-toolbar">

                <div class="cheat-search-group">

                    <label for="cheat-search">

                        SEARCH CONCEPTS

                    </label>

                    <input
                        id="cheat-search"
                        type="search"
                        placeholder="Search caching, CAP, Kafka..."
                        value="${esc(cheatState.search)}"
                    >

                </div>


                <div class="cheat-filter-group">

                    <label for="cheat-chapter-filter">

                        FILTER BY CHAPTER

                    </label>

                    <select id="cheat-chapter-filter">

                        ${cheatChapterOptions()}

                    </select>

                </div>

            </div>


            <div class="cheat-results-toolbar">

                <span
                    id="cheat-result-count"
                    aria-live="polite"
                ></span>

                <div>

                    <button id="cheat-reset">

                        Clear filters

                    </button>

                    <button id="cheat-expand">

                        ${cheatState.expanded
                            ? "Collapse all"
                            : "Expand all"}

                    </button>

                </div>

            </div>


            <div id="cheat-results"></div>

        </div>
    `;


    // Restore selected chapter

    document.getElementById(
        "cheat-chapter-filter"
    ).value = cheatState.chapter;


    // Live keyword searching

    document.getElementById(
        "cheat-search"
    ).oninput = function () {

        cheatState.search = this.value;

        cheatDrawResults();
    };


    // Chapter filtering

    document.getElementById(
        "cheat-chapter-filter"
    ).onchange = function () {

        cheatState.chapter = this.value;

        cheatDrawResults();
    };


    // Reset filters

    document.getElementById(
        "cheat-reset"
    ).onclick = cheatResetFilters;


    // Expand and collapse notes

    document.getElementById(
        "cheat-expand"
    ).onclick = cheatToggleDetails;


    // Display all matching lessons

    cheatDrawResults();
}


// ==========================================
// CONNECT WITH EXISTING APPLICATION
// ==========================================

const renderBeforeCheatsheets = renderExtra;


renderExtra = function (selectedTab) {

    if (selectedTab === "cheats") {

        designStopEngine();

        renderCheatsheets();

    } else {

        renderBeforeCheatsheets(selectedTab);
    }
};
