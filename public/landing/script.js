(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     0. i18n (RU / KK) — тексты с /api/i18n, cookie cocos_locale
     -------------------------------------------------------------------------- */
  let i18nLocale = 'ru';

  function buildLayers(dict) {
    return [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
      const tags = [`layer${i}_t1`, `layer${i}_t2`, `layer${i}_t3`]
        .map((k) => dict[k])
        .filter(Boolean);
      return {
        num: dict[`layer${i}_num`] || '',
        title: dict[`layer${i}_title`] || '',
        text: dict[`layer${i}_text`] || '',
        tags,
      };
    });
  }

  let LAYERS = buildLayers({});

  function applyI18n(dict) {
    if (!dict) return;
    LAYERS = buildLayers(dict);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && dict[key] != null) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (key && dict[key] != null) el.innerHTML = dict[key];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key && dict[key] != null) el.setAttribute('aria-label', dict[key]);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key && dict[key] != null) el.setAttribute('placeholder', dict[key]);
    });

    // refresh active layer detail if present
    const active = document.querySelector('#layers-list .layer-btn.is-active');
    if (active && layerDetail) {
      const idx = Number(active.dataset.layer);
      const item = LAYERS[idx];
      if (item) {
        layerDetail.querySelector('.layer-detail__num').textContent = item.num;
        layerDetail.querySelector('.layer-detail__title').textContent = item.title;
        layerDetail.querySelector('.layer-detail__text').textContent = item.text;
        const meta = layerDetail.querySelector('.layer-detail__meta');
        meta.innerHTML = item.tags.map((t) => `<span>${t}</span>`).join('');
      }
    }
  }

  function syncLangButtons(locale) {
    document.querySelectorAll('.lang-switch [data-locale]').forEach((btn) => {
      const on = btn.getAttribute('data-locale') === locale;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  async function setLocale(locale) {
    if (locale !== 'ru' && locale !== 'kk') return;
    i18nLocale = locale;
    document.documentElement.lang = locale === 'kk' ? 'kk' : 'ru';
    syncLangButtons(locale);
    try {
      await fetch('/api/locale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
      });
      const res = await fetch(`/api/i18n?locale=${locale}`);
      const data = await res.json();
      applyI18n(data.messages || {});
    } catch {
      // keep UI buttons synced even if network fails
    }
  }

  document.querySelectorAll('.lang-switch [data-locale]').forEach((btn) => {
    btn.addEventListener('click', () => setLocale(btn.getAttribute('data-locale')));
  });

  fetch('/api/i18n')
    .then((r) => r.json())
    .then((data) => {
      i18nLocale = data.locale === 'kk' ? 'kk' : 'ru';
      document.documentElement.lang = i18nLocale === 'kk' ? 'kk' : 'ru';
      syncLangButtons(i18nLocale);
      applyI18n(data.messages || {});
    })
    .catch(() => undefined);

  /* --------------------------------------------------------------------------
     1. Mobile Navigation Toggle
     -------------------------------------------------------------------------- */
  const burgerBtn = document.getElementById('burger-btn');
  const mobileNav = document.getElementById('mobile-nav');

  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      burgerBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileNav.hidden = true;
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Account dropdown in navbar */
  const accountDropdown = document.getElementById('account-dropdown');
  const accountBtn = document.getElementById('account-dropdown-btn');
  const accountMenu = document.getElementById('account-dropdown-menu');

  if (accountDropdown && accountBtn && accountMenu) {
    function closeAccountMenu() {
      accountDropdown.classList.remove('is-open');
      accountBtn.setAttribute('aria-expanded', 'false');
    }

    function openAccountMenu() {
      accountDropdown.classList.add('is-open');
      accountBtn.setAttribute('aria-expanded', 'true');
    }

    accountBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (accountDropdown.classList.contains('is-open')) closeAccountMenu();
      else openAccountMenu();
    });

    document.addEventListener('click', (e) => {
      if (!accountDropdown.contains(e.target)) closeAccountMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAccountMenu();
    });

    accountMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeAccountMenu());
    });
  }

  /* --------------------------------------------------------------------------
     2. Catalog Filter Pills
     -------------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-pills [data-filter]');
  const catalogCards = document.querySelectorAll('#catalog-grid [data-category]');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      catalogCards.forEach((card) => {
        const match = target === 'all' || card.dataset.category === target;
        card.hidden = !match;
      });
    });
  });

  /* --------------------------------------------------------------------------
     3. Interactive 9 Layers of Protection
     -------------------------------------------------------------------------- */
  const layerBtns = document.querySelectorAll('#layers-list .layer-btn');
  const layerDetail = document.getElementById('layer-detail');

  if (layerDetail && layerBtns.length) {
    layerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.layer);
        const item = LAYERS[idx];
        if (!item) return;

        layerBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        layerDetail.querySelector('.layer-detail__num').textContent = item.num;
        layerDetail.querySelector('.layer-detail__title').textContent = item.title;
        layerDetail.querySelector('.layer-detail__text').textContent = item.text;
        const meta = layerDetail.querySelector('.layer-detail__meta');
        meta.innerHTML = item.tags.map((t) => `<span>${t}</span>`).join('');
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. Native <dialog> Modals + Mandatory Light-Dismiss Fallback
     -------------------------------------------------------------------------- */
  const openDialogButtons = document.querySelectorAll('[data-open-dialog]');
  openDialogButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const dialog = document.getElementById(btn.dataset.openDialog);
      if (dialog instanceof HTMLDialogElement && !dialog.open) {
        dialog.showModal();
      }
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dialog = btn.closest('dialog');
      if (dialog instanceof HTMLDialogElement) dialog.close();
    });
  });

  // Certificate Lightbox
  const certDialog = document.getElementById('cert-dialog');
  const certDialogImg = document.getElementById('cert-dialog-img');
  const certDialogTitle = document.getElementById('cert-dialog-title');

  document.querySelectorAll('[data-cert-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!(certDialog instanceof HTMLDialogElement)) return;
      certDialogImg.src = btn.dataset.certSrc;
      certDialogImg.alt = btn.dataset.certTitle || 'Сертификат качества CoCo’s';
      certDialogTitle.textContent = btn.dataset.certTitle || 'Сертификат качества';
      certDialog.showModal();
    });
  });

  // Fallback for browsers without native <dialog closedby="any"> support (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. Partner Form Submission Feedback
     -------------------------------------------------------------------------- */
  const partnerForm = document.getElementById('partner-form');
  const formStatus = document.getElementById('form-status');

  if (partnerForm && formStatus) {
    partnerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!partnerForm.checkValidity()) {
        formStatus.textContent = 'Пожалуйста, заполните имя, телефон и email.';
        formStatus.classList.add('is-error');
        partnerForm.reportValidity();
        return;
      }
      const name = partnerForm.elements.name.value.trim();
      formStatus.classList.remove('is-error');
      formStatus.textContent = `Спасибо, ${name}! Заявка принята — менеджер CoCo’s свяжется с вами в ближайшее время.`;
      partnerForm.reset();
    });
  }

  /* --------------------------------------------------------------------------
     6. Floating Contact Widget
     -------------------------------------------------------------------------- */
  const floatingTrigger = document.getElementById('floating-trigger');
  const floatingMenu = document.getElementById('floating-menu');

  if (floatingTrigger && floatingMenu) {
    floatingTrigger.addEventListener('click', () => {
      const nextHidden = !floatingMenu.hidden;
      floatingMenu.hidden = nextHidden;
      floatingTrigger.setAttribute('aria-expanded', String(!nextHidden));
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#floating-widget') && !floatingMenu.hidden) {
        floatingMenu.hidden = true;
        floatingTrigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* --------------------------------------------------------------------------
     7. Scroll Reveal Fallback (only when native CSS view() timeline unsupported)
     -------------------------------------------------------------------------- */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const items = document.querySelectorAll('.reveal');
    items.forEach((el) => el.classList.add('is-js-hidden'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-js-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((el) => observer.observe(el));
  }
})();
