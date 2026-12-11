
// ==========================================
// PRACTICE SECTION
// ==========================================


// ==========================================
// QUESTION BANK
// One question for each of the 40 lessons
// ==========================================

// Question format:
// Lesson ID, Question, Correct Answer,
// Three Incorrect Answers, Explanation

const practiceQuestions = [

    // CHAPTER 01: FOUNDATIONS

    [
        "request",
        "What is the main purpose of DNS?",
        "Convert domain names into network addresses",
        "Store user passwords",
        "Encrypt database records",
        "Distribute application memory",
        "DNS helps a browser find the network address associated with a domain name."
    ],

    [
        "latency",
        "What does throughput measure?",
        "The amount of work completed per unit of time",
        "The time required for one request",
        "The total size of the database",
        "The number of available IP addresses",
        "Throughput measures how much work a system completes, such as requests per second. Latency measures how long one operation takes."
    ],

    [
        "napkin-math",
        "A service receives 86,400 requests per day. What is its average request rate?",
        "1 request per second",
        "10 requests per second",
        "100 requests per second",
        "86 requests per second",
        "There are 86,400 seconds in a day. Dividing 86,400 requests by 86,400 seconds gives one request per second."
    ],


    // CHAPTER 02: SCALING

    [
        "vertical-horizontal",
        "Which action represents horizontal scaling?",
        "Adding more application servers",
        "Increasing RAM on one server",
        "Upgrading one server's CPU",
        "Increasing one server's disk capacity",
        "Horizontal scaling adds more machines or instances, while vertical scaling increases the resources of an existing machine."
    ],

    [
        "load-balancing",
        "What is the main responsibility of a load balancer?",
        "Distribute incoming requests across suitable servers",
        "Store all application records",
        "Generate database passwords",
        "Compile application source code",
        "A load balancer distributes traffic among available backend servers."
    ],

    [
        "stateless",
        "Where should session information be kept to support stateless application servers?",
        "In shared session storage or an appropriate client token",
        "Only in one application server's memory",
        "Inside the load balancer's CPU",
        "In the application source code",
        "Keeping session state outside individual application processes allows multiple servers to handle subsequent requests."
    ],

    [
        "caching",
        "What happens during a cache hit?",
        "The requested information is found in the cache",
        "The database must always be searched",
        "The cache becomes unavailable",
        "All cached information is deleted",
        "A cache hit occurs when the requested value is already available in the cache, potentially avoiding a slower database operation."
    ],

    [
        "content-delivery",
        "Why does a CDN improve content delivery?",
        "It serves cacheable content from locations closer to users",
        "It removes the need for all backend servers",
        "It permanently increases user internet speed",
        "It converts every database into a cache",
        "CDN edge servers reduce network travel and can reduce the workload on the origin server."
    ],


    // CHAPTER 03: DATA & STORAGE

    [
        "sql-nosql",
        "Which feature is commonly associated with relational databases?",
        "Related tables connected through keys",
        "Only storing video files",
        "Storing everything in a single text document",
        "Having no defined data relationships",
        "Relational databases organize information into tables and support relationships through primary and foreign keys."
    ],

    [
        "indexes",
        "What is a disadvantage of creating too many database indexes?",
        "Additional storage and write maintenance costs",
        "All database reads become impossible",
        "The database loses every existing record",
        "SQL queries stop supporting filters",
        "Indexes can improve suitable reads, but they consume storage and must be maintained when relevant data changes."
    ],

    [
        "storage-engines",
        "What is the purpose of a Write-Ahead Log?",
        "Record changes before modified data pages are persisted",
        "Delete all records before a backup",
        "Encrypt every outgoing HTTP request",
        "Distribute requests between application servers",
        "Write-ahead logging records changes in advance so the database can use durable log records during recovery."
    ],

    [
        "replication",
        "What is database replication?",
        "Maintaining copies of data across database instances",
        "Dividing every record into unrelated columns",
        "Deleting duplicate customer accounts",
        "Compressing database passwords",
        "Replication maintains copies of data to improve availability and potentially distribute read traffic."
    ],

    [
        "sharding",
        "What does database sharding accomplish?",
        "Distributes different subsets of data across databases",
        "Creates identical copies of the entire database",
        "Combines every database into one file",
        "Removes the need for database queries",
        "Sharding divides data into partitions, with different shards responsible for different subsets of records."
    ],

    [
        "consistent-hashing",
        "What is an advantage of consistent hashing?",
        "It limits key reassignment when servers are added or removed",
        "It guarantees that servers never fail",
        "It encrypts every stored key",
        "It eliminates the need for data storage",
        "Consistent hashing changes ownership of affected hash ranges rather than requiring widespread key reassignment."
    ],

    [
        "unique-ids",
        "Which values are commonly combined in a Snowflake-style ID?",
        "Timestamp, worker ID and sequence number",
        "Username, password and email",
        "IP address, DNS name and port",
        "CPU speed, memory size and disk space",
        "Snowflake-style IDs combine time, worker identity and sequence information to generate distributed identifiers."
    ],

    [
        "cap",
        "During a network partition, what trade-off does the CAP theorem describe?",
        "Consistency versus availability",
        "Storage versus encryption",
        "CPU versus RAM",
        "Authentication versus authorization",
        "During a network partition, a distributed system cannot guarantee both CAP consistency and availability."
    ],

    [
        "consensus",
        "How many members form a majority in a three-server consensus group?",
        "Two members",
        "One member",
        "Four members",
        "Zero members",
        "A majority is more than half of the configured members. Two out of three members form a majority."
    ],

    [
        "transactions",
        "Which ACID property means all operations succeed together or none take effect?",
        "Atomicity",
        "Consistency",
        "Isolation",
        "Durability",
        "Atomicity prevents a transaction from leaving partially completed changes."
    ],

    [
        "files-media",
        "What is the purpose of a signed upload URL?",
        "Grant temporary permission to upload directly to storage",
        "Make every stored file permanently public",
        "Remove the need for authorization",
        "Convert images into database tables",
        "A signed URL grants limited permission to perform a specific storage operation for a configured period."
    ],


    // CHAPTER 04: COMMUNICATION

    [
        "rest-rpc-graphql",
        "Which API approach allows clients to specify the exact response fields they need?",
        "GraphQL",
        "DNS",
        "SMTP",
        "FTP",
        "GraphQL queries describe the fields and related information that the client wants to receive."
    ],

    [
        "queues",
        "What is the purpose of a dead-letter queue?",
        "Hold messages that could not be processed under the delivery policy",
        "Store successfully processed messages forever",
        "Increase server RAM",
        "Replace all application databases",
        "A dead-letter queue isolates messages that could not be processed so they can be investigated or recovered."
    ],

    [
        "pubsub",
        "What happens when an event is published to a topic with several independent subscriptions?",
        "Each relevant subscription can receive the event",
        "Only the publisher receives the event",
        "Every subscriber is automatically disconnected",
        "The event immediately deletes the topic",
        "Publish-subscribe communication allows multiple independent consumers to react to the same published event."
    ],

    [
        "realtime",
        "Which communication technique supports persistent two-way messaging?",
        "WebSockets",
        "Ordinary short polling",
        "Server-Sent Events",
        "DNS lookups",
        "WebSockets allow both the client and server to send messages over an established connection."
    ],


    // CHAPTER 05: RELIABILITY

    [
        "failover",
        "What is failover?",
        "Switching work from a failed component to a healthy alternative",
        "Deleting every backup server",
        "Increasing network latency",
        "Sending all requests to a failed server",
        "Failover restores functionality by redirecting work to an available replacement component."
    ],

    [
        "rate-limiting",
        "Which HTTP status commonly indicates that a client has exceeded a request limit?",
        "429 Too Many Requests",
        "200 OK",
        "301 Moved Permanently",
        "201 Created",
        "HTTP 429 indicates that the client has exceeded an applicable request limit."
    ],

    [
        "timeouts",
        "Why is exponential backoff used when retrying requests?",
        "To progressively increase waiting time between retries",
        "To send unlimited requests immediately",
        "To remove all request deadlines",
        "To permanently disconnect every client",
        "Exponential backoff reduces pressure on struggling services by increasing the delay between retry attempts."
    ],

    [
        "observability",
        "Which observability technique follows an individual request across multiple services?",
        "Distributed tracing",
        "Password hashing",
        "Database sharding",
        "Vertical scaling",
        "Distributed tracing records different parts of a request's journey and helps identify bottlenecks."
    ],


    // CHAPTER 06: ARCHITECTURE

    [
        "monolith",
        "What is a major advantage of microservices?",
        "Individual services can be deployed and scaled independently",
        "Network communication is never needed",
        "All distributed failures are eliminated",
        "Every service must be deployed together",
        "Microservices support independent deployment and scaling, although they introduce distributed-system complexity."
    ],

    [
        "discovery",
        "What is the purpose of a service registry?",
        "Maintain information used to locate service instances",
        "Store all customer transaction records",
        "Encrypt browser cookies",
        "Replace automated software testing",
        "A service registry helps clients or routing components discover available service instances."
    ],

    [
        "sagas",
        "What is a compensating transaction in a saga?",
        "A new business operation that counteracts an earlier operation",
        "A backup of the entire operating system",
        "A method for permanently disabling transactions",
        "An operation that increases network bandwidth",
        "For example, issuing a refund compensates for a payment that was completed before another saga step failed."
    ],

    [
        "batch-stream",
        "Which processing approach continuously handles arriving events?",
        "Stream processing",
        "Daily batch processing",
        "Manual database backups",
        "Static file hosting",
        "Stream processing handles continuously arriving events, while batch processing operates on collected datasets."
    ],


    // CHAPTER 07: SECURITY

    [
        "authentication",
        "What question does authentication answer?",
        "Who are you?",
        "Which database should be sharded?",
        "How much memory is available?",
        "Which resources are you permitted to edit?",
        "Authentication verifies identity. Authorization determines what that identity is permitted to do."
    ],

    [
        "authorization",
        "What does the principle of least privilege require?",
        "Grant only the permissions necessary to perform a task",
        "Grant administrator access to every user",
        "Allow users to choose their own permissions",
        "Disable all backend permission checks",
        "Least privilege reduces unnecessary access and limits the possible damage caused by mistakes or compromised credentials."
    ],

    [
        "encryption",
        "Which mechanism protects HTTPS application data during transmission?",
        "TLS",
        "Database indexing",
        "Load balancing",
        "Message queuing",
        "TLS protects network communication through encryption, integrity protection and authentication."
    ],


    // CHAPTER 08: SHIPPING

    [
        "testing",
        "Which testing approach verifies a complete user workflow?",
        "End-to-end testing",
        "Unit testing only",
        "Password testing",
        "Database replication",
        "End-to-end testing verifies a complete application workflow, such as logging in and completing a purchase."
    ],

    [
        "cicd",
        "What is a canary deployment?",
        "Releasing a new version to a small portion of production traffic first",
        "Immediately deleting the previous application version",
        "Deploying software without testing",
        "Releasing every version to all users simultaneously",
        "Canary deployments introduce a new version gradually so teams can monitor its behaviour before expanding the release."
    ],


    // CHAPTER 09: WHOLE SYSTEMS

    [
        "hld-lld",
        "What does High-Level Design primarily describe?",
        "The overall architecture and major system components",
        "Every individual line of source code",
        "Only the application's font choices",
        "Only individual variable names",
        "HLD describes the big-picture architecture, while LLD focuses on internal implementation details."
    ],

    [
        "url-shortener",
        "What information must a URL shortener store?",
        "A mapping between a short code and the original URL",
        "Every user's complete browsing history",
        "A copy of every destination website",
        "The source code of every browser",
        "The short code is used to retrieve the original URL and return a suitable HTTP redirect."
    ],

    [
        "news-feed",
        "What does fan-out on write mean?",
        "Prepare followers' feeds when a new post is published",
        "Build a feed only when a user requests it",
        "Delete a post after one user reads it",
        "Store every post in the user's browser only",
        "Fan-out on write prepares feed entries in advance, reducing work when followers later request their feeds."
    ],

    [
        "chat",
        "How should a messaging system handle an offline recipient?",
        "Store the accepted message and deliver or synchronize it later",
        "Delete the message immediately",
        "Prevent the sender from using the application",
        "Disable all other users' connections",
        "Reliable message storage and synchronization allow recipients to retrieve missed messages after reconnecting."
    ]
];


// ==========================================
// QUIZ STATE
// ==========================================

let practiceState = {

    scope: "all",

    questions: [],

    current: 0,

    correct: 0,

    answers: [],

    selected: null,

    finished: false
};


// Load previously saved best scores

let practiceBestScores = storage.get(
    "practice-best-scores",
    {}
);


// ==========================================
// RANDOMIZE AN ARRAY
// ==========================================

function shufflePractice(items) {

    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        const temporary = result[i];

        result[i] = result[j];

        result[j] = temporary;
    }

    return result;
}


// ==========================================
// GET CHAPTER NAME
// ==========================================

function practiceScopeName(scope) {

    if (scope === "all") {

        return "All 40 Lessons";
    }

    return chapters[Number(scope)][0];
}


// ==========================================
// START A NEW QUIZ
// ==========================================

function startPractice(scope = "all") {

    let filteredQuestions = practiceQuestions;


    // Filter questions by the selected chapter

    if (scope !== "all") {

        const chapterItems = chapters[Number(scope)][2];

        const lessonIds = chapterItems.map(
            item => item[0]
        );

        filteredQuestions = practiceQuestions.filter(
            question => lessonIds.includes(question[0])
        );
    }


    // Prepare questions and randomize answers

    const preparedQuestions = filteredQuestions.map(
        question => {

            return {

                lessonId: question[0],

                text: question[1],

                correctAnswer: question[2],

                options: shufflePractice([
                    question[2],
                    question[3],
                    question[4],
                    question[5]
                ]),

                explanation: question[6]
            };
        }
    );


    // Reset quiz state

    practiceState = {

        scope: scope,

        questions: shufflePractice(preparedQuestions),

        current: 0,

        correct: 0,

        answers: [],

        selected: null,

        finished: false
    };

    renderPractice();
}


// ==========================================
// CHECK SELECTED ANSWER
// ==========================================

function selectPracticeAnswer(answerIndex) {

    // Prevent answering the same question twice

    if (practiceState.selected !== null) {

        return;
    }

    const question =
        practiceState.questions[practiceState.current];

    const selectedAnswer =
        question.options[answerIndex];

    const isCorrect =
        selectedAnswer === question.correctAnswer;


    // Record answer

    practiceState.selected = answerIndex;

    practiceState.answers.push({

        lessonId: question.lessonId,

        question: question.text,

        selectedAnswer: selectedAnswer,

        correctAnswer: question.correctAnswer,

        explanation: question.explanation,

        correct: isCorrect
    });


    // Increase score if the answer is correct

    if (isCorrect) {

        practiceState.correct++;
    }

    renderPractice();
}


// ==========================================
// NEXT QUESTION
// ==========================================

function nextPracticeQuestion() {

    if (practiceState.selected === null) {

        return;
    }


    // Finish the quiz after the last question

    if (
        practiceState.current ===
        practiceState.questions.length - 1
    ) {

        finishPractice();

        return;
    }


    // Move to the next question

    practiceState.current++;

    practiceState.selected = null;

    renderPractice();
}


// ==========================================
// SAVE QUIZ RESULT
// ==========================================

function finishPractice() {

    practiceState.finished = true;

    const scope = practiceState.scope;

    const total = practiceState.questions.length;

    const score = practiceState.correct;

    const previousBest = practiceBestScores[scope];


    // Update best score

    if (!previousBest || score > previousBest.correct) {

        practiceBestScores[scope] = {

            correct: score,

            total: total
        };

        storage.set(
            "practice-best-scores",
            practiceBestScores
        );
    }

    renderPractice();
}


// ==========================================
// CREATE CHAPTER SELECTOR
// ==========================================

function practiceChapterOptions() {

    let html = `
        <option value="all">
            All 40 Lessons
        </option>
    `;

    chapters.forEach((chapter, index) => {

        const chapterName = chapter[0];

        const totalLessons = chapter[2].length;

        html += `
            <option value="${index}">
                ${esc(chapterName)} (${totalLessons})
            </option>
        `;
    });

    return html;
}


// ==========================================
// CREATE SCORE SUMMARY
// ==========================================

function practiceScoreSummary() {

    const total = practiceState.questions.length;

    const answered = practiceState.answers.length;

    const correct = practiceState.correct;

    const incorrect = answered - correct;

    const progress = total
        ? Math.round(answered / total * 100)
        : 0;

    const best = practiceBestScores[practiceState.scope];

    const bestText = best
        ? `${best.correct} / ${best.total}`
        : "—";


    return `
        <div class="practice-stats">

            <div class="practice-stat">

                <small>ANSWERED</small>

                <strong>${answered} / ${total}</strong>

            </div>

            <div class="practice-stat">

                <small>CORRECT</small>

                <strong class="practice-good">
                    ${correct}
                </strong>

            </div>

            <div class="practice-stat">

                <small>INCORRECT</small>

                <strong class="practice-bad">
                    ${incorrect}
                </strong>

            </div>

            <div class="practice-stat">

                <small>BEST SCORE</small>

                <strong>${bestText}</strong>

            </div>

        </div>

        <div class="practice-progress-label">

            <span>Quiz progress</span>

            <b>${progress}%</b>

        </div>

        <div class="practice-progress-track">

            <div
                class="practice-progress-fill"
                style="width: ${progress}%"
            ></div>

        </div>
    `;
}


// ==========================================
// CREATE CURRENT QUESTION CARD
// ==========================================

function practiceQuestionCard() {

    const question =
        practiceState.questions[practiceState.current];

    const lesson = catalog.find(
        item => item.id === question.lessonId
    );

    const answered = practiceState.selected !== null;

    const letters = ["A", "B", "C", "D"];


    // Create the four answer buttons

    const options = question.options.map(
        (option, index) => {

            let className = "practice-option";

            let symbol = "";


            // Highlight correct and incorrect answers

            if (answered) {

                if (option === question.correctAnswer) {

                    className += " correct";

                    symbol = "✓";

                } else if (
                    index === practiceState.selected
                ) {

                    className += " incorrect";

                    symbol = "✕";
                }
            }


            return `
                <button
                    class="${className}"
                    data-practice-answer="${index}"
                    ${answered ? "disabled" : ""}
                >

                    <span class="practice-letter">

                        ${letters[index]}

                    </span>

                    <span class="practice-option-text">

                        ${esc(option)}

                    </span>

                    <span class="practice-symbol">

                        ${symbol}

                    </span>

                </button>
            `;
        }
    ).join("");


    // Create feedback after answering

    let feedback = "";

    if (answered) {

        const result = practiceState.answers[
            practiceState.answers.length - 1
        ];

        feedback = `
            <div class="practice-feedback
                ${result.correct ? "success" : "error"}"
                role="status">

                <strong>

                    ${result.correct
                        ? "✓ Correct answer!"
                        : "✕ Incorrect answer"}

                </strong>

                <p>${esc(question.explanation)}</p>

                <button
                    class="practice-review-button"
                    data-review-lesson="${question.lessonId}"
                >
                    Review lesson →
                </button>

            </div>
        `;
    }


    const isLastQuestion =
        practiceState.current ===
        practiceState.questions.length - 1;


    return `
        <section class="practice-question-card">

            <div class="practice-question-header">

                <span class="practice-topic">

                    ${esc(lesson.chapter)}

                </span>

                <span>

                    QUESTION
                    ${practiceState.current + 1}
                    /
                    ${practiceState.questions.length}

                </span>

            </div>

            <div class="practice-lesson-name">

                ${esc(lesson.title)}

            </div>

            <h2>${esc(question.text)}</h2>

            <div class="practice-options">

                ${options}

            </div>

            ${feedback}

            <div class="practice-question-footer">

                <button id="practice-restart">

                    ↻ Restart quiz

                </button>

                <button
                    id="practice-next"
                    class="practice-primary"
                    ${answered ? "" : "disabled"}
                >

                    ${isLastQuestion
                        ? "View results →"
                        : "Next question →"}

                </button>

            </div>

        </section>
    `;
}


// ==========================================
// CREATE FINAL RESULT SCREEN
// ==========================================

function practiceResultCard() {

    const total = practiceState.questions.length;

    const correct = practiceState.correct;

    const incorrect = total - correct;

    const percentage = Math.round(
        correct / total * 100
    );

    let message = "";


    // Select a result message

    if (percentage === 100) {

        message = "Excellent! Every answer is correct.";

    } else if (percentage >= 80) {

        message = "Great work! You understand most concepts.";

    } else if (percentage >= 60) {

        message = "Good progress! Review a few more lessons.";

    } else {

        message = "Keep practicing and review the related lessons.";
    }


    // Create answer review cards

    const review = practiceState.answers.map(
        (answer, index) => {

            return `
                <div class="practice-result-item">

                    <div class="practice-result-question">

                        <span class="${answer.correct
                            ? "practice-good"
                            : "practice-bad"}">

                            ${answer.correct ? "✓" : "✕"}

                        </span>

                        <b>
                            ${index + 1}.
                            ${esc(answer.question)}
                        </b>

                    </div>

                    <p>

                        Your answer:
                        ${esc(answer.selectedAnswer)}

                    </p>

                    ${answer.correct ? "" : `
                        <p class="practice-good">

                            Correct answer:
                            ${esc(answer.correctAnswer)}

                        </p>
                    `}

                    <p>${esc(answer.explanation)}</p>

                    <button
                        data-review-lesson="${answer.lessonId}"
                        class="practice-review-button"
                    >

                        Review lesson →

                    </button>

                </div>
            `;
        }
    ).join("");


    return `
        <section class="practice-result-card">

            <div class="practice-result-icon">

                ${percentage >= 80 ? "★" : "✓"}

            </div>

            <h2>Quiz Completed!</h2>

            <div class="practice-final-score">

                ${percentage}%

            </div>

            <p>${esc(message)}</p>

            <div class="practice-result-summary">

                <div>

                    <strong>${total}</strong>

                    <small>Total questions</small>

                </div>

                <div>

                    <strong class="practice-good">
                        ${correct}
                    </strong>

                    <small>Correct</small>

                </div>

                <div>

                    <strong class="practice-bad">
                        ${incorrect}
                    </strong>

                    <small>Incorrect</small>

                </div>

            </div>

            <button
                id="practice-restart"
                class="practice-primary"
            >

                ↻ Practice again

            </button>

        </section>

        <section class="practice-answer-review">

            <h2>Review your answers</h2>

            ${review}

        </section>
    `;
}


// ==========================================
// RENDER THE PRACTICE SECTION
// ==========================================

function renderPractice() {

    const container = document.getElementById("extra");


    // Initialize the first quiz

    if (practiceState.questions.length === 0) {

        startPractice("all");

        return;
    }


    container.innerHTML = `

        <div class="practice-page">

            <div class="practice-page-header">

                <div class="practice-eyebrow">

                    SYSTEM DESIGN / PRACTICE

                </div>

                <h1>Practice</h1>

                <p>

                    Test your system design knowledge,
                    review your mistakes and improve your understanding.

                </p>

            </div>


            <div class="practice-toolbar">

                <div class="practice-select-group">

                    <label for="practice-chapter">

                        SELECT CHAPTER

                    </label>

                    <select id="practice-chapter">

                        ${practiceChapterOptions()}

                    </select>

                </div>

                <button
                    id="practice-start"
                    class="practice-primary"
                >

                    Start new quiz →

                </button>

            </div>


            <div class="practice-current-scope">

                Current quiz:

                <b>
                    ${esc(practiceScopeName(practiceState.scope))}
                </b>

            </div>


            ${practiceScoreSummary()}


            ${practiceState.finished
                ? practiceResultCard()
                : practiceQuestionCard()}

        </div>
    `;


    // Select the current chapter

    document.getElementById(
        "practice-chapter"
    ).value = practiceState.scope;


    // Start quiz button

    document.getElementById(
        "practice-start"
    ).onclick = function () {

        const scope = document.getElementById(
            "practice-chapter"
        ).value;

        startPractice(scope);
    };


    // Handle answer button clicks

    container.querySelectorAll(
        "[data-practice-answer]"
    ).forEach(button => {

        button.onclick = function () {

            selectPracticeAnswer(
                Number(button.dataset.practiceAnswer)
            );
        };
    });


    // Next question button

    const nextButton =
        document.getElementById("practice-next");

    if (nextButton) {

        nextButton.onclick = nextPracticeQuestion;
    }


    // Restart quiz button

    document.getElementById(
        "practice-restart"
    ).onclick = function () {

        startPractice(practiceState.scope);
    };


    // Open the relevant lesson for revision

    container.querySelectorAll(
        "[data-review-lesson]"
    ).forEach(button => {

        button.onclick = function () {

            go(button.dataset.reviewLesson);
        };
    });
}


// ==========================================
// CONNECT WITH THE EXISTING APPLICATION
// ==========================================

// Preserve the original rendering function

const originalRenderExtra = renderExtra;


// Replace only the Practice section

renderExtra = function (selectedTab) {

    if (selectedTab === "practice") {

        document.getElementById("extra").onclick = null;

        renderPractice();

    } else {

        originalRenderExtra(selectedTab);
    }
};
