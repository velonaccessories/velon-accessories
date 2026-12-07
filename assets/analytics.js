// VELON price list — analytics helper (Umami Cloud, free Hobby plan).
// Umami is cookieless: no cookie banner, no personal data, no card.
// Website ID from the Umami dashboard (website "VELON Accessories", EU region).
(function () {
  var UMAMI_ID = '65d08a1d-2417-4580-bd79-b280f8e64965';
  var UMAMI_SRC = 'https://cloud.umami.is/script.js';

  if (UMAMI_ID) {
    var s = document.createElement('script');
    s.defer = true;
    s.src = UMAMI_SRC;
    s.setAttribute('data-website-id', UMAMI_ID);
    document.head.appendChild(s);
  }

  // Named event, ignored until the analytics script is live.
  window.velonTrack = function (name, data) {
    try {
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(name, data || {});
      }
    } catch (e) { /* analytics must never break the page */ }
  };
})();
