/* Shared D-talks layout loader. Component links resolve from the project root,
   so the same files work on root pages and pages inside nested folders. */
(() => {
  // Central contact details. Update this one object if the number changes.
  const CONTACT = Object.freeze({
    phoneDigits: '918979713366',
    phoneDisplay: '+91 89797 13366',
    whatsappMessage: 'Hi Diwas, I visited your portfolio and would like to connect.'
  });

  const currentScript = document.currentScript;
  if (!currentScript || !currentScript.src) return;

  const siteRoot = new URL('../', currentScript.src);

  function loadStylesheet() {
    if (document.getElementById('dtalks-shared-layout-css')) return;
    const stylesheet = document.createElement('link');
    stylesheet.id = 'dtalks-shared-layout-css';
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('css/layout.css', siteRoot).href;
    document.head.appendChild(stylesheet);
  }

  function setRootRelativePaths(container) {
    container.querySelectorAll('[data-site-path]').forEach((link) => {
      link.href = new URL(link.dataset.sitePath, siteRoot).href;
    });

    container.querySelectorAll('[data-site-asset]').forEach((asset) => {
      asset.src = new URL(asset.dataset.siteAsset, siteRoot).href;
    });
  }

  function initialiseNavigation(container) {
    const page = document.body.dataset.sitePage || '';
    const links = container.querySelector('.site-header__links');
    const toggle = container.querySelector('.site-header__toggle');

    links.querySelectorAll('[data-page]').forEach((link) => {
      if (link.dataset.page === page) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    const closeMenu = () => {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
    };

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      links.classList.toggle('is-open', !isOpen);
    });

    links.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!container.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 680) closeMenu();
    });
  }

  function buildWhatsAppUrl() {
    return `https://wa.me/${CONTACT.phoneDigits}?text=${encodeURIComponent(CONTACT.whatsappMessage)}`;
  }

  function configureContactLinks() {
    document.querySelectorAll('[data-contact-phone]').forEach((link) => {
      link.href = `tel:+${CONTACT.phoneDigits}`;
      const display = link.querySelector('[data-contact-phone-display]');
      if (display) display.textContent = CONTACT.phoneDisplay;
    });

    document.querySelectorAll('[data-contact-whatsapp]').forEach((link) => {
      link.href = buildWhatsAppUrl();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
  }

  function mountWhatsAppButton() {
    if (document.getElementById('dtalks-whatsapp-float')) return;

    const button = document.createElement('a');
    button.id = 'dtalks-whatsapp-float';
    button.className = 'dtalks-whatsapp-float';
    button.href = buildWhatsAppUrl();
    button.target = '_blank';
    button.rel = 'noopener noreferrer';
    button.setAttribute('aria-label', 'Chat with Diwas on WhatsApp');
    button.setAttribute('title', 'Chat on WhatsApp');
    button.innerHTML = `
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M16.02 2.67A13.23 13.23 0 0 0 4.63 22.63L2.8 29.33l6.86-1.8a13.25 13.25 0 1 0 6.36-24.86Zm0 24.1a10.8 10.8 0 0 1-5.5-1.5l-.4-.24-4.07 1.07 1.09-3.96-.26-.41a10.82 10.82 0 1 1 9.14 5.04Zm5.94-8.1c-.32-.16-1.9-.94-2.2-1.04-.3-.11-.51-.16-.73.16-.21.32-.83 1.04-1.02 1.25-.19.22-.38.24-.7.08-.32-.16-1.36-.5-2.58-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.22 0-.57.08-.86.4-.3.32-1.13 1.1-1.13 2.68s1.16 3.1 1.32 3.32c.16.21 2.27 3.46 5.5 4.85.77.33 1.37.53 1.84.67.77.24 1.47.2 2.02.12.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.14-.3-.22-.62-.38Z"/>
      </svg>`;
    document.body.appendChild(button);
  }

  async function mountComponent(mountId, componentPath, componentName) {
    const mountPoint = document.getElementById(mountId);
    if (!mountPoint) return;

    loadStylesheet();
    const response = await fetch(new URL(componentPath, siteRoot));
    if (!response.ok) {
      throw new Error(`Unable to load shared ${componentName} (${response.status})`);
    }

    mountPoint.innerHTML = await response.text();
    setRootRelativePaths(mountPoint);

    if (componentName === 'header') {
      initialiseNavigation(mountPoint);
    }
  }

  loadStylesheet();
  configureContactLinks();
  mountWhatsAppButton();

  Promise.all([
    mountComponent('site-header', 'includes/header.html', 'header'),
    mountComponent('site-footer', 'includes/footer.html', 'footer')
  ]).catch((error) => {
    console.error('D-talks shared layout:', error);
  });
})();
