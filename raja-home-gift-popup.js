(function () {
  'use strict';

  const sessionKey = 'rajaHomeGiftPopupShownV1';
  let shownInMemory = false;
  let storageUnavailable = false;
  let modalWaitAttempts = 0;

  function hasAlreadyShown() {
    if (shownInMemory) {
      return true;
    }

    if (storageUnavailable) {
      return false;
    }

    try {
      return window.sessionStorage.getItem(sessionKey) === '1';
    } catch (error) {
      storageUnavailable = true;
      console.warn('Raja gift popup could not read sessionStorage; it will be limited to this page view.', error);
      return false;
    }
  }

  function markAsShown() {
    shownInMemory = true;

    if (storageUnavailable) {
      return;
    }

    try {
      window.sessionStorage.setItem(sessionKey, '1');
    } catch (error) {
      storageUnavailable = true;
      console.warn('Raja gift popup could not save its session state; it will be limited to this page view.', error);
    }
  }

  function initializeGiftPopup() {
    if (!document.body.classList.contains('home')) {
      return;
    }

    const dealsHeading = document.querySelector('.special_home_text .raja-xmas-heading');
    if (!dealsHeading) {
      console.warn('Raja gift popup was not initialized because the Special Deals heading is missing.');
      return;
    }

    if (hasAlreadyShown()) {
      return;
    }

    if (!window.HTMLDialogElement || typeof window.HTMLDialogElement.prototype.showModal !== 'function') {
      console.warn('Raja gift popup requires native dialog support and was not shown.');
      return;
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'raja-gift-dialog';
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'raja-gift-title');
    dialog.setAttribute('aria-describedby', 'raja-gift-description');
    dialog.innerHTML = [
      '<div class="raja-gift-card">',
      '  <button class="raja-gift-close" type="button" aria-label="Close holiday gift popup" autofocus>&times;</button>',
      '  <div class="raja-gift-art" aria-hidden="true">',
      '    <span class="raja-gift-season-mark">RAJA HOLIDAY EDITION</span>',
      '    <span class="raja-gift-glow"></span>',
      '    <span class="raja-gift-sparkles"></span>',
      '    <span class="raja-gift-bow"></span>',
      '    <span class="raja-gift-box"><span class="raja-gift-lid"></span><span class="raja-gift-seal"></span></span>',
      '    <span class="raja-gift-art-caption">A gift for every round</span>',
      '  </div>',
      '  <div class="raja-gift-copy">',
      '    <p class="raja-gift-kicker">Season\'s greetings from Raja</p>',
      '    <h2 id="raja-gift-title">A little something for your next round</h2>',
      '    <p id="raja-gift-description">Celebrate the season with fight-night essentials, handcrafted gear, and special offers picked for the ring.</p>',
      '    <button class="raja-gift-cta" type="button">Explore Special Deals</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(dialog);

    const closeButton = dialog.querySelector('.raja-gift-close');
    const dealsButton = dialog.querySelector('.raja-gift-cta');

    function hasAnotherVisibleModal() {
      return Array.from(document.querySelectorAll('[aria-modal="true"], dialog[open]')).some(function (element) {
        if (element === dialog) {
          return false;
        }

        const style = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
      });
    }

    closeButton.addEventListener('click', function () {
      markAsShown();
      dialog.close('dismissed');
    });

    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      markAsShown();
      dialog.close('dismissed');
    });

    dialog.addEventListener('close', function () {
      dialog.classList.remove('is-revealing');
    });

    dealsButton.addEventListener('click', function () {
      markAsShown();
      dialog.close('deals');

      window.requestAnimationFrame(function () {
        if (!dealsHeading.isConnected) {
          console.warn('Raja gift popup closed, but the Special Deals heading is no longer available.');
          return;
        }

        if (!dealsHeading.hasAttribute('tabindex')) {
          dealsHeading.setAttribute('tabindex', '-1');
        }

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        dealsHeading.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
        dealsHeading.focus({ preventScroll: true });
      });
    });

    function openWhenAvailable() {
      if (hasAlreadyShown()) {
        dialog.remove();
        return;
      }

      if (hasAnotherVisibleModal()) {
        modalWaitAttempts += 1;
        if (modalWaitAttempts <= 60) {
          window.setTimeout(openWhenAvailable, 500);
        } else {
          dialog.remove();
          console.warn('Raja gift popup was not shown because another modal remained open.');
        }
        return;
      }

      try {
        dialog.classList.remove('is-revealing');
        dialog.showModal();
        window.requestAnimationFrame(function () {
          if (dialog.open) {
            dialog.classList.add('is-revealing');
          }
        });
        markAsShown();
      } catch (error) {
        dialog.remove();
        console.warn('Raja gift popup could not be opened.', error);
      }
    }

    window.setTimeout(openWhenAvailable, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeGiftPopup, { once: true });
  } else {
    initializeGiftPopup();
  }
})();
