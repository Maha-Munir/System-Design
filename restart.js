// ==========================================
// RESTART COURSE
// Clears lesson progress (completed lessons and visited steps)
// and goes back to the first lesson, step 1.
// Theme, language, animation speed, saved designs and
// practice scores are kept.
// ==========================================

(function () {

    const button = document.getElementById("restartcourse");
    const dialog = document.getElementById("restartdialog");
    const count = document.getElementById("restartcount");

    button.innerHTML = icon("undo", 14, 2) + "<span>Restart course</span>";

    button.onclick = function () {
        count.textContent = completed.size + " of 40";
        dialog.showModal();
        document.getElementById("restartcancel").focus();
    };

    document.getElementById("restartcancel").onclick = function () {
        dialog.close();
    };

    document.getElementById("restartconfirm").onclick = function () {

        dialog.close();

        // Clear saved progress
        completed.clear();
        visited = {};
        storage.set("completed", []);
        storage.set("visited", {});

        // Collapse the progress card and chapters back to the start
        const body = document.getElementById("progressbody");
        body.hidden = true;
        document.getElementById("courseprogress").setAttribute("aria-expanded", "false");
        document.getElementById("progresscard").classList.remove("is-open");
        openChapters.clear();
        openChapters.add(0);

        // Back to the first lesson, step 1
        const first = catalog[0].id;
        current = first;
        step = 0;
        if (typeof closeDrawer === "function") closeDrawer();
        go(first, 0);
        render();
        document.getElementById("chapters").scrollTop = 0;
    };

    // While the box is open, keep the lesson's keyboard shortcuts
    // (arrows, Space, R) from acting on the page behind it.
    document.addEventListener("keydown", function (e) {
        if (dialog.open) e.stopImmediatePropagation();
    }, true);

})();
