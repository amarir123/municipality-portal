/* Comportements communs aux sites fabriqués par outils/commune.mjs : photos en grand, documents, actualités. */
(function () {
    'use strict';
    var photos = [], i = 0, boite = null, avant = null;

    function lire() {
        try { return window.agadirDB ? window.agadirDB.getVideos() : []; } catch (e) { return []; }
    }
    function creer() {
        boite = document.createElement('div');
        boite.className = 'cm-photo';
        boite.hidden = true;
        boite.setAttribute('role', 'dialog');
        boite.setAttribute('aria-modal', 'true');
        boite.innerHTML = '<button type="button" class="cm-photo-fermer" aria-label="إغلاق">✕</button>' +
            '<figure><img alt=""><figcaption></figcaption></figure>' +
            '<div class="cm-photo-barre"><button type="button" data-pas="-1" aria-label="السابق">›</button>' +
            '<button type="button" data-pas="1" aria-label="التالي">‹</button></div>';
        document.body.appendChild(boite);
        boite.addEventListener('click', function (e) {
            var b = e.target.closest('button');
            if (!b) { if (e.target === boite || e.target.tagName === 'FIGURE') fermer(); return; }
            if (b.dataset.pas) montrer(i + Number(b.dataset.pas)); else fermer();
        });
        document.addEventListener('keydown', function (e) {
            if (boite.hidden) return;
            if (e.key === 'Escape') fermer();
            if (e.key === 'ArrowLeft') montrer(i + 1);
            if (e.key === 'ArrowRight') montrer(i - 1);
        });
    }
    function montrer(n) {
        i = (n + photos.length) % photos.length;
        boite.querySelector('img').src = photos[i].thumbnail;
        boite.querySelector('img').alt = photos[i].title;
        boite.querySelector('figcaption').textContent = photos[i].title;
    }
    function fermer() {
        boite.hidden = true;
        document.documentElement.style.overflow = '';
        if (avant && avant.focus) avant.focus();
    }
    window.openHeroVideoCapsule = function (id) {
        photos = lire();
        if (!photos.length) return;
        if (!boite) creer();
        avant = document.activeElement;
        boite.hidden = false;
        document.documentElement.style.overflow = 'hidden';
        montrer(Math.max(0, photos.findIndex(function (p) { return p.id === id; })));
        boite.querySelector('.cm-photo-fermer').focus();
    };
    window.closeHeroVideoCapsule = function () { if (boite && !boite.hidden) fermer(); };

    /* Bouton de la carte centrale de l'accueil : ouvre l'actualité affichée. */
    window.ouvrirActualiteUne = function () {
        var titre = document.getElementById('centerCardTitle');
        var b = window.agadirDB ? window.agadirDB.getBranding() : {};
        var n = typeof activePanoIdx === 'number' ? [2, 1, 3][activePanoIdx] : 2;
        if (titre && b['heroSlide' + n + 'News'] && window.openNewsModal) window.openNewsModal(b['heroSlide' + n + 'News']);
        else location.href = 'actualites.html';
    };

    /* index.html#plainte : ouvre directement le formulaire de réclamation (liens des sous-pages). */
    window.addEventListener('load', function () {
        if (location.hash === '#plainte' && window.openComplaintModal) window.openComplaintModal();
    });

    /* Documents : la carte entière ouvre le PDF, dans un nouvel onglet. */
    function brancherDocuments() {
        if (!window.appController || window.appController.openPubModal) return;
        window.appController.openPubModal = function (id) {
            var p = window.agadirDB.getPublications().find(function (x) { return x.id === id; });
            if (p && p.fileUrl) window.open(p.fileUrl, '_blank', 'noopener');
        };
    }
    document.addEventListener('click', function (e) {
        brancherDocuments();
        var a = e.target.closest('.pub-download-link');
        if (a) { a.target = '_blank'; a.rel = 'noopener'; }
    }, true);
})();
