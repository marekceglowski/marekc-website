// Loads markdown files into <div class="md" data-src="content/page.md"></div> elements.
// Relative image/link paths are resolved from the .md file, so they also work in markdown editors.
(function () {
    function fixPaths(el, base) {
        el.querySelectorAll('img[src], a[href]').forEach(function (node) {
            var attr = node.tagName === 'IMG' ? 'src' : 'href';
            var value = node.getAttribute(attr);
            if (/^([a-z]+:|\/|#)/i.test(value)) return;
            node.setAttribute(attr, new URL(value, base).href);
        });
        el.querySelectorAll('a[href]').forEach(function (a) {
            if (a.href.split('#')[0] === location.href.split('#')[0]) {
                a.classList.add('current');
                a.setAttribute('aria-current', 'page');
                // Expand nested lists (e.g. subgenres) that contain the current page.
                for (var li = a.closest('li'); li && el.contains(li); li = li.parentElement.closest('li')) {
                    li.classList.add('open');
                }
            }
        });
        el.querySelectorAll('li > ul').forEach(function (ul) {
            ul.parentElement.classList.add('has-sub');
        });
        // Write ★ in link text to mark a favorite; it's colored via the .star class.
        el.querySelectorAll('a').forEach(function (a) {
            if (a.textContent.indexOf('\u2605') === -1) return;
            a.innerHTML = a.innerHTML.replace(/\s*\u2605/g, ' <span class="star" role="img" aria-label="favorite">\u2605</span>');
        });
        // A paragraph that's just a "listen on ..." / "watch trailer ..." link gets compact, right-aligned styling.
        el.querySelectorAll('p').forEach(function (p) {
            var a = p.querySelector('a');
            if (a && p.childElementCount === 1 && p.textContent.trim() === a.textContent.trim() && /^(listen|watch)\b/i.test(a.textContent.trim())) {
                p.classList.add('listen');
            }
        });
    }

    document.querySelectorAll('.md[data-src]').forEach(function (el) {
        var base = new URL(el.dataset.src, location.href);
        fetch(base)
            .then(function (res) {
                if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
                return res.text();
            })
            .then(function (text) {
                el.innerHTML = marked.parse(text);
                fixPaths(el, base);
            })
            .catch(function (err) {
                console.error('Could not load ' + el.dataset.src, err);
                el.innerHTML = '<p>Couldn\'t load this text. If you opened the file directly, run a local server instead.</p>';
            });
    });
})();
