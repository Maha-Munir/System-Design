
// ==========================================
// ADVANCED ANIMATION ENGINE
// ==========================================

class SceneEngine {

    // ======================================
    // INITIALIZE THE ENGINE
    // ======================================

    constructor(svg) {

        this.svg = svg;

        this.playing = true;

        this.packets = [];

        this.frame = 0;

        this.elapsed = 0;

        this.last = null;


        // Unique SVG identifiers for each canvas

        SceneEngine.nextId++;

        this.prefix = "scene-" + SceneEngine.nextId;


        // Bind the animation loop

        this.tick = this.tick.bind(this);

        this.frame = requestAnimationFrame(this.tick);
    }


    // ======================================
    // DRAW THE ISOMETRIC BACKGROUND
    // ======================================

    background() {

        const defs = S("defs", {}, this.svg);


        // Isometric grid pattern

        const pattern = S("pattern", {

            id: this.prefix + "-grid",

            width: 42,

            height: 21,

            patternUnits: "userSpaceOnUse"

        }, defs);


        S("path", {

            d: "M0 0L42 21M42 0L0 21",

            stroke: "var(--grid)",

            "stroke-width": 0.75,

            fill: "none"

        }, pattern);


        // Fade the grid near the edges

        const gradient = S("radialGradient", {

            id: this.prefix + "-fade"

        }, defs);


        S("stop", {

            offset: "0%",

            "stop-color": "var(--canvas)",

            "stop-opacity": 0

        }, gradient);


        S("stop", {

            offset: "100%",

            "stop-color": "var(--canvas)",

            "stop-opacity": 0.85

        }, gradient);


        // Different arrow types

        this.createArrow(
            defs,
            "request",
            "var(--muted)"
        );

        this.createArrow(
            defs,
            "response",
            "#70995b"
        );

        this.createArrow(
            defs,
            "failure",
            "#c65c60"
        );


        // Base canvas

        S("rect", {

            width: 1000,

            height: 480,

            fill: "var(--canvas)"

        }, this.svg);


        // Grid layer

        S("rect", {

            width: 1000,

            height: 480,

            fill: `url(#${this.prefix}-grid)`

        }, this.svg);


        // Gradient layer

        S("rect", {

            width: 1000,

            height: 480,

            fill: `url(#${this.prefix}-fade)`

        }, this.svg);
    }


    // ======================================
    // CREATE DIRECTIONAL ARROWS
    // ======================================

    createArrow(defs, type, color) {

        const marker = S("marker", {

            id: this.prefix + "-" + type,

            viewBox: "0 0 10 10",

            refX: 9,

            refY: 5,

            markerWidth: 5,

            markerHeight: 5,

            orient: "auto"

        }, defs);


        S("path", {

            d: "M0 0L10 5L0 10Z",

            fill: color

        }, marker);
    }


    // ======================================
    // CALCULATE COMPONENT SIZE
    // ======================================

    getNodeRadius(node) {

        let radius = 64;

        if (node.type === "users") {

            radius = node.wide ? 115 : 87;
        }

        if (node.type === "database") {

            radius = 57;
        }

        if (node.type === "ring") {

            radius = 66;
        }

        return radius * (node.scale || 1);
    }


    // ======================================
    // CALCULATE CONNECTION PATH
    // ======================================

    getConnectionPath(source, target, edge, edges) {

        const dx = target.x - source.x;

        const dy = target.y - source.y;

        const distance = Math.hypot(dx, dy);


        // Avoid drawing invalid overlapping connections

        if (distance < 1) {

            return null;
        }


        // Direction between the two components

        const ux = dx / distance;

        const uy = dy / distance;


        // Perpendicular direction for curved paths

        const nx = -uy;

        const ny = ux;


        // Keep arrows outside component boundaries

        const sourceRadius = Math.min(

            this.getNodeRadius(source),

            distance * 0.4
        );

        const targetRadius = Math.min(

            this.getNodeRadius(target),

            distance * 0.4
        );


        // Check for traffic in the opposite direction

        const reverseConnection = edges.some(
            other =>

                other.from === edge.to &&

                other.to === edge.from
        );


        // Automatically curve bidirectional connections

        let bend = reverseConnection

            ? Math.min(42, distance * 0.16)

            : 0;


        // Allow a lesson to specify a custom curve

        if (typeof edge.curve === "number") {

            bend = edge.curve;
        }


        // Separate the two ends of curved connections

        const offset = bend !== 0

            ? Math.sign(bend) * 10

            : 0;


        const x1 = source.x +
            ux * sourceRadius +
            nx * offset;

        const y1 = source.y +
            uy * sourceRadius +
            ny * offset;


        const x2 = target.x -
            ux * targetRadius +
            nx * offset;

        const y2 = target.y -
            uy * targetRadius +
            ny * offset;


        // Straight connection

        if (bend === 0) {

            return `M${x1} ${y1} L${x2} ${y2}`;
        }


        // Curved connection

        const cx = (x1 + x2) / 2 + nx * bend;

        const cy = (y1 + y2) / 2 + ny * bend;


        return (

            `M${x1} ${y1} ` +

            `Q${cx} ${cy} ${x2} ${y2}`
        );
    }


    // ======================================
    // DRAW ONE CONNECTION
    // ======================================

    drawConnection(layer, source, target, edge, edges) {

        const pathData = this.getConnectionPath(

            source,

            target,

            edge,

            edges
        );


        if (!pathData) {

            return;
        }


        // Determine whether the connection has failed

        const failed = Boolean(

            edge.fail ||

            source.status === "failed" ||

            target.status === "failed"
        );


        // Determine traffic type

        const type = failed

            ? "failure"

            : edge.response

                ? "response"

                : "request";


        // Choose appropriate colours

        const colors = {

            request: {

                line: "var(--muted)",

                packet: "#f1b47c"
            },

            response: {

                line: "#70995b",

                packet: "#a9cf97"
            },

            failure: {

                line: "#c65c60",

                packet: "#db5b56"
            }
        };


        const color = colors[type];


        // Draw the connection

        const path = S("path", {

            d: pathData,

            fill: "none",

            stroke: color.line,

            "stroke-width": failed ? 2.3 : 1.8,

            "stroke-linecap": "round",

            "marker-end":

                `url(#${this.prefix}-${type})`,

            "stroke-dasharray":

                failed

                    ? "7 5"

                    : edge.dashed || edge.response

                        ? "5 4"

                        : "none",

            "stroke-opacity": 0.95

        }, layer);


        // Calculate the path length only once

        const length = path.getTotalLength();


        // Limit excessive visual packet counts

        const rate = Math.max(

            1,

            Math.min(
                12,
                Math.floor(Number(edge.rate) || 1)
            )
        );


        // Longer paths take slightly longer to cross

        const duration = Math.max(

            1100,

            Math.min(3200, length * 5)
        );


        // Create moving packets

        for (let i = 0; i < rate; i++) {

            const packet = S("circle", {

                r: 5.3,

                fill: color.packet,

                stroke: ink,

                "stroke-width": 1.4,

                "pointer-events": "none"

            }, layer);


            this.packets.push({

                dot: packet,

                path: path,

                length: length,

                duration: duration,

                phase: i / rate,

                fail: failed,

                response: Boolean(edge.response),

                slot: edge.slot,

                slots: edge.slots,

                color: color.packet
            });
        }
    }


    // ======================================
    // RENDER THE COMPLETE SCENE
    // ======================================

    render(scene = { nodes: [], edges: [] }) {

        // Remove previous scene

        this.svg.replaceChildren();

        this.background();


        // Reset animation state

        this.packets = [];

        this.elapsed = 0;

        this.last = null;


        const nodes = scene.nodes || [];

        const edges = scene.edges || [];


        // Create a lookup for component IDs

        const nodeMap = new Map(

            nodes.map(node => [

                node.id,

                node
            ])
        );


        // Draw connections behind components

        const connectionLayer = S("g", {

            class: "connection-layer"

        }, this.svg);


        edges.forEach(edge => {

            const source = nodeMap.get(edge.from);

            const target = nodeMap.get(edge.to);

            if (!source || !target) {

                return;
            }

            this.drawConnection(

                connectionLayer,

                source,

                target,

                edge,

                edges
            );
        });


        // Draw system components

        const nodeLayer = S("g", {

            class: "component-layer"

        }, this.svg);


        // Draw upper components first

        nodes.slice()

            .sort((a, b) => a.y - b.y)

            .forEach(node => {

                drawComponent(nodeLayer, node);
            });


        // Display packets at their initial positions

        this.update();
    }


    // ======================================
    // UPDATE PACKET POSITION
    // ======================================

    update() {

        this.packets.forEach(packet => {

            let progress;


            // Continuous packet movement

            if (packet.slot === undefined) {

                progress = (

                    this.elapsed / packet.duration +

                    packet.phase

                ) % 1;

                packet.dot.setAttribute(

                    "visibility",

                    "visible"
                );
            }


            // Sequential packet movement

            else {

                const totalSlots = Math.max(

                    1,

                    Number(packet.slots) || 3
                );

                const cycle = (

                    this.elapsed / 1650

                ) % totalSlots;

                const currentSlot = Math.floor(cycle);


                // Show only packets for the active slot

                if (currentSlot !== packet.slot) {

                    packet.dot.setAttribute(

                        "visibility",

                        "hidden"
                    );

                    return;
                }


                // Slightly separate packets in one slot

                progress = (

                    cycle % 1 +

                    packet.phase * 0.35

                ) % 1;

                packet.dot.setAttribute(

                    "visibility",

                    "visible"
                );
            }


            // Handle a failed connection

            if (packet.fail) {

                this.updateFailedPacket(

                    packet,

                    progress
                );

                return;
            }


            // Handle successful traffic

            const point = packet.path.getPointAtLength(

                packet.length * progress
            );

            packet.dot.setAttribute("cx", point.x);

            packet.dot.setAttribute("cy", point.y);

            packet.dot.setAttribute("fill", packet.color);

            packet.dot.setAttribute("opacity", 1);

            packet.dot.setAttribute("r", 5.3);
        });
    }


    // ======================================
    // ANIMATE FAILED PACKETS
    // ======================================

    updateFailedPacket(packet, progress) {

        // The packet moves toward its destination
        // but stops before reaching it.

        const stopPosition = Math.min(

            progress,

            0.78
        );


        const point = packet.path.getPointAtLength(

            packet.length * stopPosition
        );


        packet.dot.setAttribute("cx", point.x);

        packet.dot.setAttribute("cy", point.y);


        // Initially display the normal traffic colour

        const initialColor = packet.response

            ? "#a9cf97"

            : "#f1b47c";


        if (progress < 0.55) {

            packet.dot.setAttribute(

                "fill",

                initialColor
            );

        } else {

            packet.dot.setAttribute(

                "fill",

                "#db5b56"
            );
        }


        // Fade the failed packet away

        let opacity = 1;

        if (progress > 0.78) {

            opacity = Math.max(

                0,

                1 - (progress - 0.78) / 0.22
            );
        }


        packet.dot.setAttribute(

            "opacity",

            opacity
        );


        // Slightly enlarge the packet when it fails

        packet.dot.setAttribute(

            "r",

            progress > 0.55 ? 6 : 5.3
        );
    }


    // ======================================
    // MAIN ANIMATION LOOP
    // ======================================

    tick(time) {

        if (this.playing) {

            if (this.last !== null) {

                const difference = Math.min(

                    80,

                    Math.max(0, time - this.last)
                );


                // Apply the selected animation speed

                this.elapsed +=

                    difference * SceneEngine.speed;
            }

            this.update();
        }

        this.last = time;

        this.frame = requestAnimationFrame(

            this.tick
        );
    }


    // ======================================
    // REPLAY ANIMATION
    // ======================================

    replay() {

        this.elapsed = 0;

        this.last = null;

        this.playing = true;

        this.update();
    }


    // ======================================
    // PAUSE OR RESUME
    // ======================================

    toggle() {

        this.playing = !this.playing;

        this.last = null;

        return this.playing;
    }


    // ======================================
    // STOP ANIMATION ENGINE
    // ======================================

    stop() {

        this.playing = false;

        cancelAnimationFrame(this.frame);
    }
}


// ==========================================
// SHARED ENGINE SETTINGS
// ==========================================

// Normal playback speed

SceneEngine.speed = 1;


// Generate unique canvas identifiers

SceneEngine.nextId = 0;
