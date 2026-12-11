"use strict";
/* Alterna cada proyecto entre la captura (UI) y su ficha en JSON,
   siguiendo el patrón de pestañas accesibles (role="tab"). */
function setupProjectTabs() {
    document.querySelectorAll('[data-project]').forEach((project) => {
        const tabs = Array.from(project.querySelectorAll('[role="tab"]'));
        if (!tabs.length)
            return;
        const select = (target) => {
            tabs.forEach((tab) => {
                const isActive = tab === target;
                tab.setAttribute('aria-selected', String(isActive));
                tab.tabIndex = isActive ? 0 : -1;
                const panelId = tab.getAttribute('aria-controls');
                const panel = panelId ? document.getElementById(panelId) : null;
                if (panel)
                    panel.hidden = !isActive;
            });
        };
        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => select(tab));
            tab.addEventListener('keydown', (event) => {
                if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')
                    return;
                event.preventDefault();
                const step = event.key === 'ArrowRight' ? 1 : -1;
                const next = tabs[(index + step + tabs.length) % tabs.length];
                select(next);
                next.focus();
            });
        });
    });
}
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', setupProjectTabs);
else
    setupProjectTabs();
