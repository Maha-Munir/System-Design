
// ==========================================
// DESIGN LAB
// Interactive System Architecture Builder
// ==========================================


// ==========================================
// AVAILABLE COMPONENTS
// ==========================================

const designComponents = {

    client: "Client",

    users: "Users",

    server: "Server",

    balancer: "Load Balancer",

    database: "Database",

    cache: "Cache",

    queue: "Message Queue"
};


// ==========================================
// DESIGN STATE
// ==========================================

const designState = {

    nodes: [],

    edges: [],

    selected: [],

    name: "My Architecture",

    playing: true,

    counter: 0
};


let designEngine = null;

let designDrag = null;

let designSaved = storage.get("saved-designs", []);


// ==========================================
// CREATE A COMPONENT
// ==========================================

function designMakeNode(type, x, y, label) {

    designState.counter++;

    return {

        id: "design-node-" + designState.counter,

        type: type,

        x: x,

        y: y,

        label: label || designComponents[type],

        scale: type === "users" ? 0.65 : 0.8,

        status: "healthy",

        count: 5
    };
}


// ==========================================
// ADD A COMPONENT
// ==========================================

function designAddComponent(type) {

    if (designState.nodes.length >= 20) {

        designMessage("Maximum 20 components per design.");

        return;
    }

    const index = designState.nodes.length;

    const x = 130 + (index % 4) * 240;

    const y = 105 + (Math.floor(index / 4) % 3) * 125;

    const node = designMakeNode(type, x, y);

    designState.nodes.push(node);

    designState.selected = [node.id];

    designRefresh();

    designMessage(node.label + " added.");
}


// ==========================================
// SELECT A COMPONENT
// ==========================================

function designSelectNode(id) {

    if (designState.selected.includes(id)) {

        designState.selected =
            designState.selected.filter(
                item => item !== id
            );

    } else {

        designState.selected = [
            ...designState.selected.slice(-1),
            id
        ];
    }

    designRefresh();

    if (designState.selected.length === 2) {

        designMessage(
            "Two components selected. Click Connect selected."
        );

    } else {

        designMessage(
            designState.selected.length +
            " component(s) selected."
        );
    }
}


// ==========================================
// GET SELECTED COMPONENT
// ==========================================

function designGetSelected() {

    const id = designState.selected[
        designState.selected.length - 1
    ];

    return designState.nodes.find(
        node => node.id === id
    );
}


// ==========================================
// CONNECT TWO COMPONENTS
// ==========================================

function designConnectNodes() {

    if (designState.selected.length !== 2) {

        designMessage(
            "Select a source component, then a destination."
        );

        return;
    }

    const [from, to] = designState.selected;

    const exists = designState.edges.some(
        edge => edge.from === from && edge.to === to
    );

    if (exists) {

        designMessage("This connection already exists.");

        return;
    }

    designState.edges.push({

        from: from,

        to: to,

        rate: 2,

        response: false
    });

    designState.selected = [];

    designRefresh();

    designMessage("Directional connection created.");
}


// ==========================================
// REMOVE SELECTED COMPONENTS
// ==========================================

function designDeleteNodes() {

    if (designState.selected.length === 0) {

        designMessage("Select a component first.");

        return;
    }

    const selectedIds = designState.selected;

    designState.nodes = designState.nodes.filter(
        node => !selectedIds.includes(node.id)
    );

    designState.edges = designState.edges.filter(
        edge =>
            !selectedIds.includes(edge.from) &&
            !selectedIds.includes(edge.to)
    );

    designState.selected = [];

    designRefresh();

    designMessage("Selected components removed.");
}


// ==========================================
// SIMULATE COMPONENT FAILURE
// ==========================================

function designFailNode() {

    const node = designGetSelected();

    if (!node) {

        designMessage("Select a component first.");

        return;
    }

    node.status = "failed";

    designRefresh();

    designMessage(node.label + " is now offline.");
}


// ==========================================
// RECOVER A FAILED COMPONENT
// ==========================================

function designRecoverNode() {

    const node = designGetSelected();

    if (!node) {

        designMessage("Select a component first.");

        return;
    }

    node.status = "healthy";

    designRefresh();

    designMessage(node.label + " is now online.");
}


// ==========================================
// SHOW STATUS MESSAGE
// ==========================================

function designMessage(message) {

    const status = document.getElementById(
        "design-status"
    );

    if (status) {

        status.textContent = message;
    }
}


// ==========================================
// CREATE ARCHITECTURE TEMPLATES
// ==========================================

function designLoadTemplate(template) {

    if (
        designState.nodes.length > 0 &&
        !window.confirm("Replace the current architecture?")
    ) {

        return;
    }

    designState.nodes = [];

    designState.edges = [];

    designState.selected = [];

    designState.playing = true;


    // Add a component to a template

    function add(type, x, y, label) {

        const node = designMakeNode(type, x, y, label);

        designState.nodes.push(node);

        return node.id;
    }


    // Connect template components

    function connect(from, to, rate = 2, response = false) {

        designState.edges.push({

            from: from,

            to: to,

            rate: rate,

            response: response
        });
    }


    // TEMPLATE 1: CLIENT-SERVER

    if (template === "client-server") {

        designState.name = "Client-Server Architecture";

        const client = add(
            "client", 180, 235, "Client"
        );

        const server = add(
            "server", 500, 235, "Application"
        );

        const db = add(
            "database", 820, 235, "Database"
        );

        connect(client, server);

        connect(server, db);

        connect(db, server, 1, true);

        connect(server, client, 1, true);
    }


    // TEMPLATE 2: LOAD BALANCING

    else if (template === "load-balancing") {

        designState.name = "Load Balanced Architecture";

        const users = add(
            "users", 130, 250, "Users"
        );

        const lb = add(
            "balancer", 380, 235, "Load Balancer"
        );

        const server1 = add(
            "server", 780, 100, "Server A"
        );

        const server2 = add(
            "server", 850, 235, "Server B"
        );

        const server3 = add(
            "server", 780, 365, "Server C"
        );

        connect(users, lb, 5);

        connect(lb, server1);

        connect(lb, server2);

        connect(lb, server3);
    }


    // TEMPLATE 3: CACHING

    else if (template === "caching") {

        designState.name = "Caching Architecture";

        const client = add(
            "client", 140, 235, "Client"
        );

        const app = add(
            "server", 420, 235, "Application"
        );

        const cache = add(
            "cache", 820, 115, "Redis Cache"
        );

        const db = add(
            "database", 820, 345, "Database"
        );

        connect(client, app, 3);

        connect(app, cache, 3);

        connect(cache, app, 2, true);

        connect(app, db, 1);
    }


    // TEMPLATE 4: MESSAGE QUEUE

    else if (template === "queue") {

        designState.name = "Message Queue Architecture";

        const producer = add(
            "server", 140, 235, "Producer"
        );

        const queue = add(
            "queue", 460, 235, "Message Queue"
        );

        const worker1 = add(
            "server", 820, 120, "Worker A"
        );

        const worker2 = add(
            "server", 820, 345, "Worker B"
        );

        connect(producer, queue, 4);

        connect(queue, worker1, 2);

        connect(queue, worker2, 2);
    }


    // TEMPLATE 5: MICROSERVICES

    else if (template === "microservices") {

        designState.name = "Microservices Architecture";

        const client = add(
            "client", 100, 235, "Client"
        );

        const gateway = add(
            "balancer", 310, 235, "API Gateway"
        );

        const users = add(
            "server", 600, 100, "User Service"
        );

        const orders = add(
            "server", 600, 235, "Order Service"
        );

        const payments = add(
            "server", 600, 365, "Payment Service"
        );

        const db1 = add(
            "database", 870, 100, "Users DB"
        );

        const db2 = add(
            "database", 870, 235, "Orders DB"
        );

        const db3 = add(
            "database", 870, 365, "Payments DB"
        );

        connect(client, gateway, 4);

        connect(gateway, users);

        connect(gateway, orders);

        connect(gateway, payments);

        connect(users, db1);

        connect(orders, db2);

        connect(payments, db3);
    }


    // EMPTY CANVAS

    else {

        designState.name = "My Architecture";
    }


    document.getElementById(
        "design-name"
    ).value = designState.name;

    designRefresh();

    designMessage("Architecture loaded.");
}


// ==========================================
// PREPARE ANIMATION SCENE
// ==========================================

function designBuildScene() {

    const nodes = designState.nodes.map(node => {

        return {

            ...node
        };
    });


    const edges = designState.edges.map(edge => {

        const source = nodes.find(
            node => node.id === edge.from
        );

        const destination = nodes.find(
            node => node.id === edge.to
        );

        return {

            ...edge,

            fail:
                source?.status === "failed" ||
                destination?.status === "failed"
        };
    });

    return { nodes, edges };
}


// ==========================================
// PREVENT SVG ID CONFLICTS
// ==========================================

// The Learn section already uses SVG definitions
// named iso, fade and arrow.
//
// Give the Design Lab its own unique SVG IDs.

function designFixSvgIds() {

    const svg = document.getElementById("design-svg");

    const ids = ["iso", "fade", "arrow"];

    ids.forEach(id => {

        const definition = svg.querySelector("#" + id);

        if (definition) {

            definition.id = "design-" + id;
        }

        svg.querySelectorAll("*").forEach(element => {

            ["fill", "marker-end", "marker-start"].forEach(
                attribute => {

                    const value = element.getAttribute(
                        attribute
                    );

                    if (value === "url(#" + id + ")") {

                        element.setAttribute(
                            attribute,
                            "url(#design-" + id + ")"
                        );
                    }
                }
            );
        });
    });
}


// ==========================================
// DRAW THE ARCHITECTURE
// ==========================================

function designDrawCanvas() {

    if (!designEngine) {

        return;
    }

    const scene = designBuildScene();

    designEngine.render(scene);

    designFixSvgIds();

    designEngine.playing = designState.playing;


    // Add selection outlines around selected nodes

    const svg = document.getElementById("design-svg");

    svg.querySelectorAll("[data-node]").forEach(group => {

        group.classList.add("design-node");

        const id = group.dataset.node;

        const node = designState.nodes.find(
            item => item.id === id
        );


        // Show an offline indicator for users

        if (
            node.type === "users" &&
            node.status === "failed"
        ) {

            S("circle", {

                cx: 0,

                cy: 0,

                r: 50,

                fill: "#db5b56",

                "fill-opacity": 0.3,

                "pointer-events": "none"

            }, group);

            S("path", {

                d: "M-22 -22L22 22M22 -22L-22 22",

                stroke: "#a83939",

                "stroke-width": 8,

                "pointer-events": "none"

            }, group);
        }


        // Highlight selected components

        if (designState.selected.includes(id)) {

            S("rect", {

                x: node.type === "users" ? -140 : -78,

                y: -85,

                width: node.type === "users" ? 280 : 156,

                height: 175,

                rx: 14,

                fill: "none",

                stroke: "#71984f",

                "stroke-width": 3,

                "stroke-dasharray": "7 5",

                "pointer-events": "none"

            }, group);


            // Show selection order

            const order =
                designState.selected.indexOf(id) + 1;

            const badge = S("text", {

                x: 0,

                y: -95,

                fill: "#71984f",

                "text-anchor": "middle",

                "font-size": 16,

                "font-weight": "bold"

            }, group);

            badge.textContent =
                order === 1 ? "SOURCE" : "DESTINATION";
        }
    });
}


// ==========================================
// RENDER LIVE STATISTICS
// ==========================================

function designDrawStats() {

    const online = designState.nodes.filter(
        node => node.status !== "failed"
    ).length;

    const offline =
        designState.nodes.length - online;

    const scene = designBuildScene();

    const activeLinks = scene.edges.filter(
        edge => !edge.fail
    ).length;

    document.getElementById(
        "design-stats"
    ).innerHTML = `

        <div class="design-stat">

            <small>COMPONENTS</small>

            <strong>${designState.nodes.length}</strong>

        </div>

        <div class="design-stat">

            <small>ONLINE</small>

            <strong class="design-good">${online}</strong>

        </div>

        <div class="design-stat">

            <small>OFFLINE</small>

            <strong class="design-bad">${offline}</strong>

        </div>

        <div class="design-stat">

            <small>HEALTHY LINKS</small>

            <strong>
                ${activeLinks} / ${scene.edges.length}
            </strong>

        </div>
    `;
}


// ==========================================
// RENDER COMPONENT PROPERTIES
// ==========================================

function designDrawProperties() {

    const panel = document.getElementById(
        "design-properties"
    );

    const node = designGetSelected();

    if (!node) {

        panel.innerHTML = `

            <h3>Component properties</h3>

            <p>
                Select a component on the canvas
                to edit its properties.
            </p>
        `;

        return;
    }

    const failed = node.status === "failed";

    panel.innerHTML = `

        <h3>Component properties</h3>

        <label for="design-node-label">
            Component name
        </label>

        <input
            id="design-node-label"
            type="text"
            maxlength="32"
            value="${esc(node.label)}"
        >

        <label>Component type</label>

        <p>${esc(designComponents[node.type])}</p>

        <label>Health status</label>

        <p class="${failed
            ? "design-bad"
            : "design-good"}">

            ${failed ? "● Offline" : "● Online"}

        </p>

        <div class="design-property-actions">

            <button id="design-rename">
                Apply name
            </button>

            <button id="design-fail" ${failed
                ? "disabled"
                : ""}>

                Simulate failure

            </button>

            <button id="design-recover" ${failed
                ? ""
                : "disabled"}>

                Recover component

            </button>

        </div>
    `;


    // Rename component

    document.getElementById(
        "design-rename"
    ).onclick = function () {

        const name = document.getElementById(
            "design-node-label"
        ).value.trim();

        if (!name) {

            designMessage("Enter a component name.");

            return;
        }

        node.label = name;

        designRefresh();

        designMessage("Component renamed.");
    };


    document.getElementById(
        "design-fail"
    ).onclick = designFailNode;


    document.getElementById(
        "design-recover"
    ).onclick = designRecoverNode;
}


// ==========================================
// RENDER CONNECTION PROPERTIES
// ==========================================

function designDrawConnections() {

    const panel = document.getElementById(
        "design-connections"
    );

    if (designState.edges.length === 0) {

        panel.innerHTML = `

            <h3>Connections</h3>

            <p>No connections yet.</p>

            <p>
                Select two components and click
                Connect selected.
            </p>
        `;

        return;
    }


    const cards = designState.edges.map(
        (edge, index) => {

            const source = designState.nodes.find(
                node => node.id === edge.from
            );

            const destination = designState.nodes.find(
                node => node.id === edge.to
            );

            const failed =
                source.status === "failed" ||
                destination.status === "failed";

            return `

                <div class="design-connection">

                    <b>

                        ${esc(source.label)}
                        →
                        ${esc(destination.label)}

                    </b>

                    <small class="${failed
                        ? "design-bad"
                        : "design-good"}">

                        ${failed
                            ? "Interrupted"
                            : "Healthy"}

                    </small>

                    <label>
                        Packet density: ${edge.rate}
                    </label>

                    <input
                        type="range"
                        min="1"
                        max="8"
                        value="${edge.rate}"
                        data-design-rate="${index}"
                    >

                    <label class="design-checkbox">

                        <input
                            type="checkbox"
                            data-design-response="${index}"
                            ${edge.response ? "checked" : ""}
                        >

                        Response traffic

                    </label>

                    <button
                        data-design-delete-edge="${index}"
                        class="design-remove"
                    >

                        Remove connection

                    </button>

                </div>
            `;
        }
    ).join("");


    panel.innerHTML = `

        <h3>Connections</h3>

        ${cards}
    `;


    // Change the number of animated packets

    panel.querySelectorAll(
        "[data-design-rate]"
    ).forEach(input => {

        input.onchange = function () {

            const index = Number(
                input.dataset.designRate
            );

            designState.edges[index].rate =
                Number(input.value);

            designRefresh();
        };
    });


    // Change request traffic to response traffic

    panel.querySelectorAll(
        "[data-design-response]"
    ).forEach(input => {

        input.onchange = function () {

            const index = Number(
                input.dataset.designResponse
            );

            designState.edges[index].response =
                input.checked;

            designRefresh();
        };
    });


    // Remove an individual connection

    panel.querySelectorAll(
        "[data-design-delete-edge]"
    ).forEach(button => {

        button.onclick = function () {

            const index = Number(
                button.dataset.designDeleteEdge
            );

            designState.edges.splice(index, 1);

            designRefresh();

            designMessage("Connection removed.");
        };
    });
}


// ==========================================
// REFRESH THE EDITOR
// ==========================================

function designRefresh() {

    designDrawCanvas();

    designDrawStats();

    designDrawProperties();

    designDrawConnections();


    // Enable or disable toolbar buttons

    document.getElementById(
        "design-connect"
    ).disabled = designState.selected.length !== 2;


    document.getElementById(
        "design-delete"
    ).disabled = designState.selected.length === 0;


    document.getElementById(
        "design-play"
    ).textContent = designState.playing
        ? "Ⅱ Pause"
        : "▶ Play";


    document.getElementById(
        "design-empty"
    ).hidden = designState.nodes.length > 0;
}


// ==========================================
// DRAG AND DROP
// ==========================================

function designEnableDragging() {

    const svg = document.getElementById("design-svg");


    // Convert mouse position into SVG coordinates

    function getPosition(event) {

        const point = svg.createSVGPoint();

        point.x = event.clientX;

        point.y = event.clientY;

        return point.matrixTransform(
            svg.getScreenCTM().inverse()
        );
    }


    // Start dragging

    svg.onpointerdown = function (event) {

        if (event.button !== 0) {

            return;
        }

        const group = event.target.closest(
            "[data-node]"
        );

        if (!group) {

            designState.selected = [];

            designRefresh();

            return;
        }

        const node = designState.nodes.find(
            item => item.id === group.dataset.node
        );

        const position = getPosition(event);

        designDrag = {

            node: node,

            group: group,

            startX: position.x,

            startY: position.y,

            offsetX: position.x - node.x,

            offsetY: position.y - node.y,

            moved: false
        };

        svg.setPointerCapture(event.pointerId);
    };


    // Move the selected component

    svg.onpointermove = function (event) {

        if (!designDrag) {

            return;
        }

        const position = getPosition(event);

        const distance = Math.hypot(
            position.x - designDrag.startX,
            position.y - designDrag.startY
        );

        if (distance > 4) {

            designDrag.moved = true;
        }

        if (!designDrag.moved) {

            return;
        }

        const node = designDrag.node;

        node.x = Math.max(
            100,
            Math.min(
                900,
                position.x - designDrag.offsetX
            )
        );

        node.y = Math.max(
            90,
            Math.min(
                360,
                position.y - designDrag.offsetY
            )
        );

        designDrag.group.setAttribute(

            "transform",

            `translate(${node.x} ${node.y})
             scale(${node.scale})`
        );
    };


    // Finish dragging or select the component

    svg.onpointerup = function () {

        if (!designDrag) {

            return;
        }

        const drag = designDrag;

        designDrag = null;

        if (!drag.moved) {

            designSelectNode(drag.node.id);

        } else {

            designRefresh();

            designMessage("Component position updated.");
        }
    };


    // Handle interrupted dragging

    svg.onpointercancel = function () {

        designDrag = null;

        designRefresh();
    };
}


// ==========================================
// SAVE AN ARCHITECTURE
// ==========================================

function designSaveArchitecture() {

    const input = document.getElementById(
        "design-name"
    );

    const name = input.value.trim();

    if (!name) {

        designMessage("Enter a name for your architecture.");

        return;
    }

    if (designState.nodes.length === 0) {

        designMessage("Add some components before saving.");

        return;
    }

    designState.name = name;

    const savedDesign = {

        name: name,

        counter: designState.counter,

        nodes: JSON.parse(
            JSON.stringify(designState.nodes)
        ),

        edges: JSON.parse(
            JSON.stringify(designState.edges)
        )
    };


    // Replace a saved design with the same name

    const index = designSaved.findIndex(
        item => item.name === name
    );

    if (index >= 0) {

        designSaved[index] = savedDesign;

    } else {

        designSaved.push(savedDesign);
    }

    storage.set("saved-designs", designSaved);

    designDrawSavedOptions(name);

    designMessage(
        "Saved locally: " + name
    );
}


// ==========================================
// DISPLAY SAVED ARCHITECTURES
// ==========================================

function designDrawSavedOptions(selectedName = "") {

    const select = document.getElementById(
        "design-saved"
    );

    select.innerHTML = `
        <option value="">
            Select a saved design
        </option>
    `;

    designSaved.forEach((item, index) => {

        const option = document.createElement("option");

        option.value = String(index);

        option.textContent = item.name;

        select.appendChild(option);

        if (item.name === selectedName) {

            select.value = String(index);
        }
    });
}


// ==========================================
// LOAD A SAVED ARCHITECTURE
// ==========================================

function designLoadSaved() {

    const value = document.getElementById(
        "design-saved"
    ).value;

    if (value === "") {

        designMessage("Choose a saved design first.");

        return;
    }

    const saved = designSaved[Number(value)];

    if (!saved) {

        return;
    }

    if (
        designState.nodes.length > 0 &&
        !window.confirm("Replace the current architecture?")
    ) {

        return;
    }

    designState.name = saved.name;

    designState.counter = saved.counter;

    designState.nodes = JSON.parse(
        JSON.stringify(saved.nodes)
    );

    designState.edges = JSON.parse(
        JSON.stringify(saved.edges)
    );

    designState.selected = [];

    document.getElementById(
        "design-name"
    ).value = saved.name;

    designRefresh();

    designMessage("Loaded: " + saved.name);
}


// ==========================================
// DELETE A SAVED ARCHITECTURE
// ==========================================

function designDeleteSaved() {

    const value = document.getElementById(
        "design-saved"
    ).value;

    if (value === "") {

        designMessage("Choose a saved design first.");

        return;
    }

    if (!window.confirm("Delete this saved design?")) {

        return;
    }

    designSaved.splice(Number(value), 1);

    storage.set("saved-designs", designSaved);

    designDrawSavedOptions();

    designMessage("Saved design removed.");
}


// ==========================================
// STOP THE ANIMATION ENGINE
// ==========================================

// Prevent multiple animation loops from running
// when the user switches between website tabs.

function designStopEngine() {

    if (designEngine) {

        designEngine.playing = false;

        cancelAnimationFrame(designEngine.frame);

        designEngine = null;
    }

    designDrag = null;
}


// ==========================================
// RENDER THE COMPLETE DESIGN LAB
// ==========================================

function renderDesignLab() {

    designStopEngine();

    const container = document.getElementById("extra");

    container.onclick = null;


    const componentButtons = Object.entries(
        designComponents
    ).map(([type, name]) => {

        return `

            <button data-design-add="${type}">

                + ${name}

            </button>
        `;
    }).join("");


    container.innerHTML = `

        <div class="design-page">

            <div class="design-heading">

                <small>SYSTEM DESIGN / DESIGN LAB</small>

                <h1>Design Lab</h1>

                <p>

                    Build your own architecture.
                    Connect components and experiment
                    with traffic and failures.

                </p>

            </div>


            <div class="design-filebar">

                <input
                    id="design-name"
                    type="text"
                    maxlength="60"
                    value="${esc(designState.name)}"
                    aria-label="Architecture name"
                >

                <button
                    id="design-save"
                    class="design-primary"
                >

                    Save design

                </button>

                <select
                    id="design-saved"
                    aria-label="Saved architectures"
                ></select>

                <button id="design-load">
                    Load
                </button>

                <button id="design-remove-saved">
                    Delete saved
                </button>

            </div>


            <div class="design-templatebar">

                <label for="design-template">

                    ARCHITECTURE TEMPLATES

                </label>

                <select id="design-template">

                    <option value="blank">
                        Blank canvas
                    </option>

                    <option value="client-server">
                        Client-Server
                    </option>

                    <option value="load-balancing">
                        Load Balancing
                    </option>

                    <option value="caching">
                        Caching
                    </option>

                    <option value="queue">
                        Message Queue
                    </option>

                    <option value="microservices">
                        Microservices
                    </option>

                </select>

                <button id="design-use-template">

                    Load template

                </button>

            </div>


            <div class="design-stat-grid"
                 id="design-stats">
            </div>


            <div class="design-editor">

                <section class="design-main">

                    <div class="design-componentbar">

                        <small>ADD COMPONENTS</small>

                        <div class="design-component-buttons">

                            ${componentButtons}

                        </div>

                    </div>


                    <div class="design-actions">

                        <button
                            id="design-connect"
                            class="design-primary"
                        >

                            Connect selected

                        </button>

                        <button id="design-delete">

                            Delete selected

                        </button>

                        <button id="design-clear">

                            Clear canvas

                        </button>

                        <button id="design-replay">

                            ↻ Replay

                        </button>

                        <button id="design-play">

                            Ⅱ Pause

                        </button>

                    </div>


                    <div class="design-canvas">

                        <svg
                            id="design-svg"
                            viewBox="0 0 1000 480"
                            aria-label="Architecture diagram"
                        ></svg>

                        <div id="design-empty">

                            <div class="design-empty-icon">

                                ◇

                            </div>

                            <h3>Start building</h3>

                            <p>

                                Add a component or load
                                an architecture template.

                            </p>

                        </div>

                    </div>


                    <div class="design-legend">

                        <span>

                            <i class="request-dot"></i>

                            Request

                        </span>

                        <span>

                            <i class="response-dot"></i>

                            Response

                        </span>

                        <span>

                            <i class="failure-dot"></i>

                            Failure

                        </span>

                    </div>


                    <div
                        id="design-status"
                        role="status"
                    >

                        Click to select components.
                        Drag to move them.

                    </div>

                </section>


                <aside class="design-inspector">

                    <section
                        id="design-properties"
                        class="design-panel"
                    ></section>

                    <section
                        id="design-connections"
                        class="design-panel"
                    ></section>

                </aside>

            </div>


            <section class="design-instructions">

                <h3>How to use Design Lab</h3>

                <ol>

                    <li>

                        Add components using the toolbar.

                    </li>

                    <li>

                        Drag components to arrange
                        your architecture.

                    </li>

                    <li>

                        Select a source component,
                        then a destination.

                    </li>

                    <li>

                        Click Connect selected to create
                        a directional connection.

                    </li>

                    <li>

                        Adjust packet density in the
                        Connections panel.

                    </li>

                    <li>

                        Select a component and simulate
                        its failure or recovery.

                    </li>

                    <li>

                        Save your architecture
                        to revisit it later.

                    </li>

                </ol>

            </section>

        </div>
    `;


    // Create a separate animation engine

    designEngine = new SceneEngine(
        document.getElementById("design-svg")
    );


    // Component buttons

    container.querySelectorAll(
        "[data-design-add]"
    ).forEach(button => {

        button.onclick = function () {

            designAddComponent(
                button.dataset.designAdd
            );
        };
    });


    // Main editor buttons

    document.getElementById(
        "design-connect"
    ).onclick = designConnectNodes;


    document.getElementById(
        "design-delete"
    ).onclick = designDeleteNodes;


    document.getElementById(
        "design-clear"
    ).onclick = function () {

        designLoadTemplate("blank");
    };


    document.getElementById(
        "design-replay"
    ).onclick = function () {

        designState.playing = true;

        designEngine.replay();

        document.getElementById(
            "design-play"
        ).textContent = "Ⅱ Pause";
    };


    document.getElementById(
        "design-play"
    ).onclick = function () {

        designState.playing = designEngine.toggle();

        this.textContent = designState.playing
            ? "Ⅱ Pause"
            : "▶ Play";
    };


    // Template button

    document.getElementById(
        "design-use-template"
    ).onclick = function () {

        const template = document.getElementById(
            "design-template"
        ).value;

        designLoadTemplate(template);
    };


    // Remember the currently entered design name

    document.getElementById(
        "design-name"
    ).oninput = function () {

        designState.name = this.value;
    };


    // Save and load buttons

    document.getElementById(
        "design-save"
    ).onclick = designSaveArchitecture;


    document.getElementById(
        "design-load"
    ).onclick = designLoadSaved;


    document.getElementById(
        "design-remove-saved"
    ).onclick = designDeleteSaved;


    // Initialize the editor

    designDrawSavedOptions();

    designEnableDragging();

    designRefresh();
}


// ==========================================
// CONNECT WITH EXISTING APPLICATION
// ==========================================

// Preserve Learn, Practice and Cheatsheets

const renderBeforeDesignLab = renderExtra;

renderExtra = function (selectedTab) {

    if (selectedTab === "lab") {

        renderDesignLab();

    } else {

        designStopEngine();

        renderBeforeDesignLab(selectedTab);
    }
};


// Stop Design Lab animation when leaving its tab

const setTabBeforeDesignLab = setTab;

setTab = function (selectedTab) {

    if (selectedTab !== "lab") {

        designStopEngine();
    }

    setTabBeforeDesignLab(selectedTab);
};
