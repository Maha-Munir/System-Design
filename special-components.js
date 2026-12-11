
// ==========================================
// SPECIALIZED ISOMETRIC COMPONENTS
// ==========================================


// Preserve our original component renderer

const drawOriginalComponent = drawComponent;


// ==========================================
// COMPONENT COLOURS
// ==========================================

const specialPalettes = {

    pages: [
        "#e9e0f5", "#cbbbe5", "#bca8d9"
    ],

    btree: [
        "#e3eddd", "#b9d7a7", "#a7c594"
    ],

    ring: [
        "#dce9f5", "#adc6e2", "#9ebbdc"
    ],

    wal: [
        "#fae3c4", "#efbf8d", "#e5a976"
    ],

    sstable: [
        "#e9e0f5", "#cbbbe5", "#bca8d9"
    ],

    bucket: [
        "#e9efd4", "#c9dc9d", "#bacd87"
    ],

    firewall: [
        "#f5dbd8", "#dfa5a0", "#cf8d89"
    ],

    cdn: [
        "#dce9f5", "#adc6e2", "#9ebbdc"
    ],

    file: [
        "#e9e0f5", "#cbbbe5", "#bca8d9"
    ],

    vault: [
        "#e9efd4", "#c9dc9d", "#bacd87"
    ],

    broker: [
        "#fae3c4", "#efbf8d", "#e5a976"
    ],

    monitor: [
        "#dce9f5", "#adc6e2", "#9ebbdc"
    ],

    breaker: [
        "#fae3c4", "#efbf8d", "#e5a976"
    ],

    gateway: [
        "#dce9f5", "#adc6e2", "#9ebbdc"
    ]
};


// ==========================================
// IDENTIFY SPECIAL COMPONENTS
// ==========================================

function getSpecialType(node) {

    // Explicitly assigned specialized type

    if (
        Object.prototype.hasOwnProperty.call(
            specialPalettes,
            node.type
        )
    ) {
        return node.type;
    }


    // Identify existing components by their labels

    const label = String(node.label || "")
        .toLowerCase();


    if (/b[- ]?tree/.test(label)) {
        return "btree";
    }

    if (/hash ring|consistent hashing ring/.test(label)) {
        return "ring";
    }

    if (/write.ahead log|\bwal\b/.test(label)) {
        return "wal";
    }

    if (/sstable|lsm.tree/.test(label)) {
        return "sstable";
    }

    if (/disk pages|data pages|data file/.test(label)) {
        return "pages";
    }

    if (/token bucket|tokens left|refill tokens/.test(label)) {
        return "bucket";
    }

    if (/firewall/.test(label)) {
        return "firewall";
    }

    if (/\bcdn\b|edge server/.test(label)) {
        return "cdn";
    }

    if (/object storage|file storage|private object/.test(label)) {
        return "file";
    }

    if (/secrets manager|secrets vault|key management/.test(label)) {
        return "vault";
    }

    if (/message broker|event broker/.test(label)) {
        return "broker";
    }

    if (/dashboard|health monitor|alert manager|trace collector/.test(label)) {

        // Do not mistake an admin dashboard
        // for a monitoring component.

        if (!/admin dashboard/.test(label)) {
            return "monitor";
        }
    }

    if (/circuit breaker|circuit open|trial request/.test(label)) {
        return "breaker";
    }

    if (/api gateway/.test(label)) {
        return "gateway";
    }

    return null;
}


// ==========================================
// COMMON DRAWING HELPERS
// ==========================================


// Draw a line or path

function specialPath(group, path, options = {}) {

    return S("path", {

        d: path,

        fill: "none",

        stroke: ink,

        "stroke-width": 2,

        "stroke-linejoin": "round",

        "stroke-linecap": "round",

        ...options

    }, group);
}


// Draw a rectangle

function specialRect(
    group, x, y, width, height, fill, radius = 4
) {

    return S("rect", {

        x: x,

        y: y,

        width: width,

        height: height,

        rx: radius,

        fill: fill,

        stroke: ink,

        "stroke-width": 1.8

    }, group);
}


// Draw a circle

function specialCircle(group, x, y, radius, fill) {

    return S("circle", {

        cx: x,

        cy: y,

        r: radius,

        fill: fill,

        stroke: ink,

        "stroke-width": 1.8

    }, group);
}


// Draw a soft shadow

function specialShadow(group) {

    S("ellipse", {

        cx: 2,

        cy: 53,

        rx: 67,

        ry: 13,

        fill: "#50432a",

        "fill-opacity": 0.11

    }, group);
}


// ==========================================
// ISOMETRIC CUBE
// ==========================================

function specialCube(group, colors) {

    specialShadow(group);


    // Main body

    specialPath(

        group,

        "M-64 -17 " +
        "Q-64 -28 -54 -34 " +
        "L-10 -58 " +
        "Q0 -64 10 -58 " +
        "L54 -34 " +
        "Q64 -28 64 -17 " +
        "V24 " +
        "Q64 35 54 41 " +
        "L10 65 " +
        "Q0 71 -10 65 " +
        "L-54 41 " +
        "Q-64 35 -64 24Z",

        {
            fill: colors[1],
            "stroke-width": 2.4
        }
    );


    // Right face

    specialPath(

        group,

        "M0 8 L62 -25 V24 " +
        "Q62 34 53 39 " +
        "L9 63 Q4 66 0 66Z",

        {
            fill: colors[2],
            stroke: "none"
        }
    );


    // Top face

    specialPath(

        group,

        "M-62 -20 " +
        "Q-62 -28 -53 -33 " +
        "L-10 -56 " +
        "Q0 -62 10 -56 " +
        "L53 -33 " +
        "Q62 -28 62 -20 " +
        "L0 12Z",

        {
            fill: colors[0],
            stroke: "none"
        }
    );


    // Highlight edges

    specialPath(

        group,

        "M-61 -21 L0 12 L61 -21",

        {
            stroke: "#ffffff",
            "stroke-width": 1.4
        }
    );
}


// ==========================================
// FLAT ISOMETRIC STORAGE BLOCK
// ==========================================

function specialTile(group, x, y, colors, scale = 1) {

    const tile = S("g", {

        transform:
            `translate(${x} ${y}) scale(${scale})`

    }, group);


    // Lower face

    specialPath(

        tile,

        "M-24 -5 L0 -19 L24 -5 " +
        "V5 Q24 9 20 11 " +
        "L0 23 L-20 11 " +
        "Q-24 9 -24 5Z",

        {
            fill: colors[1],
            "stroke-width": 1.7
        }
    );


    // Top face

    specialPath(

        tile,

        "M-24 -5 L0 -19 L24 -5 L0 9Z",

        {
            fill: colors[0],
            "stroke-width": 1.5
        }
    );

    return tile;
}


// ==========================================
// 1. DISK PAGES
// ==========================================

function drawDiskPages(group, node, colors) {

    specialShadow(group);


    // Draw several pages diagonally

    for (let i = 0; i < 5; i++) {

        specialTile(

            group,

            -48 + i * 24,

            -25 + i * 10,

            colors,

            0.65
        );
    }


    // Outline the data file

    specialPath(

        group,

        "M-70 -30 L-48 -46 " +
        "L72 15 L48 32Z",

        {
            "stroke-dasharray": "5 4",
            "stroke-width": 1.3,
            stroke: "#958d83"
        }
    );

    text(group, 0, -63, "DATA PAGES", 12, 700);
}


// ==========================================
// 2. B-TREE
// ==========================================

function drawBTree(group, node, colors) {

    specialShadow(group);


    // Root node connections

    specialPath(group, "M0 -25 L-38 6");

    specialPath(group, "M0 -25 L38 6");


    // Child node connections

    specialPath(group, "M-38 18 L-56 38");

    specialPath(group, "M-38 18 L-18 38");

    specialPath(group, "M38 18 L18 38");

    specialPath(group, "M38 18 L56 38");


    // Root

    specialRect(
        group, -21, -48, 42, 25,
        colors[0]
    );

    text(group, 0, -31, "50", 14, 700);


    // Branches

    specialRect(
        group, -58, 0, 40, 22,
        colors[1]
    );

    specialRect(
        group, 18, 0, 40, 22,
        colors[1]
    );

    text(group, -38, 15, "25", 12, 700);

    text(group, 38, 15, "75", 12, 700);


    // Leaf nodes

    const leaves = [-56, -18, 18, 56];

    leaves.forEach((x, index) => {

        specialRect(
            group, x - 12, 36,
            24, 18, colors[0], 3
        );

        text(
            group,
            x,
            49,
            [10, 30, 60, 90][index],
            10,
            700
        );
    });
}


// ==========================================
// 3. CONSISTENT HASH RING
// ==========================================

function drawHashRing(group, node, colors) {

    specialShadow(group);


    // Ring

    S("circle", {

        cx: 0,

        cy: 0,

        r: 52,

        fill: colors[0],

        stroke: ink,

        "stroke-width": 2,

        "stroke-dasharray": "5 4"

    }, group);


    // Inner ring

    S("circle", {

        cx: 0,

        cy: 0,

        r: 37,

        fill: "#faf5ec",

        stroke: colors[2],

        "stroke-width": 1.5

    }, group);


    // Server positions

    const positions = [

        {
            angle: -90,
            label: "A",
            color: "#adc6e2"
        },

        {
            angle: 30,
            label: "B",
            color: "#b9d7a7"
        },

        {
            angle: 150,
            label: "C",
            color: "#cbbbe5"
        }
    ];

    positions.forEach(server => {

        const radians =
            server.angle * Math.PI / 180;

        const x = Math.cos(radians) * 52;

        const y = Math.sin(radians) * 52;

        specialCircle(
            group, x, y, 12, server.color
        );

        text(
            group,
            x,
            y + 4,
            server.label,
            12,
            700
        );
    });


    // Key positions

    [-50, 65, 200].forEach(angle => {

        const radians = angle * Math.PI / 180;

        specialCircle(

            group,

            Math.cos(radians) * 52,

            Math.sin(radians) * 52,

            4,

            "#efbf8d"
        );
    });

    text(group, 0, -2, "HASH", 13, 700);

    text(group, 0, 15, "RING", 12, 700);
}


// ==========================================
// 4. WRITE-AHEAD LOG
// ==========================================

function drawWriteAheadLog(group, node, colors) {

    specialShadow(group);


    // Log container

    specialRect(

        group,

        -61, -50,

        122, 105,

        colors[0],

        8
    );


    // Log header

    text(group, 0, -32, "WAL", 15, 700);


    // Individual log entries

    for (let i = 0; i < 3; i++) {

        const y = -20 + i * 23;

        specialRect(

            group,

            -49, y,

            98, 18,

            colors[1],

            3
        );

        text(

            group,

            -30,

            y + 13,

            String(i + 1).padStart(3, "0"),

            10,

            700
        );

        specialPath(

            group,

            `M-8 ${y + 6} H37 ` +
            `M-8 ${y + 12} H25`,

            {
                "stroke-width": 1.1
            }
        );
    }
}


// ==========================================
// 5. SSTABLES
// ==========================================

function drawSSTables(group, node, colors) {

    specialShadow(group);


    // Stack sorted storage blocks

    for (let i = 0; i < 4; i++) {

        specialTile(

            group,

            0,

            36 - i * 21,

            colors,

            2
        );
    }

    text(group, 0, -40, "SST", 12, 700);
}


// ==========================================
// 6. TOKEN BUCKET
// ==========================================

function drawTokenBucket(group, node, colors) {

    specialShadow(group);


    // Bucket body

    specialPath(

        group,

        "M-55 -32 L-43 43 " +
        "Q0 69 43 43 " +
        "L55 -32Z",

        {
            fill: colors[1]
        }
    );


    // Bucket opening

    S("ellipse", {

        cx: 0,

        cy: -32,

        rx: 55,

        ry: 22,

        fill: colors[0],

        stroke: ink,

        "stroke-width": 2

    }, group);


    // Empty bucket if no tokens remain

    const empty = /0 tokens|empty/i.test(
        node.label
    );

    const count = empty ? 0 : 7;


    // Draw individual tokens

    for (let i = 0; i < count; i++) {

        const x = -30 + (i % 4) * 20;

        const y = -36 +
            Math.floor(i / 4) * 15;

        specialCircle(

            group,

            x,

            y,

            8,

            "#efbf8d"
        );

        text(group, x, y + 3, "T", 9, 700);
    }

    text(

        group,

        0,

        24,

        empty ? "EMPTY" : "TOKENS",

        13,

        700
    );
}


// ==========================================
// 7. FIREWALL
// ==========================================

function drawFirewall(group, node, colors) {

    specialShadow(group);


    // Wall

    specialRect(

        group,

        -61, -43,

        122, 86,

        colors[1],

        5
    );


    // Horizontal brick lines

    [-15, 13].forEach(y => {

        specialPath(

            group,

            `M-61 ${y} H61`,

            {
                stroke: "#faf0e9"
            }
        );
    });


    // Vertical brick lines

    specialPath(

        group,

        "M-20 -43 V-15 " +
        "M22 -43 V-15 " +
        "M0 -15 V13 " +
        "M-40 -15 V13 " +
        "M40 -15 V13 " +
        "M-20 13 V43 " +
        "M22 13 V43",

        {
            stroke: "#faf0e9"
        }
    );


    // Security shield

    specialPath(

        group,

        "M0 -33 L23 -23 " +
        "V-2 Q21 20 0 31 " +
        "Q-21 20 -23 -2 " +
        "V-23Z",

        {
            fill: "#faf5ec",
            "stroke-width": 2.5
        }
    );


    // Check mark

    specialPath(

        group,

        "M-10 -3 L-3 5 L12 -12",

        {
            stroke: "#54813f",
            "stroke-width": 4
        }
    );
}


// ==========================================
// 8. CDN EDGE SERVER
// ==========================================

function drawCDN(group, node, colors) {

    specialCube(group, colors);


    // Globe

    specialCircle(

        group,

        0,

        -26,

        20,

        colors[0]
    );


    S("ellipse", {

        cx: 0,

        cy: -26,

        rx: 9,

        ry: 20,

        fill: "none",

        stroke: ink,

        "stroke-width": 1.6

    }, group);


    // Globe latitude lines

    specialPath(

        group,

        "M-20 -26 H20 " +
        "M-17 -36 H17 " +
        "M-17 -16 H17",

        {
            "stroke-width": 1.4
        }
    );

    text(group, 0, 33, "CDN", 17, 700);
}


// ==========================================
// 9. FILE AND OBJECT STORAGE
// ==========================================

function drawFileStorage(group, node, colors) {

    specialShadow(group);


    // Background files

    specialRect(

        group,

        -48, -48,

        71, 90,

        colors[2],

        5
    );

    specialRect(

        group,

        -35, -39,

        71, 90,

        colors[1],

        5
    );


    // Front document

    specialPath(

        group,

        "M-23 -29 H28 L49 -8 " +
        "V53 H-23Z",

        {
            fill: colors[0]
        }
    );


    // Folded document corner

    specialPath(

        group,

        "M28 -29 V-8 H49",

        {
            fill: colors[1]
        }
    );


    // Text lines

    specialPath(

        group,

        "M-11 5 H35 " +
        "M-11 17 H35 " +
        "M-11 29 H23",

        {
            "stroke-width": 2
        }
    );
}


// ==========================================
// 10. SECRETS VAULT
// ==========================================

function drawSecretsVault(group, node, colors) {

    specialShadow(group);


    // Vault body

    specialRect(

        group,

        -56, -49,

        112, 100,

        colors[1],

        9
    );


    // Vault door

    specialRect(

        group,

        -45, -38,

        90, 78,

        colors[0],

        7
    );


    // Lock

    specialCircle(

        group,

        0, 0, 23,

        colors[2]
    );

    specialCircle(

        group,

        0, 0, 8,

        "#faf5ec"
    );


    // Lock handle

    specialPath(

        group,

        "M0 -23 V-8 " +
        "M23 0 H8 " +
        "M0 23 V8 " +
        "M-23 0 H-8",

        {
            "stroke-width": 4
        }
    );


    // Hinges

    specialRect(

        group,

        -55, -28,

        12, 17,

        colors[2],

        3
    );

    specialRect(

        group,

        -55, 13,

        12, 17,

        colors[2],

        3
    );
}


// ==========================================
// 11. MESSAGE BROKER
// ==========================================

function drawMessageBroker(group, node, colors) {

    specialShadow(group);


    // Broker container

    specialRect(

        group,

        -65, -42,

        130, 87,

        colors[1],

        8
    );


    // Three waiting messages

    for (let i = 0; i < 3; i++) {

        const x = -53 + i * 37;

        specialRect(

            group,

            x, -18,

            33, 29,

            colors[0],

            3
        );


        // Envelope fold

        specialPath(

            group,

            `M${x} -18 ` +
            `L${x + 16.5} -3 ` +
            `L${x + 33} -18`,

            {
                "stroke-width": 1.6
            }
        );
    }

    text(group, 0, 32, "EVENTS", 12, 700);
}


// ==========================================
// 12. MONITORING DASHBOARD
// ==========================================

function drawMonitoringDashboard(group, node, colors) {

    specialShadow(group);


    // Monitor frame

    specialRect(

        group,

        -63, -48,

        126, 87,

        colors[1],

        7
    );


    // Monitor display

    specialRect(

        group,

        -54, -39,

        108, 68,

        "#faf5ec",

        4
    );


    // Graph axes

    specialPath(

        group,

        "M-42 -26 V18 H42",

        {
            stroke: "#a69e93",
            "stroke-width": 1.2
        }
    );


    // Performance graph

    specialPath(

        group,

        "M-41 10 L-27 5 " +
        "L-13 9 L0 -12 " +
        "L14 1 L28 -23 L42 -15",

        {
            stroke: "#54813f",
            "stroke-width": 3
        }
    );


    // Monitor stand

    specialPath(

        group,

        "M0 39 V52 M-24 52 H24",

        {
            "stroke-width": 5
        }
    );
}


// ==========================================
// 13. CIRCUIT BREAKER
// ==========================================

function drawCircuitBreaker(group, node, colors) {

    specialShadow(group);


    specialRect(

        group,

        -63, -45,

        126, 90,

        colors[0],

        9
    );


    // Determine circuit status

    const open =

        /circuit open/i.test(node.label) ||

        node.status === "failed";


    // Connection terminals

    specialCircle(

        group,

        -35, -5, 9,

        colors[1]
    );

    specialCircle(

        group,

        35, -5, 9,

        colors[1]
    );


    // Switch position

    if (open) {

        specialPath(

            group,

            "M-35 -5 L22 -34",

            {
                stroke: "#b64d4d",
                "stroke-width": 5
            }
        );

    } else {

        specialPath(

            group,

            "M-35 -5 H35",

            {
                stroke: "#54813f",
                "stroke-width": 5
            }
        );
    }

    text(

        group,

        0,

        28,

        open ? "OPEN" : "CONNECTED",

        12,

        700
    );
}


// ==========================================
// 14. API GATEWAY
// ==========================================

function drawAPIGateway(group, node, colors) {

    specialCube(group, colors);


    // Central routing point

    specialCircle(

        group,

        0, -27, 6,

        "#faf5ec"
    );


    // Routing branches

    specialPath(

        group,

        "M0 -45 V-33 " +
        "M-20 -10 V-18 H20 V-10 " +
        "M0 -21 V-10",

        {
            "stroke-width": 2.3
        }
    );


    // Directional arrows

    [-20, 0, 20].forEach(x => {

        specialPath(

            group,

            `M${x - 4} -14 ` +
            `L${x} -9 ` +
            `L${x + 4} -14`
        );
    });

    text(group, 0, 31, "GATEWAY", 13, 700);
}


// ==========================================
// SPECIALIZED DRAWING FUNCTIONS
// ==========================================

const specialDrawFunctions = {

    pages: drawDiskPages,

    btree: drawBTree,

    ring: drawHashRing,

    wal: drawWriteAheadLog,

    sstable: drawSSTables,

    bucket: drawTokenBucket,

    firewall: drawFirewall,

    cdn: drawCDN,

    file: drawFileStorage,

    vault: drawSecretsVault,

    broker: drawMessageBroker,

    monitor: drawMonitoringDashboard,

    breaker: drawCircuitBreaker,

    gateway: drawAPIGateway
};


// ==========================================
// REPLACE COMPONENT RENDERING
// ==========================================

drawComponent = function (parent, node) {

    const type = getSpecialType(node);


    // Use the original renderer for ordinary
    // clients, servers, users and databases

    if (!type || node.type === "users") {

        return drawOriginalComponent(
            parent,
            node
        );
    }


    // Create the specialized component group

    const group = S("g", {

        class: "scene-node special-node",

        "data-node": node.id,

        transform:

            `translate(${node.x} ${node.y}) ` +

            `scale(${node.scale || 1})`

    }, parent);


    // Preserve failure and overload colours

    const colors =

        palettes[node.status] ||

        specialPalettes[type];


    // Draw the specialized component

    specialDrawFunctions[type](

        group,

        node,

        colors
    );


    // Display its original label

    splitLabel(

        group,

        String(node.label || type),

        77,

        13
    );


    // Preserve hardware information

    if (node.spec) {

        pill(

            group,

            0,

            -100,

            String(node.spec)
        );
    }


    // Preserve CPU utilization

    if (node.cpu !== undefined) {

        pill(

            group,

            0,

            node.spec ? -75 : -82,

            "CPU " + node.cpu + "%"
        );
    }


    // Display a failure indicator

    if (node.status === "failed") {

        specialCircle(

            group,

            55, -45, 14,

            "#f5dbd8"
        );

        specialPath(

            group,

            "M48 -52 L62 -38 " +

            "M62 -52 L48 -38",

            {
                stroke: "#b64d4d",
                "stroke-width": 3
            }
        );
    }

    return group;
};


// ==========================================
// ADD SPECIALIZED COMPONENTS TO DESIGN LAB
// ==========================================

if (typeof designComponents !== "undefined") {

    Object.assign(designComponents, {

        pages: "Disk Pages",

        btree: "B-Tree",

        ring: "Hash Ring",

        wal: "Write-Ahead Log",

        sstable: "SSTables",

        bucket: "Token Bucket",

        firewall: "Firewall",

        cdn: "CDN",

        file: "Object Storage",

        vault: "Secrets Vault",

        broker: "Message Broker",

        monitor: "Monitoring",

        breaker: "Circuit Breaker",

        gateway: "API Gateway"
    });
}


// ==========================================
// REFRESH THE CURRENT LESSON
// ==========================================

// Apply the new visuals to the lesson
// that is currently open.

if (
    typeof tab !== "undefined" &&
    tab === "learn"
) {

    render();
}
