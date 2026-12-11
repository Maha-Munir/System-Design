
// ==========================================
// INTERFACE AND LANGUAGE SETTINGS
// ==========================================


// Load the previously selected language

let interfaceLanguage = storage.get(
    "interface-language",
    "en"
);


// ==========================================
// ROMAN URDU TRANSLATIONS
// ==========================================

const interfaceTranslations = {

    // Main navigation

    "▣ Learn": "▣ Seekhein",

    "⚙ Practice": "⚙ Mashq",

    "▤ Design Lab": "▤ Design Lab",

    "▦ Cheatsheets": "▦ Mukhtasar Notes",

    "Practice": "Mashq",

    "Cheatsheets": "Mukhtasar Notes",


    // Course sidebar

    "▰ Course": "▰ Course",

    "40 lessons": "40 sabaq",

    "PROGRESS": "TARAKKI",

    "Course progress": "Course ki tarakki",

    "Foundations": "Bunyadi Concepts",

    "Scaling": "Scaling",

    "Data & Storage": "Data aur Storage",

    "Communication": "Communication",

    "Reliability": "Bharosamandi",

    "Architecture": "Architecture",

    "Security": "Hifazat",

    "Shipping": "Software Release",

    "Whole Systems": "Mukammal Systems",


    // Lesson interface

    "IN THIS LESSON": "IS SABAQ MEIN",

    "YOU'LL LEARN": "AAP KYA SEEKHEIN GE",

    "KEY IDEA": "AHAM BAAT",

    "WATCH OUT": "DHYAN DEIN",

    "WHAT CHANGED": "KYA BADLA",

    "SETUP": "SHURUAAT",

    "PROBLEM": "MASLA",

    "SOLUTION": "HAL",

    "TECHNIQUE": "TAREEQA",

    "RECAP": "KHULASA",

    "Beginner": "Bunyadi",

    "Intermediate": "Darmiyani",

    "Advanced": "Advanced",

    "← Back": "← Peechay",

    "Next →": "Aagay →",

    "Complete lesson ✓": "Sabaq mukammal ✓",

    "Next lesson →": "Agla sabaq →",

    "↻ Replay": "↻ Dobara chalayein",

    "Ⅱ Pause": "Ⅱ Rokein",

    "▶ Play": "▶ Chalayein",

    "request": "darkhwast",

    "response": "jawab",

    "failed request": "nakaam darkhwast",

    "No matching lessons.": "Koi sabaq nahi mila.",


    // New lesson layout

    "Learn": "Seekhein",

    "Design Lab": "Design Lab",

    "Course": "Course",

    "Replay": "Dobara chalayein",

    "Pause": "Rokein",

    "Play": "Chalayein",

    "Back": "Peechay",

    "Setup": "Shuruaat",

    "Problem": "Masla",

    "Solution": "Hal",

    "Technique": "Tareeqa",

    "Trade-off": "Len-den",

    "Insight": "Gehri baat",

    "Recap": "Khulasa",

    "Watch out": "Dhyan dein",

    "Good to know": "Jaanna mufeed hai",

    "Key idea": "Aham baat",

    "Coming up": "Aagay kya hai",

    "Course complete": "Course mukammal",

    "beginner": "bunyadi",

    "intermediate": "darmiyani",

    "advanced": "advanced",


    // Practice controls

    "SELECT CHAPTER": "CHAPTER CHUNEIN",

    "All 40 Lessons": "Tamam 40 Sabaq",

    "Start new quiz →": "Naya quiz shuru karein →",

    "Current quiz:": "Maujooda quiz:",

    "ANSWERED": "JAWAB DIYE",

    "CORRECT": "SAHI",

    "INCORRECT": "GHALAT",

    "BEST SCORE": "BEHTAREEN SCORE",

    "Quiz progress": "Quiz ki tarakki",

    "✓ Correct answer!": "✓ Sahi jawab!",

    "✕ Incorrect answer": "✕ Ghalat jawab",

    "Review lesson →": "Sabaq dobara dekhein →",

    "↻ Restart quiz": "↻ Quiz dobara shuru karein",

    "Next question →": "Agla sawal →",

    "View results →": "Nateeja dekhein →",

    "Quiz Completed!": "Quiz mukammal!",

    "Total questions": "Kul sawalat",

    "Correct": "Sahi",

    "Incorrect": "Ghalat",

    "↻ Practice again": "↻ Dobara mashq karein",

    "Review your answers": "Apne jawab dekhein",


    // Design Lab controls

    "Save design": "Design save karein",

    "Load": "Kholein",

    "Delete saved": "Saved design mitayein",

    "Select a saved design": "Saved design chunein",

    "ARCHITECTURE TEMPLATES": "ARCHITECTURE TEMPLATES",

    "Blank canvas": "Khali canvas",

    "Load template": "Template kholein",

    "COMPONENTS": "COMPONENTS",

    "ONLINE": "ONLINE",

    "OFFLINE": "OFFLINE",

    "HEALTHY LINKS": "SAHI CONNECTIONS",

    "ADD COMPONENTS": "COMPONENTS SHAMIL KAREIN",

    "Connect selected": "Selected components jorein",

    "Delete selected": "Selected components mitayein",

    "Clear canvas": "Canvas saaf karein",

    "Start building": "Design banana shuru karein",

    "Component properties": "Component ki properties",

    "Component name": "Component ka naam",

    "Component type": "Component ki qisam",

    "Health status": "Health status",

    "Apply name": "Naam tabdeel karein",

    "Simulate failure": "Failure simulate karein",

    "Recover component": "Component recover karein",

    "Connections": "Connections",

    "Remove connection": "Connection hatayein",

    "Response traffic": "Response traffic",

    "Request": "Darkhwast",

    "Response": "Jawab",

    "Failure": "Nakaami",

    "How to use Design Lab": "Design Lab kaise use karein",


    // Cheatsheet controls

    "CHAPTERS": "CHAPTERS",

    "LESSONS": "SABAQ",

    "REFERENCE CARDS": "REFERENCE CARDS",

    "SEARCH CONCEPTS": "CONCEPTS TALASH KAREIN",

    "FILTER BY CHAPTER": "CHAPTER KE MUTABIQ",

    "All chapters": "Tamam chapters",

    "Clear filters": "Filters saaf karein",

    "Expand all": "Sab kholein",

    "Collapse all": "Sab band karein",

    "IMPORTANT POINTS": "AHAM POINTS",

    "PRACTICAL EXAMPLE": "AMALI MISAAL",

    "QUICK REFERENCE": "MUKHTASAR NOTES",

    "Important points, example and reference":
        "Aham points, misaal aur notes",

    "View animated lesson →": "Animated sabaq dekhein →",

    "Copy notes": "Notes copy karein",

    "Copied ✓": "Copy ho gaya ✓",

    "No matching cheatsheets": "Koi matching notes nahi mile"
};


// ==========================================
// TRANSLATE DYNAMIC INTERFACE TEXT
// ==========================================

function translateInterfaceText(text) {

    const value = text.trim();


    // Translate known labels

    if (
        Object.prototype.hasOwnProperty.call(
            interfaceTranslations,
            value
        )
    ) {

        return interfaceTranslations[value];
    }


    // Example: Next: Cache hit →

    if (value.startsWith("Next: ")) {

        return value.replace(
            "Next: ",
            "Agla: "
        );
    }


    // Example: STEP 2 / 8

    if (/^STEP \d+ \/ \d+$/.test(value)) {

        return value.replace(
            "STEP",
            "MARHALA"
        );
    }


    // Example: Step 2 of 8

    if (/^Step \d+ of \d+$/.test(value)) {

        return value
            .replace("Step", "Marhala")
            .replace("of", "mein se");
    }


    // Example: 03. Data & Storage

    const chapterMatch = value.match(
        /^(\d+\.\s+)(.+)$/
    );

    if (chapterMatch) {

        const translatedChapter =
            interfaceTranslations[chapterMatch[2]];

        if (translatedChapter) {

            return chapterMatch[1] +
                translatedChapter;
        }
    }


    // Example: Foundations (3)

    const optionMatch = value.match(
        /^(.+)\s+\((\d+)\)$/
    );

    if (optionMatch) {

        const translatedChapter =
            interfaceTranslations[optionMatch[1]];

        if (translatedChapter) {

            return translatedChapter +
                " (" + optionMatch[2] + ")";
        }
    }


    // Example: 8 steps

    if (/\d+\s+steps$/.test(value)) {

        return value.replace(
            "steps",
            "marahil"
        );
    }


    // Example: 4 of 40 lessons

    if (/^\d+ of \d+ lessons$/.test(value)) {

        return value
            .replace("of", "mein se")
            .replace("lessons", "sabaq");
    }


    // Example: QUESTION 2 / 40

    if (/^QUESTION\s+\d+\s*\/\s*\d+$/.test(value)) {

        return value.replace(
            "QUESTION",
            "SAWAL"
        );
    }


    // Example: ▥ Beginner

    if (value.includes("Beginner")) {

        return value.replace(
            "Beginner",
            "Bunyadi"
        );
    }

    if (value.includes("Intermediate")) {

        return value.replace(
            "Intermediate",
            "Darmiyani"
        );
    }


    // Keep text unchanged if no translation exists

    return value;
}


// ==========================================
// PRESERVE ORIGINAL ENGLISH TEXT
// ==========================================

// Remember the original text so users can
// switch back to English at any time.

const interfaceOriginalText = new WeakMap();


function translateInterfaceNode(node) {

    const currentText = node.nodeValue;

    if (!currentText || !currentText.trim()) {

        return;
    }

    const previous =
        interfaceOriginalText.get(node);

    let original;


    // Reuse the original text if we translated
    // this node previously

    if (
        previous &&
        previous.rendered === currentText
    ) {

        original = previous.original;

    } else {

        original = currentText;
    }


    const translated =
        interfaceLanguage === "ur"

            ? original.replace(
                original.trim(),
                translateInterfaceText(original)
            )

            : original;


    interfaceOriginalText.set(node, {

        original: original,

        rendered: translated
    });


    // Avoid unnecessary DOM changes

    if (node.nodeValue !== translated) {

        node.nodeValue = translated;
    }
}


// ==========================================
// TRANSLATE SPECIFIC INTERFACE ELEMENTS
// ==========================================

function updateInterfaceLanguage() {

    const selectors = [

        // Main navigation

        "#topnav button",

        ".coursehead b",

        ".coursehead small",

        "#courseprogress b",

        "#progressdialog h2",

        "#progressdetails .progressrow span",

        ".chapterhead > span:nth-child(3)",

        "#searchresults p",


        // Learn section

        "#badges span",

        "#stepcount",

        "#tag",

        "#keylabel",

        ".changehead",

        ".timelinehead b",

        "#timelinecount",

        "#back",

        "#next",

        "#replay",

        "#pause",

        "#legend span",

        ".objectives > b",


        // Practice section

        ".practice-page-header h1",

        ".practice-select-group label",

        "#practice-chapter option",

        "#practice-start",

        ".practice-current-scope",

        ".practice-stat small",

        ".practice-progress-label span",

        ".practice-question-header",

        ".practice-feedback strong",

        ".practice-review-button",

        "#practice-restart",

        "#practice-next",

        ".practice-result-card h2",

        ".practice-result-summary small",

        ".practice-answer-review h2",


        // Design Lab

        "#design-save",

        "#design-load",

        "#design-remove-saved",

        "#design-saved option[value='']",

        ".design-templatebar label",

        "#design-template option",

        "#design-use-template",

        ".design-stat small",

        ".design-componentbar small",

        ".design-actions button",

        "#design-empty h3",

        ".design-panel h3",

        ".design-panel label",

        "#design-rename",

        "#design-fail",

        "#design-recover",

        ".design-remove",

        ".design-legend span",

        ".design-instructions h3",


        // Cheatsheets

        ".cheat-page-header h1",

        ".cheat-stat small",

        ".cheat-toolbar label",

        "#cheat-chapter-filter option",

        "#cheat-result-count",

        "#cheat-reset",

        "#cheat-expand",

        ".cheat-details summary",

        ".cheat-detail-content h4",

        ".cheat-card-footer button",

        ".cheat-empty h3",

        "#cheat-reset-empty"
    ];


    // Update text nodes without removing icons,
    // buttons or existing click handlers

    document.querySelectorAll(
        selectors.join(",")
    ).forEach(element => {

        const walker = document.createTreeWalker(

            element,

            NodeFilter.SHOW_TEXT
        );

        const textNodes = [];

        let node;

        while ((node = walker.nextNode())) {

            textNodes.push(node);
        }

        textNodes.forEach(
            translateInterfaceNode
        );
    });


    // Translate search placeholders

    const search = document.getElementById(
        "search"
    );

    search.placeholder = interfaceLanguage === "ur"

        ? "Sabaq talash karein..."

        : "Search lessons & concepts…";


    const cheatSearch = document.getElementById(
        "cheat-search"
    );

    if (cheatSearch) {

        cheatSearch.placeholder =
            interfaceLanguage === "ur"

                ? "Concepts talash karein..."

                : "Search caching, CAP, Kafka...";
    }
}


// ==========================================
// CHANGE AND SAVE THE LANGUAGE
// ==========================================

function setInterfaceLanguage(language) {

    interfaceLanguage = language === "ur"

        ? "ur"

        : "en";

    storage.set(
        "interface-language",
        interfaceLanguage
    );

    document.getElementById(
        "interface-language"
    ).value = interfaceLanguage;

    updateInterfaceLanguage();
}


// ==========================================
// CREATE LANGUAGE DROPDOWN
// ==========================================

function createInterfaceLanguageSelector() {

    const themeButton = document.getElementById(
        "theme"
    );

    const select = document.createElement(
        "select"
    );

    select.id = "interface-language";

    select.title = "Interface language";

    select.setAttribute(
        "aria-label",
        "Interface language"
    );

    select.innerHTML = `

        <option value="en">
            EN
        </option>

        <option value="ur">
            UR
        </option>
    `;


    // Place before the dark mode button

    themeButton.parentNode.insertBefore(
        select,
        themeButton
    );

    select.value = interfaceLanguage;


    // Explain available languages

    select.options[0].title = "English";

    select.options[1].title = "Roman Urdu";


    select.onchange = function () {

        setInterfaceLanguage(this.value);
    };
}


// ==========================================
// IMPROVE THE ANIMATION LEGEND
// ==========================================

// The original legend only showed request
// and failed request traffic.

function updateInterfaceLegend() {

    const legend = document.getElementById(
        "legend"
    );

    if (
        !legend ||
        legend.querySelector(".response-legend")
    ) {

        return;
    }

    const response = document.createElement(
        "span"
    );

    response.innerHTML = `

        <i class="response-legend"></i>
        response
    `;

    const failed = legend.querySelector(
        ".failed"
    );

    if (failed) {

        legend.insertBefore(
            response,
            failed.parentElement
        );

    } else {

        legend.appendChild(response);
    }
}


// ==========================================
// KEEP THE CURRENT TIMELINE STEP VISIBLE
// ==========================================

function updateInterfaceTimeline() {

    const timeline = document.getElementById(
        "timeline"
    );

    const activeStep = timeline.querySelector(
        ".tstep.active"
    );

    if (!activeStep) {

        return;
    }

    const left = activeStep.offsetLeft;

    const right =
        left + activeStep.offsetWidth;

    const visibleLeft = timeline.scrollLeft;

    const visibleRight =
        visibleLeft + timeline.clientWidth;


    // Scroll only the timeline, not the page

    if (left < visibleLeft) {

        timeline.scrollLeft = left;

    } else if (right > visibleRight) {

        timeline.scrollLeft =
            right - timeline.clientWidth;
    }
}


// ==========================================
// WATCH FOR LESSON AND TAB CHANGES
// ==========================================

// The existing application replaces interface
// text when lessons, quiz questions and tabs change.
//
// A MutationObserver detects these changes.

let interfaceUpdateScheduled = false;


const interfaceObserver = new MutationObserver(

    function () {

        if (interfaceUpdateScheduled) {

            return;
        }

        interfaceUpdateScheduled = true;

        requestAnimationFrame(function () {

            interfaceUpdateScheduled = false;

            updateInterfaceLanguage();

            updateInterfaceTimeline();
        });
    }
);


// ==========================================
// INITIALIZE INTERFACE
// ==========================================

createInterfaceLanguageSelector();

updateInterfaceLegend();

setInterfaceLanguage(interfaceLanguage);

updateInterfaceTimeline();


// Observe text and HTML changes.
//
// Attribute changes are excluded so moving
// animation packets do not trigger translations.

interfaceObserver.observe(document.body, {

    childList: true,

    characterData: true,

    subtree: true
});
