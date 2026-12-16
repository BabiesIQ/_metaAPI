(() => {
  const menuSelector = '.spotlight-pill, .spotlight-list';
  const activeSelector = '[aria-current]:not([aria-current="false"]), [data-status="active"], [aria-expanded="true"]';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menus = new WeakMap();

  function itemIn(menu, element) {
    if (!(element instanceof Element)) return null;
    const item = element.closest('a[href], button:not(:disabled)');
    return item?.parentElement === menu ? item : null;
  }

  function activeItem(menu) {
    return [...menu.children].find(item => item.matches(activeSelector) && itemIn(menu, item)) ?? null;
  }

  function position(menu, element) {
    const bounds = menu.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return {
      x: rect.left - bounds.left + menu.scrollLeft - menu.clientLeft,
      y: rect.top - bounds.top + menu.scrollTop - menu.clientTop,
      width: rect.width,
      height: rect.height,
    };
  }

  const translate = (x, y) => `translate3d(${x}px, ${y}px, 0)`;

  function move(menu, state, item, animate = true) {
    if (item === state.item && animate) return;
    const { light } = state;
    const from = state.item ? position(menu, light) : null;
    state.animation?.cancel();
    state.item = item;
    if (!item) {
      light.style.opacity = '0';
      return;
    }

    const to = position(menu, item);
    const radius = getComputedStyle(item).borderRadius;
    const target = {
      transform: translate(to.x, to.y),
      width: `${to.width}px`,
      height: `${to.height}px`,
      borderRadius: radius,
      opacity: '1',
    };
    Object.assign(light.style, target);
    if (!from || !animate || reducedMotion.matches || typeof light.animate !== 'function') return;

    const horizontal = to.x - from.x;
    const vertical = to.y - from.y;
    if (Math.hypot(horizontal, vertical) < 2) return;
    const hop = Math.min(12, 6 + Math.hypot(horizontal, vertical) / 28);
    state.animation = light.animate([
      {
        transform: translate(from.x, from.y),
        width: `${from.width}px`,
        height: `${from.height}px`,
        easing: 'cubic-bezier(.2,.7,.35,1)',
      },
      {
        offset: .62,
        transform: translate(from.x + horizontal * .89, from.y + vertical * .89 - hop),
        width: target.width,
        height: target.height,
        easing: 'cubic-bezier(.5,.05,.8,.8)',
      },
      {
        offset: .87,
        transform: translate(to.x + Math.sign(horizontal) * 2, to.y + 2),
        easing: 'ease-out',
      },
      target,
    ], { duration: 390 });
  }

  function restore(menu, state) {
    const focused = itemIn(menu, document.activeElement);
    move(menu, state, focused?.matches(':focus-visible') ? focused : state.hover ?? activeItem(menu));
  }

  function enhance(menu) {
    if (menus.has(menu)) return menus.get(menu);
    const light = document.createElement('span');
    light.className = 'spotlight-traveler';
    light.setAttribute('aria-hidden', 'true');
    menu.prepend(light);
    menu.dataset.spotlightMotion = '';
    const state = { light, item: null, hover: null, animation: null };
    menus.set(menu, state);
    move(menu, state, activeItem(menu), false);

    menu.addEventListener('pointerleave', event => {
      if (event.pointerType === 'touch') return;
      state.hover = null;
      restore(menu, state);
    });
    menu.addEventListener('focusout', () => queueMicrotask(() => restore(menu, state)));
    new MutationObserver(() => restore(menu, state)).observe(menu, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-current', 'data-status', 'aria-expanded'],
    });
    return state;
  }

  function follow(event, hover = false) {
    if (!(event.target instanceof Element)) return;
    const menu = event.target.closest(menuSelector);
    const item = menu && itemIn(menu, event.target);
    if (!item) return;
    const state = enhance(menu);
    if (hover) state.hover = item;
    move(menu, state, item);
  }

  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') follow(event, true);
  });
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') follow(event);
  }, { passive: true });
  document.addEventListener('focusin', event => follow(event));
  document.addEventListener('click', event => follow(event), true);
  window.addEventListener('resize', () => {
    for (const menu of document.querySelectorAll('[data-spotlight-motion]')) {
      const state = menus.get(menu);
      if (state) move(menu, state, state.item?.isConnected ? state.item : activeItem(menu), false);
    }
  });
})();
