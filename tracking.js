/* Google Ads call counting and the cookies box. Used by index.html and cookies.html. */
(function () {
  'use strict';

  // Count phone taps: sends the Google Ads conversion when a phone number is tapped,
  // once per page view so a double tap is not counted twice
  var CALL = 'AW-18572804307/sGklCIbg6NIdENOBmphF';
  var counted = false;
  document.addEventListener('click', function (e) {
    if (counted || !e.target.closest || !e.target.closest('a[href^="tel:"]')) return;
    if (typeof window.gtag !== 'function') return;
    counted = true;
    window.gtag('event', 'conversion', { send_to: CALL });
  });

  // Cookies box: Google Ads cookies are only used after "Accept"
  var KEY = 'cookie-choice';
  var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var bar = null;

  // If someone accepted before and now rejects, remove what Google Ads stored
  var clearAdCookies = function () {
    var parts = location.hostname.split('.');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_gcl') !== 0) return;
      var gone = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = gone;
      for (var i = 0; i < parts.length - 1; i++) {
        document.cookie = gone + '; domain=.' + parts.slice(i).join('.');
      }
    });
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf('_gcl') === 0) localStorage.removeItem(k);
      });
    } catch (e) {}
  };

  var choose = function (yes) {
    try { localStorage.setItem(KEY, yes ? 'yes' : 'no'); } catch (e) {}
    if (typeof window.gtag === 'function') {
      var ads = yes ? 'granted' : 'denied';
      window.gtag('consent', 'update', { ad_storage: ads, ad_user_data: ads });
    }
    if (!yes) clearAdCookies();
    bar.remove();
    bar = null;
  };

  var showBar = function (focus) {
    if (!bar) {
      bar = document.createElement('section');
      bar.className = 'cookie';
      bar.setAttribute('aria-label', 'Cookies and data');
      bar.tabIndex = -1;
      bar.innerHTML =
        '<p><strong>Cookies and data</strong> This site uses cookies and data to operate and to measure our adverts. ' +
        'To see more <a href="cookies.html">click here</a>.</p>' +
        '<div class="cookie-btns"><button type="button" data-cookie="no">Reject</button><button type="button" data-cookie="yes">Accept</button></div>';
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cookie]');
        if (b) choose(b.getAttribute('data-cookie') === 'yes');
      });
      document.body.insertBefore(bar, document.body.firstChild);
    }
    if (focus) bar.focus();
  };

  document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
    b.addEventListener('click', function () { showBar(true); });
  });
  if (read() === null) showBar(false);
})();
