
// ==========================================
// ANIMATION SPEED CONTROLS
// ==========================================


// Available playback speeds

const animationSpeeds = [

    0.5,

    1,

    1.5,

    2
];


// Load saved playback speed

const savedAnimationSpeed = Number(

    storage.get("animation-speed", 1)
);


SceneEngine.speed = animationSpeeds.includes(

    savedAnimationSpeed

)

    ? savedAnimationSpeed

    : 1;


// ==========================================
// CHANGE ANIMATION SPEED
// ==========================================

function setAnimationSpeed(speed) {

    speed = Number(speed);


    // Prevent invalid speed values

    if (!animationSpeeds.includes(speed)) {

        return;
    }


    // Update all animation engines

    SceneEngine.speed = speed;


    // Remember the user's preference

    storage.set(

        "animation-speed",

        speed
    );


    // Synchronize all speed selectors

    document.querySelectorAll(

        ".animation-speed-select"

    ).forEach(select => {

        select.value = String(speed);
    });
}


// ==========================================
// CREATE A SPEED SELECTOR
// ==========================================

function addAnimationSpeedSelector(container) {

    if (!container) {

        return;
    }


    // Prevent duplicate selectors

    if (

        container.querySelector(

            ".animation-speed-select"
        )

    ) {

        return;
    }


    const select = document.createElement(

        "select"
    );


    select.className = "animation-speed-select";

    select.title = "Animation playback speed";

    select.setAttribute(

        "aria-label",

        "Animation playback speed"
    );


    // Create speed options

    animationSpeeds.forEach(speed => {

        const option = document.createElement(

            "option"
        );

        option.value = String(speed);

        option.textContent = speed + "×";

        select.appendChild(option);
    });


    // Restore the current speed

    select.value = String(

        SceneEngine.speed
    );


    // Change speed when selected

    select.onchange = function () {

        setAnimationSpeed(this.value);
    };


    container.appendChild(select);
}


// ==========================================
// ADD SPEED CONTROL TO LEARN SECTION
// ==========================================

addAnimationSpeedSelector(

    document.querySelector(".canvascontrols")
);


// ==========================================
// ADD SPEED CONTROL TO DESIGN LAB
// ==========================================

// Preserve the existing Design Lab function

const renderBeforeAnimationControls = renderDesignLab;


renderDesignLab = function () {

    renderBeforeAnimationControls();


    // Add the speed selector after the editor loads

    addAnimationSpeedSelector(

        document.querySelector(".design-actions")
    );
};
