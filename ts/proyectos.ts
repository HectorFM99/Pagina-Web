/* Alterna cada proyecto entre la captura (UI) y su ficha en JSON,
   siguiendo el patrón de pestañas accesibles (role="tab"). */

function setupProjectTabs(): void {
  document.querySelectorAll<HTMLElement>('[data-project]').forEach((project): void => {
    const tabs = Array.from(project.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    if (!tabs.length) return;

    const select = (target: HTMLButtonElement): void => {
      tabs.forEach((tab): void => {
        const isActive = tab === target;
        tab.setAttribute('aria-selected', String(isActive));
        tab.tabIndex = isActive ? 0 : -1;
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !isActive;
      });
    };

    tabs.forEach((tab, index): void => {
      tab.addEventListener('click', (): void => select(tab));
      tab.addEventListener('keydown', (event: KeyboardEvent): void => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const step = event.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(index + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupProjectTabs);
else setupProjectTabs();
