(() => {
  'use strict';

  const nav = document.querySelector('nav');
  const menuButton = document.getElementById('hamburger');
  const menu = document.getElementById('nav-links');
  const mobile = window.matchMedia('(max-width: 1100px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (nav && menuButton && menu) {
    function setMenu(open, returnFocus = false) {
      const expanded = mobile.matches && open;
      if (!expanded && returnFocus) menuButton.focus();
      menuButton.setAttribute('aria-expanded', String(expanded));
      menuButton.setAttribute('aria-label', expanded ? 'Close menu' : 'Open menu');
      menuButton.classList.toggle('open', expanded);
      menu.classList.toggle('open', expanded);
      menu.hidden = mobile.matches && !expanded;
    }
    function updateHeight() {
      document.documentElement.style.setProperty('--nav-height', nav.getBoundingClientRect().height + 'px');
    }
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', event => {
      if (event.target.closest('a')) setMenu(false, mobile.matches && menu.contains(document.activeElement));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        setMenu(false, true);
      }
    });
    document.addEventListener('click', event => {
      if (!nav.contains(event.target)) setMenu(false, menu.contains(document.activeElement));
    });
    nav.addEventListener('focusout', event => {
      if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
    });
    mobile.addEventListener('change', () => {
      setMenu(false, mobile.matches && menu.contains(document.activeElement));
      updateHeight();
    });
    nav.classList.add('nav-ready');
    setMenu(false);
    updateHeight();
    if ('ResizeObserver' in window) new ResizeObserver(updateHeight).observe(nav);
  }

  const contacts = document.querySelector('.quick-contact-actions');
  const wechatButton = document.querySelector('.wechat-float');
  const popup = document.getElementById('wechatPopup');
  if (contacts && wechatButton && popup) {
    function setWechat(open, returnFocus = false) {
      if (!open && returnFocus) wechatButton.focus();
      popup.hidden = !open;
      popup.classList.toggle('open', open);
      wechatButton.setAttribute('aria-expanded', String(open));
    }
    wechatButton.addEventListener('click', () => setWechat(popup.hidden));
    popup.querySelector('.popup-close').addEventListener('click', () => setWechat(false, true));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !popup.hidden) {
        event.preventDefault();
        setWechat(false, true);
      }
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.wechat-float-wrap')) setWechat(false, popup.contains(document.activeElement));
    });
    contacts.addEventListener('focusout', event => {
      if (event.relatedTarget && !contacts.contains(event.relatedTarget)) setWechat(false);
    });
    setWechat(false);
    contacts.classList.add('contact-ready');
  }

  document.querySelectorAll('details.faq-item').forEach(details => {
    details.addEventListener('keydown', event => {
      if (event.key === 'Escape' && details.open) {
        details.open = false;
        details.querySelector('summary').focus();
        event.preventDefault();
      }
    });
  });

  const serviceTabs = [...document.querySelectorAll('.service-tab')];
  const panels = [...document.querySelectorAll('.pricing-panel')];
  if (serviceTabs.length && panels.length) {
    function selectService(tab, moveFocus = false) {
      serviceTabs.forEach(button => {
        const selected = button === tab;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(panel => {
        const selected = panel.id === tab.getAttribute('aria-controls');
        panel.hidden = !selected;
        panel.classList.toggle('active', selected);
      });
      if (moveFocus) tab.focus();
    }
    serviceTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectService(tab));
      tab.addEventListener('keydown', event => {
        const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        let target;
        if (offset) target = serviceTabs[(index + offset + serviceTabs.length) % serviceTabs.length];
        if (event.key === 'Home') target = serviceTabs[0];
        if (event.key === 'End') target = serviceTabs[serviceTabs.length - 1];
        if (target) {
          event.preventDefault();
          selectService(target, true);
        }
      });
    });
    document.querySelectorAll('[data-jump-panel]').forEach(link => {
      link.addEventListener('click', event => {
        const tab = serviceTabs.find(button => button.dataset.panel === link.dataset.jumpPanel);
        if (!tab) return;
        event.preventDefault();
        selectService(tab);
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        panel.focus({preventScroll: true});
        panel.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start'});
      });
    });
    selectService(serviceTabs.find(tab => tab.getAttribute('aria-selected') === 'true') || serviceTabs[0]);
    document.documentElement.classList.add('pricing-ready');
  }

  const currencyButtons = [...document.querySelectorAll('[data-currency]')];
  const symbols = {cny: '\u00a5', usd: '$', hkd: 'HK$', eur: '\u20ac'};
  currencyButtons.forEach(button => {
    button.addEventListener('click', () => {
      currencyButtons.forEach(other => {
        const selected = other === button;
        other.classList.toggle('active', selected);
        other.setAttribute('aria-pressed', String(selected));
      });
      const currency = button.dataset.currency;
      document.querySelectorAll('.curr-val').forEach(value => {
        value.textContent = symbols[currency] + Number(value.getAttribute('data-' + currency)).toLocaleString();
      });
    });
  });
})();
