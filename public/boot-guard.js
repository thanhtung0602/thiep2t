(function () {
  var KEY = 'thiep2t_asset_reload_ts';
  var healAttempted = false;
  var lastBootError = '';

  // Activate deferred decorative Google Fonts stylesheet without inline onload handler (CSP-safe)
  var fontLink = document.getElementById('thiep2t-decorative-fonts');
  if (fontLink) {
    if (fontLink.sheet) {
      fontLink.media = 'all';
    } else {
      fontLink.addEventListener('load', function () {
        fontLink.media = 'all';
      });
    }
  }

  function showBootFallback() {
    if (window.__THIEP2T_BOOTED__) return;
    var root = document.getElementById('root');
    if (!root || root.childElementCount > 0) return;
    var diag = lastBootError
      ? '<p style="margin:14px 0 0;font-size:11px;color:#9b8e84;word-break:break-word;">' +
        String(lastBootError).replace(/[<>&]/g, '') +
        '</p>'
      : '';
    root.innerHTML =
      '<div style="min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;background:#faf7f2;font-family:\'Be Vietnam Pro\',sans-serif;color:#2c2420;text-align:center;">' +
      '<div style="max-width:420px;background:rgba(255,255,255,0.92);border:1px solid rgba(197,160,89,0.35);border-radius:24px;padding:28px 24px;box-shadow:0 16px 40px rgba(44,36,32,0.08);">' +
      '<p style="margin:0 0 8px;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#a07d3a;font-weight:700;">Thiệp 2T</p>' +
      '<h1 style="margin:0 0 10px;font-size:20px;font-weight:700;">Đang tải phiên bản mới nhất</h1>' +
      '<p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#5e544d;">Trang vừa được cập nhật hoặc mạng đang chập chờn. Nhấn nút bên dưới để tải lại trang ngay nhé.</p>' +
      '<button id="thiep2t-retry-btn" type="button" style="cursor:pointer;border:none;border-radius:999px;padding:12px 24px;background:#2c2420;color:#fff;font-size:14px;font-weight:600;">Tải lại trang</button>' +
      diag +
      '</div></div>';
    var btn = document.getElementById('thiep2t-retry-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        try {
          sessionStorage.removeItem(KEY);
          sessionStorage.removeItem('thiep2t_chunk_reload_ts');
        } catch (e) {}
        if (window.caches && typeof window.caches.keys === 'function') {
          window.caches
            .keys()
            .then(function (names) {
              return Promise.all(
                names.map(function (n) {
                  return window.caches.delete(n);
                })
              );
            })
            .catch(function () {})
            .finally(function () {
              window.location.reload();
            });
          return;
        }
        window.location.reload();
      });
    }
  }

  function selfHealFromFreshHtml() {
    if (window.__THIEP2T_BOOTED__ || healAttempted) return Promise.resolve(false);
    healAttempted = true;
    if (typeof window.fetch !== 'function') return Promise.resolve(false);
    return window
      .fetch('/index.html?_bust=' + Date.now(), {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      })
      .then(function (res) {
        if (!res.ok) return false;
        return res.text().then(function (html) {
          var jsMatch = html.match(/src="(\/assets\/app-[^"]+\.js)"/);
          var cssMatch = html.match(/href="(\/assets\/app-[^"]+\.css)"/);
          if (!jsMatch || !jsMatch[1]) return false;
          var freshJs = jsMatch[1];
          if (document.querySelector('script[src="' + freshJs + '"]')) return false;
          if (cssMatch && cssMatch[1] && !document.querySelector('link[href="' + cssMatch[1] + '"]')) {
            var link = document.createElement('link');
            link.rel = 'stylesheet';
            link.crossOrigin = 'anonymous';
            link.href = cssMatch[1];
            document.head.appendChild(link);
          }
          var script = document.createElement('script');
          script.type = 'module';
          script.crossOrigin = 'anonymous';
          script.src = freshJs;
          document.head.appendChild(script);
          return true;
        });
      })
      .catch(function () {
        return false;
      });
  }

  function recoverStaleAssets() {
    if (window.__THIEP2T_BOOTED__) return;
    selfHealFromFreshHtml().then(function (injected) {
      if (injected || window.__THIEP2T_BOOTED__) return;
      try {
        var last = Number(sessionStorage.getItem(KEY) || '0');
        if (Date.now() - last < 60000) {
          showBootFallback();
          return;
        }
        sessionStorage.setItem(KEY, String(Date.now()));
      } catch (e) {
        showBootFallback();
        return;
      }
      var url = new URL(window.location.href);
      url.searchParams.set('_v', String(Date.now()));
      window.location.replace(url.toString());
    });
  }

  window.addEventListener(
    'error',
    function (ev) {
      var t = ev && ev.target;
      if (t && (t.src || t.href)) {
        var src = t.src || t.href || '';
        if (src.indexOf('/assets/') !== -1) {
          lastBootError = 'Asset failed: ' + src;
          recoverStaleAssets();
        }
        return;
      }
      if (!window.__THIEP2T_BOOTED__ && ev && ev.message) {
        lastBootError = String(ev.message);
      }
    },
    true
  );
  window.addEventListener('unhandledrejection', function (ev) {
    var reason = ev && ev.reason;
    var msg = String((reason && reason.message) || reason || '');
    if (
      !window.__THIEP2T_BOOTED__ &&
      (msg.indexOf('Failed to fetch dynamically imported module') !== -1 ||
        msg.indexOf('Importing a module script failed') !== -1)
    ) {
      lastBootError = msg;
      recoverStaleAssets();
    }
  });
  window.setTimeout(function () {
    var root = document.getElementById('root');
    if (!window.__THIEP2T_BOOTED__ && root && root.childElementCount === 0) {
      selfHealFromFreshHtml().then(function (injected) {
        if (!injected) showBootFallback();
      });
    }
  }, 15000);
})();
