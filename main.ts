document.addEventListener('DOMContentLoaded', () => {
  // ===== Modal open/close =====
  const modals = [...document.querySelectorAll<HTMLElement>('.modal')];
  function closeAllModals() {
    modals.forEach(m => {
      m.style.display = 'none';
      m.classList.remove('open');
      [...m.querySelectorAll<HTMLVideoElement>('video')].forEach(v => v.pause());
      m.scrollTop = 0;
    });
  }
  document.querySelectorAll<HTMLElement>('[data-modal]').forEach(el => {
    el.addEventListener('click', () => {
      const modalId = el.getAttribute('data-modal');
      const modal = modalId ? document.getElementById(modalId) as HTMLElement | null : null;
      if (modal) {
        closeAllModals();
        modal.style.display = 'block';
        modal.classList.add('open');
      }
    });
  });
  document.querySelectorAll('.modal .close').forEach(btn => {
    btn.addEventListener('click', () => closeAllModals());
  });
  window.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('modal')) closeAllModals();
  });

  // ===== Deck card logic in #modal1 =====
  function initCardDeck(deck: HTMLElement) {
    const getCards = () => [...deck.querySelectorAll<HTMLElement>('.deck-card')];
    getCards().forEach((card) => {
      card.addEventListener('click', () => {
        const dir = card.getAttribute('data-direction') || 'right';
        if (card.classList.contains('animating')) return;

        card.classList.add('animating');
        const exitClass = dir === 'left' ? 'removed-left' : 'removed-right';
        card.classList.add(exitClass);

        let slid = false;
        const onSlideEnd = (e: Event) => {
          if (e instanceof TransitionEvent && e.propertyName !== 'transform') return;
          if (slid) return;
          slid = true;
          card.removeEventListener('transitionend', onSlideEnd);

          // Flip back to front
          card.classList.remove(exitClass);
          card.classList.add('flip-back');

          const onFlipEnd = (ev: Event) => {
            if (ev instanceof TransitionEvent && ev.propertyName !== 'transform') return;
            card.removeEventListener('transitionend', onFlipEnd);

            // Reset transforms only, no visibility hacks
            const inner = card.querySelector('.card-inner') as HTMLElement | null;
            card.classList.remove('flip-back', 'flipped', 'is-flipped', 'show-back');
            inner?.classList.remove('flipped', 'is-flipped', 'show-back');
            if (inner) inner.style.transform = 'rotateY(0deg)';

            // Move card to end to loop
            deck.appendChild(card);
            card.classList.remove('animating');
          };

          card.addEventListener('transitionend', onFlipEnd, { once: true });

          // Fallback if no flip transition
          window.setTimeout(() => {
            try { card.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform' } as any)); } catch {}
          }, 420);
        };

        card.addEventListener('transitionend', onSlideEnd, { once: true });

        // Fallback if slide doesn't trigger transitionend
        window.setTimeout(() => {
          if (!slid) {
            try { card.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform' } as any)); } catch {}
          }
        }, 550);
      });
    });
  }

  const modalDeck = document.querySelector<HTMLElement>('#modal1 .card-deck');
  if (modalDeck) initCardDeck(modalDeck);
});
