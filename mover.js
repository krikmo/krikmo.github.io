javascript:(function () {
    let attempts = 0;
    let targetUrl = location.href;
    let videoId = (location.pathname.match(/^\/live\/([\w-]+)/) || [])[1] || new URLSearchParams(location.search).get('v');

    function mainLogic() {
        if (videoId) {
            if (getSelectedText()) {
                editTitle(getSelectedText());
                redirect();
            } else {
                grabTime();
            }
        } else if (location.href.endsWith('/live')) {
            editTitle(getSelectedText() || 'LIVE');
            redirect();
        } else {
            editTitle(getSelectedText());
            redirect();
        }
    }

    function grabTime() {
        const mp = document.getElementById('movie_player');
        const mpData = mp && typeof mp.getVideoData === 'function' ? mp.getVideoData() : null;
        if (mp && mpData && typeof mp.getCurrentTime === 'function') {
            const t = mp.getCurrentTime();
            const known = typeof mp.getDuration === 'function' && mp.getDuration() > 0;
            if (typeof t === 'number' && isFinite(t) && t >= 0 && (mpData.isLive === true || known)) {
                editTitle(formatSeconds(t));
                stampUrl(t);
                redirect();
                return;
            }
        }
        const v = document.querySelector('video.html5-main-video') || document.querySelector('video');
        if (v && isFinite(v.currentTime) && v.currentTime > 0) {
            editTitle(formatSeconds(v.currentTime));
            stampUrl(v.currentTime);
            redirect();
            return;
        }
        const meta = document.querySelector('meta[itemprop=duration]');
        if (meta) {
            const secs = parseIsoDuration(meta.getAttribute('content'));
            if (secs > 0) {
                editTitle(formatSeconds(secs));
                redirect();
                return;
            }
        }
        if (++attempts < 60) {
            setTimeout(grabTime, 200);
        } else {
            editTitle(document.querySelector('#live-chat-iframe') ? 'LIVE' : '');
            redirect();
        }
    }

    function parseIsoDuration(iso) {
        const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
        return m ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + +(m[3] || 0) : 0;
    }

    function stampUrl(secs) {
        const u = new URL('https://www.youtube.com/watch');
        u.searchParams.set('v', videoId);
        u.searchParams.delete('t');
        u.searchParams.set('t', Math.floor(secs) + 's');
        targetUrl = u.toString();
    }

    function formatSeconds(s) {
        s = Math.max(0, Math.floor(s));
        const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
        const p = (n) => String(n).padStart(2, '0');
        return h > 0 ? `${h}:${p(m)}:${p(sec)}` : `${m}:${p(sec)}`;
    }

    function editTitle(prefix) {
        document.title = document.title.replace(/^\(\d+\)\s*/, '');
        if (prefix) {
            document.title = `${prefix} | ${document.title}`;
        }
    }

    function redirect() {
        location = `https://krikmo.github.io/black.html#url:${encodeURIComponent(targetUrl)}?|title:${encodeURIComponent(document.title)}`;
    }

    function getSelectedText() {
        return window.getSelection().toString().trim();
    }

    mainLogic();
})();
