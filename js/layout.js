/* Shared D-talks layout loader. Component links resolve from the project root,
   so the same files work on root pages and pages inside nested folders. */
(() => {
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

  Promise.all([
    mountComponent('site-header', 'includes/header.html', 'header'),
    mountComponent('site-footer', 'includes/footer.html', 'footer')
  ]).catch((error) => {
    console.error('D-talks shared layout:', error);
  });
})();
