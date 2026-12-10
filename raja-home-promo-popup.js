(function () {
  'use strict';

  let popupHandledThisPage = false;
  let modalWaitAttempts = 0;

  function hasBeenHandledThisPage() {
    return popupHandledThisPage;
  }

  function markHandledThisPage() {
    popupHandledThisPage = true;
  }

  function initializePromoPopup() {
    if (!document.body.classList.contains('home')) {
      return;
    }

    const dealsHeading = document.querySelector('.special_home_text h2');
    if (!dealsHeading) {
      console.warn('Raja promotions popup was not initialized because the Special Deals heading is missing.');
      return;
    }

    const dealsKicker = document.querySelector('.special_home_text span');
    if (dealsKicker) {
      dealsKicker.textContent = 'RAJA BOXING EXCLUSIVE';
    }

    if (hasBeenHandledThisPage()) {
      return;
    }

    if (!window.HTMLDialogElement || typeof window.HTMLDialogElement.prototype.showModal !== 'function') {
      console.warn('Raja promotions popup requires native dialog support and was not shown.');
      return;
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'raja-promo-dialog';
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'raja-promo-title');
    dialog.setAttribute('aria-describedby', 'raja-promo-description');
    dialog.innerHTML = [
      '<div class="raja-promo-card">',
      '  <button class="raja-promo-close" type="button" aria-label="Close promotions popup" autofocus>&times;</button>',
      '  <div class="raja-promo-art" aria-hidden="true">',
      '    <span class="raja-promo-mark">RAJA<br>BOXING</span>',
      '    <span class="raja-promo-art-caption">BUILT FOR THE RING</span>',
      '  </div>',
      '  <div class="raja-promo-copy">',
      '    <p class="raja-promo-kicker">RAJA BOXING · SPECIAL OFFERS</p>',
      '    <h2 id="raja-promo-title">Gear up for your next round</h2>',
      '    <p id="raja-promo-description">Explore handpicked boxing equipment and current offers, crafted for the ring.</p>',
      '    <button class="raja-promo-cta" type="button">Explore Special Deals</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(dialog);

    const closeButton = dialog.querySelector('.raja-promo-close');
    const dealsButton = dialog.querySelector('.raja-promo-cta');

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
      markHandledThisPage();
      dialog.close('dismissed');
    });

    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      markHandledThisPage();
      dialog.close('dismissed');
    });

    dialog.addEventListener('close', function () {
      dialog.classList.remove('is-revealing');
    });

    dealsButton.addEventListener('click', function () {
      markHandledThisPage();
      dialog.close('deals');

      window.requestAnimationFrame(function () {
        if (!dealsHeading.isConnected) {
          console.warn('Raja promotions popup closed, but the Special Deals heading is no longer available.');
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
      if (hasBeenHandledThisPage()) {
        dialog.remove();
        return;
      }

      if (hasAnotherVisibleModal()) {
        modalWaitAttempts += 1;
        if (modalWaitAttempts <= 60) {
          window.setTimeout(openWhenAvailable, 500);
        } else {
          dialog.remove();
          console.warn('Raja promotions popup was not shown because another modal remained open.');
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
        markHandledThisPage();
      } catch (error) {
        dialog.remove();
        console.warn('Raja promotions popup could not be opened.', error);
      }
    }

    window.setTimeout(openWhenAvailable, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePromoPopup, { once: true });
  } else {
    initializePromoPopup();
  }
})();
