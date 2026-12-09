// VELON Accessories — page behaviour
// The only things to change when the business grows live here.
var VELON_CONFIG = {
  instagram: 'velon_accessories',
  // Where the order form posts. Access key from Web3Forms, tied to the owner's email.
  formEndpoint: 'https://api.web3forms.com/submit',
  whatsapp: '' // left empty on purpose: no phone number on the page
};

(function () {
  'use strict';

  var toast = document.getElementById('toast');
  var toastTimer;

  function track(name, data) {
    if (typeof window.velonTrack === 'function') window.velonTrack(name, data);
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }

  /* ---------- product cards ---------- */

  document.querySelectorAll('.qty').forEach(function (box) {
    var output = box.querySelector('output');
    var minus = box.querySelector('[data-step="-1"]');
    var plus = box.querySelector('[data-step="1"]');
    var value = 1;

    function render() {
      output.textContent = value;
      minus.disabled = value <= 1;
    }

    minus.addEventListener('click', function () { if (value > 1) { value -= 1; render(); } });
    plus.addEventListener('click', function () { if (value < 20) { value += 1; render(); } });
    render();
    box.getValue = function () { return value; };
  });

  document.querySelectorAll('.variants').forEach(function (group) {
    group.addEventListener('click', function (event) {
      var button = event.target.closest('.variant');
      if (!button) return;
      var already = button.getAttribute('aria-pressed') === 'true';
      group.querySelectorAll('.variant').forEach(function (other) {
        other.setAttribute('aria-pressed', 'false');
      });
      button.setAttribute('aria-pressed', already ? 'false' : 'true');
    });
  });

  /* ---------- order form ---------- */

  var form = document.getElementById('order-form');
  var itemSelect = document.getElementById('order-item');
  var variantSelect = document.getElementById('order-variant');
  var qtyInput = document.getElementById('order-qty');
  var totalLine = document.getElementById('order-total');
  var statusLine = document.getElementById('order-status');
  var submitButton = document.getElementById('order-submit');

  function fillVariants() {
    if (!itemSelect || !variantSelect) return;
    var option = itemSelect.options[itemSelect.selectedIndex];
    var list = option ? (option.getAttribute('data-variants') || '') : '';
    variantSelect.innerHTML = '<option value="">مش محدد</option>';
    list.split('|').filter(Boolean).forEach(function (name) {
      var el = document.createElement('option');
      el.value = name;
      el.textContent = name;
      variantSelect.appendChild(el);
    });
  }

  function updateTotal() {
    if (!itemSelect || !qtyInput || !totalLine) return;
    var option = itemSelect.options[itemSelect.selectedIndex];
    var price = option ? Number(option.getAttribute('data-price')) : 0;
    var qty = Number(qtyInput.value) || 0;
    if (!price || qty < 1) {
      totalLine.textContent = 'الشحن بيتحسب حسب المحافظة، وهنأكدلك الإجمالي قبل الدفع.';
      return;
    }
    totalLine.textContent = 'إجمالي القطع: ' + (price * qty) + ' جنيه + الشحن حسب المحافظة.';
  }

  if (itemSelect) {
    itemSelect.addEventListener('change', function () { fillVariants(); updateTotal(); });
  }
  if (qtyInput) {
    qtyInput.addEventListener('input', updateTotal);
  }
  fillVariants();
  updateTotal();

  // "اطلب دلوقتي" on a card fills the form and takes you there.
  document.querySelectorAll('.card [data-order]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (!form) return;
      event.preventDefault();
      var card = link.closest('.card');
      var slug = card.getAttribute('data-slug');
      var qtyBox = card.querySelector('.qty');
      var chosen = card.querySelector('.variant[aria-pressed="true"]');

      if (itemSelect) {
        Array.prototype.forEach.call(itemSelect.options, function (option) {
          if (option.getAttribute('data-slug') === slug) itemSelect.value = option.value;
        });
        fillVariants();
      }
      if (qtyInput) qtyInput.value = qtyBox && qtyBox.getValue ? qtyBox.getValue() : 1;
      if (variantSelect && chosen) variantSelect.value = chosen.textContent.trim();
      updateTotal();
      track('order-start', { piece: slug });

      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var nameInput = form.querySelector('input[name="الاسم"]');
      if (nameInput) setTimeout(function () { nameInput.focus({ preventScroll: true }); }, 420);
    });
  });

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = new FormData(form);
      var payload = {};
      data.forEach(function (value, key) {
        if (String(value).trim() !== '') payload[key] = value;
      });
      payload.access_key = form.querySelector('input[name="access_key"]').value;
      payload.page = window.location.href;

      submitButton.disabled = true;
      submitButton.textContent = 'بنبعت…';
      statusLine.className = 'form-status';
      statusLine.textContent = '';

      fetch(VELON_CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (response) { return response.json(); })
        .then(function (result) {
          if (!result.success) throw new Error(result.message || 'failed');
          track('order-sent', { piece: payload['القطعة'] || '' });
          form.innerHTML = '<div class="form-done"><h3>وصلنا طلبك</h3>' +
            '<p>هنرد عليك على انستجرام نأكد الشحن والإجمالي. لو مستعجل، ابعتلنا رسالة على ' +
            '<a href="https://ig.me/m/velon_accessories" target="_blank" rel="noopener">@velon_accessories</a>.</p></div>';
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        })
        .catch(function () {
          submitButton.disabled = false;
          submitButton.textContent = 'ابعت الطلب';
          statusLine.className = 'form-status error';
          statusLine.textContent = 'الطلب مابعتش. جرّب تاني، أو ابعتلنا على انستجرام @velon_accessories.';
        });
    });
  }

  /* ---------- photo lightbox ---------- */

  var lightbox = document.getElementById('lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    var boxImg = document.getElementById('lightbox-img');
    var boxName = document.getElementById('lightbox-name');
    var boxPost = document.getElementById('lightbox-post');
    var boxPrev = document.getElementById('lightbox-prev');
    var boxNext = document.getElementById('lightbox-next');
    var shots = [];
    var shotIndex = 0;

    function showShot(i) {
      if (!shots.length) return;
      shotIndex = (i + shots.length) % shots.length;
      boxImg.src = shots[shotIndex].src;
      boxImg.alt = shots[shotIndex].alt || '';
      var many = shots.length > 1;
      if (boxPrev) boxPrev.hidden = !many;
      if (boxNext) boxNext.hidden = !many;
    }

    document.querySelectorAll('.card-media').forEach(function (button) {
      button.addEventListener('click', function () {
        var card = button.closest('.card');
        var strip = button.querySelector('.shots');
        var startIndex = 0;
        if (strip && strip.clientWidth) {
          startIndex = Math.round(Math.abs(strip.scrollLeft) / strip.clientWidth);
        }
        shots = Array.prototype.map.call(button.querySelectorAll('img'), function (img) {
          return { src: img.currentSrc || img.src, alt: img.alt };
        });
        boxName.textContent = card ? card.getAttribute('data-name') : '';
        boxPost.href = button.getAttribute('data-post') || '#';
        showShot(startIndex);
        track('photo-open', { piece: card ? card.getAttribute('data-slug') : '' });
        lightbox.showModal();
      });
    });

    if (boxPrev) boxPrev.addEventListener('click', function () { showShot(shotIndex - 1); });
    if (boxNext) boxNext.addEventListener('click', function () { showShot(shotIndex + 1); });
    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') showShot(shotIndex + 1);
      if (event.key === 'ArrowLeft') showShot(shotIndex - 1);
    });

    document.getElementById('lightbox-close').addEventListener('click', function () { lightbox.close(); });
    lightbox.addEventListener('click', function (event) { if (event.target === lightbox) lightbox.close(); });
  }

  /* dots under swipeable card photos */
  document.querySelectorAll('.card-media .shots').forEach(function (strip) {
    var dots = strip.parentElement.querySelector('.dots');
    if (!dots) return;
    strip.addEventListener('scroll', function () {
      var index = Math.round(Math.abs(strip.scrollLeft) / strip.clientWidth);
      Array.prototype.forEach.call(dots.children, function (dot, j) {
        dot.classList.toggle('on', j === index);
      });
    }, { passive: true });
  });

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
