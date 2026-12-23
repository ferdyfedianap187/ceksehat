/* ==========================================================================
   LOADING SCREEN CONTROLLER (SPINNER LINGKARAN -> CEKLIS)
   ========================================================================== */
const LoadingScreen = (function () {
    let closed = false;
    let done = false;

    function getEl(id) {
        return document.getElementById(id);
    }

    function setStatus(message, isDone = false) {
        const status = getEl('loadingStatus');
        if (!status) return;
        if (message) status.textContent = message;
        status.classList.toggle('is-done', isDone);
    }

    function markDone() {
        if (done) return;
        done = true;

        const indicator = getEl('loadingIndicator');
        if (indicator) indicator.classList.add('is-done');
        setStatus('Siap digunakan!', true);
    }

    function hide() {
        if (closed) return;
        closed = true;

        const screen = getEl('loadingScreen');
        document.body.classList.remove('is-loading');

        if (!screen) return;
        screen.classList.add('is-hidden');

        setTimeout(() => {
            screen.style.display = 'none';
            screen.setAttribute('aria-hidden', 'true');
        }, 420);
    }

    function finishSequence() {
        setStatus('Mohon Tunggu');

        setTimeout(() => {
            markDone();
        }, 1050);

        setTimeout(() => {
            hide();
        }, 1650);
    }

    // Failsafe agar loading screen tidak pernah tersangkut
    setTimeout(() => {
        if (!closed) {
            markDone();
            hide();
        }
    }, 3200);

    return { setStatus, markDone, hide, finishSequence };
})();
