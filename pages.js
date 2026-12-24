/* Sous-pages du portail : menu (panneau du bas), page courante, cartes utilisables au clavier. */
(function () {
    'use strict';

    function pret(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    pret(function () {
        var menu = document.getElementById('pgMenu');
        var voile = document.getElementById('pgVoile');
        var bouton = document.getElementById('pgBurger');
        var dernierFocus = null;

        function ouvrir() {
            if (!menu) return;
            dernierFocus = document.activeElement;
            menu.hidden = false;
            voile.hidden = false;
            bouton.setAttribute('aria-expanded', 'true');
            document.documentElement.style.overflow = 'hidden';
            var fermer = menu.querySelector('.pg-fermer');
            if (fermer) fermer.focus();
        }
        function fermer() {
            if (!menu || menu.hidden) return;
            menu.hidden = true;
            voile.hidden = true;
            bouton.setAttribute('aria-expanded', 'false');
            document.documentElement.style.overflow = '';
            if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
        }

        if (bouton) bouton.addEventListener('click', ouvrir);
        if (voile) voile.addEventListener('click', fermer);
        if (menu) {
            menu.querySelector('.pg-fermer').addEventListener('click', fermer);
            menu.addEventListener('click', function (e) { if (e.target.closest('a')) fermer(); });
        }
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });

        // Page courante (menu, liens de l'en-tête).
        var ici = location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('.pg-menu a, .pg-liens-bureau a').forEach(function (a) {
            if (a.getAttribute('href') === ici) a.setAttribute('aria-current', 'page');
        });

        // Les cartes « div onclick » deviennent des boutons pour le clavier et les lecteurs d'écran.
        document.querySelectorAll('.muni-box-card[onclick]').forEach(function (c) {
            c.setAttribute('role', 'button');
            c.setAttribute('tabindex', '0');
            c.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); }
            });
        });
    });
})();
