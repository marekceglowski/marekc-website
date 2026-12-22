// Tracks where the sticky sidebar's bottom edge sits over the content,
// so CSS can fade text out as it scrolls beneath it (see sub.css).
(function () {
    var sidebar = document.querySelector('.sidebar');
    var content = document.querySelector('.sidebar-layout .content');
    if (!sidebar || !content) return;

    var pending = false;
    function update() {
        pending = false;
        var offset = sidebar.getBoundingClientRect().bottom - content.getBoundingClientRect().top;
        content.style.setProperty('--fade-start', offset + 'px');
    }
    function schedule() {
        if (!pending) { pending = true; requestAnimationFrame(update); }
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // The genre list loads after the page, which changes the sidebar's height.
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(sidebar);
    update();
})();
