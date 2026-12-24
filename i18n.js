/*
 * Langues du site public : arabe (texte d'origine), français, amazighe en Tifinagh (zgh).
 *
 * Les pages restent écrites en arabe. data/i18n/fr.json et data/i18n/zgh.json donnent, pour chaque phrase
 * arabe du site, sa traduction : { "textes": { "<phrase arabe>": "<traduction>" } }.
 * Le script remplace les textes et les attributs (placeholder, title, aria-label, alt) qui ont une traduction,
 * y compris ceux qu'ajoutent les autres scripts après coup (MutationObserver), et remet l'arabe au retour.
 * Une phrase sans traduction reste en arabe.
 *
 * Choix de langue : ?lang=ar|fr|zgh dans l'adresse (lien partageable), sinon le dernier choix (localStorage).
 * Le Tifinagh s'écrit de gauche à droite : dir="ltr" en français et en amazighe, "rtl" en arabe.
 * Les traductions amazighes sont un BROUILLON à faire relire (locuteur, IRCAM) : voir data/i18n/zgh.json.
 * Les interfaces de gestion (admin.html) ne chargent pas ce script et restent en arabe/français.
 */
(function () {
    'use strict';

    var LANGUES = {
        ar: { lang: 'ar', dir: 'rtl', court: 'AR', initiale: 'ع', nom: 'العربية' },
        fr: { lang: 'fr', dir: 'ltr', court: 'FR', initiale: 'FR', nom: 'Français' },
        zgh: { lang: 'zgh-Tfng', dir: 'ltr', court: 'ⵜⵎⵣ', initiale: 'ⵜ', nom: 'ⵜⴰⵎⴰⵣⵉⵖⵜ' }
    };
    var CLE = 'massa-langue';
    var ATTRIBUTS = ['placeholder', 'title', 'aria-label', 'alt'];
    var ARABE = /[؀-ۿ]/;
    var IGNORES = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };

    var dictionnaires = {};          // langue -> { phrase arabe -> traduction }
    var modeles = {};                // langue -> { phrase arabe avec # à la place des nombres -> traduction avec # }
    var originauxTexte = new WeakMap(); // nœud texte -> texte arabe d'origine
    var originauxAttr = new WeakMap();  // élément -> { attribut -> valeur d'origine }
    var courante = 'ar';
    var observateur = null;
    var enCours = false;

    function normaliser(s) {
        return s.replace(/\s+/g, ' ').trim();
    }

    function langueDemandee() {
        var p = new URLSearchParams(location.search).get('lang');
        if (p === 'tz') p = 'zgh';
        if (p && LANGUES[p]) return p;
        try {
            var m = localStorage.getItem(CLE);
            if (m && LANGUES[m]) return m;
        } catch (e) { /* stockage indisponible */ }
        return 'ar';
    }

    function charger(langue) {
        if (langue === 'ar' || dictionnaires[langue]) return Promise.resolve();
        return fetch('data/i18n/' + langue + '.json', { cache: 'no-cache' })
            .then(function (r) { return r.ok ? r.json() : { textes: {} }; })
            .catch(function () { return { textes: {} }; })
            .then(function (j) {
                var d = {}, m = {};
                var t = j.textes || {};
                Object.keys(t).forEach(function (k) {
                    if (!t[k]) return;
                    var n = normaliser(k);
                    d[n] = t[k];
                    // Même phrase avec d'autres nombres (« 354 votants » au lieu de « 342 ») : modèle à trous.
                    var nk = n.match(/\d+/g), nt = t[k].match(/\d+/g);
                    if (nk && nt && nk.length === nt.length) m[n.replace(/\d+/g, '#')] = t[k].replace(/\d+/g, '#');
                });
                dictionnaires[langue] = d;
                modeles[langue] = m;
            });
    }

    function ignore(el) {
        for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
            if (IGNORES[n.tagName] || n.hasAttribute('data-i18n-ignorer')) return true;
        }
        return false;
    }

    function chercher(texte, d) {
        if (!d) return null;
        var n = normaliser(texte);
        if (d[n]) return d[n];
        var nombres = n.match(/\d+/g);
        var m = modeles[courante];
        if (!nombres || !m) return null;
        var modele = m[n.replace(/\d+/g, '#')];
        if (!modele) return null;
        var i = 0;
        return modele.replace(/#/g, function () { return nombres[i++]; });
    }

    function traduireTexte(noeud, d) {
        var origine = originauxTexte.get(noeud);
        if (origine === undefined) {
            if (!ARABE.test(noeud.nodeValue)) return;
            origine = noeud.nodeValue;
            originauxTexte.set(noeud, origine);
        } else if (noeud.nodeValue !== origine && noeud.nodeValue !== noeud.__i18nPose) {
            // Un autre script a réécrit ce texte : la nouvelle valeur devient l'original.
            origine = noeud.nodeValue;
            originauxTexte.set(noeud, origine);
        }
        var cible = origine;
        if (d) {
            var t = chercher(origine, d);
            if (t) {
                var debut = origine.match(/^\s*/)[0];
                var fin = origine.match(/\s*$/)[0];
                cible = debut + t + fin;
            }
        }
        if (noeud.nodeValue !== cible) noeud.nodeValue = cible;
        noeud.__i18nPose = cible;
    }

    function traduireAttributs(el, d) {
        var memo = originauxAttr.get(el);
        ATTRIBUTS.forEach(function (a) {
            var v = el.getAttribute(a);
            if (v === null) return;
            if (!memo || !(a in memo)) {
                if (!ARABE.test(v)) return;
                memo = memo || {};
                memo[a] = v;
                originauxAttr.set(el, memo);
            }
            var cible = memo[a];
            var tr = chercher(memo[a], d);
            if (tr) cible = tr;
            if (v !== cible) el.setAttribute(a, cible);
        });
    }

    function parcourir(racine) {
        var d = courante === 'ar' ? null : dictionnaires[courante];
        if (racine.nodeType === 3) {
            if (racine.parentNode && !ignore(racine.parentNode)) traduireTexte(racine, d);
            return;
        }
        if (racine.nodeType !== 1 || ignore(racine)) return;
        var marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
            acceptNode: function (n) {
                if (n.nodeType === 1) return IGNORES[n.tagName] || n.hasAttribute('data-i18n-ignorer') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        if (racine.nodeType === 1) traduireAttributs(racine, d);
        var n;
        while ((n = marcheur.nextNode())) {
            if (n.nodeType === 3) traduireTexte(n, d);
            else traduireAttributs(n, d);
        }
    }

    // Le CSS du site est écrit pour l'arabe : des « text-align: right » et « direction: rtl » en dur.
    // En français et en amazighe, on les retourne élément par élément (style en ligne), et on les retire au retour.
    function aligner(ltr) {
        document.querySelectorAll('[data-i18n-aligne]').forEach(function (el) {
            el.style.textAlign = '';
            el.style.direction = '';
            el.removeAttribute('data-i18n-aligne');
        });
        if (!ltr) return;
        var tous = document.body.getElementsByTagName('*');
        for (var i = 0; i < tous.length; i++) {
            var el = tous[i];
            if (IGNORES[el.tagName] || el.closest('.i18n-selecteur')) continue;
            var cs = getComputedStyle(el);
            var touche = false;
            if (cs.direction === 'rtl') { el.style.direction = 'ltr'; touche = true; }
            if (cs.textAlign === 'right') { el.style.textAlign = 'left'; touche = true; }
            if (touche) el.setAttribute('data-i18n-aligne', '');
        }
    }

    function appliquer(langue) {
        courante = langue;
        var conf = LANGUES[langue];
        var html = document.documentElement;
        html.setAttribute('lang', conf.lang);
        html.setAttribute('dir', conf.dir);
        html.classList.remove('langue-ar', 'langue-fr', 'langue-zgh');
        html.classList.add('langue-' + langue);
        enCours = true;
        parcourir(document.body);
        // Les placeholders des zones de texte (le contenu d'un textarea, lui, n'est jamais touché).
        document.querySelectorAll('textarea').forEach(function (t) { traduireAttributs(t, langue === 'ar' ? null : dictionnaires[langue]); });
        aligner(conf.dir === 'ltr');
        var titre = document.querySelector('title');
        if (titre && titre.firstChild) traduireTexte(titre.firstChild, langue === 'ar' ? null : dictionnaires[langue]);
        enCours = false;
        marquerBoutons();
    }

    function marquerBoutons() {
        document.querySelectorAll('[data-lang]').forEach(function (b) {
            var l = b.getAttribute('data-lang') === 'tz' ? 'zgh' : b.getAttribute('data-lang');
            if (!LANGUES[l]) { b.hidden = true; return; }
            b.classList.toggle('active', l === courante);
            b.setAttribute('aria-pressed', l === courante ? 'true' : 'false');
        });
        var flottant = document.querySelector('.i18n-bouton');
        if (flottant) {
            flottant.textContent = LANGUES[courante].initiale;
            flottant.setAttribute('aria-label', 'اللغة · Langue · ⵜⵓⵜⵍⴰⵢⵜ : ' + LANGUES[courante].nom);
        }
        // Étiquette du bouton « Outils » de l'accueil (ع | FR | ⵜ).
        var outils = document.querySelector('#toolsBtn span');
        if (outils) outils.textContent = LANGUES[courante].court;
    }

    function changer(langue) {
        if (!LANGUES[langue]) return;
        try { localStorage.setItem(CLE, langue); } catch (e) { /* rien */ }
        var url = new URL(location.href);
        if (langue === 'ar') url.searchParams.delete('lang'); else url.searchParams.set('lang', langue);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
        charger(langue).then(function () {
            var r = repere();
            appliquer(langue);
            if (r && r.el.isConnected) window.scrollBy({ top: r.el.getBoundingClientRect().top - r.haut, behavior: 'instant' });
        });
    }

    // Sélecteur flottant, sur toutes les pages : un bouton rond (langue active) qui ouvre un panneau.
    // Il reste sous les menus et les fenêtres (z-index 990) et à l'opposé du bouton « haut de page ».
    function ajouterSelecteur() {
        var boite = document.createElement('div');
        boite.className = 'i18n-selecteur';
        boite.setAttribute('data-i18n-ignorer', '');
        var bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = 'i18n-bouton';
        bouton.setAttribute('aria-expanded', 'false');
        bouton.setAttribute('aria-controls', 'i18nPanneau');
        var voile = document.createElement('div');
        voile.className = 'i18n-voile';
        voile.hidden = true;
        var panneau = document.createElement('div');
        panneau.className = 'i18n-panneau';
        panneau.id = 'i18nPanneau';
        panneau.hidden = true;
        panneau.setAttribute('role', 'group');
        panneau.setAttribute('aria-label', 'اللغة · Langue · ⵜⵓⵜⵍⴰⵢⵜ');
        Object.keys(LANGUES).forEach(function (l) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('data-lang', l);
            b.setAttribute('lang', LANGUES[l].lang);
            b.textContent = LANGUES[l].nom;
            panneau.appendChild(b);
        });
        function ouvrir(oui) {
            panneau.hidden = voile.hidden = !oui;
            bouton.setAttribute('aria-expanded', oui ? 'true' : 'false');
            if (oui) (panneau.querySelector('.active') || panneau.firstChild).focus();
        }
        bouton.addEventListener('click', function () { ouvrir(panneau.hidden); });
        voile.addEventListener('click', function () { ouvrir(false); });
        panneau.addEventListener('click', function (e) {
            if (e.target.closest('[data-lang]')) { ouvrir(false); bouton.focus({ preventScroll: true }); }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !panneau.hidden) { ouvrir(false); bouton.focus({ preventScroll: true }); }
        });
        boite.appendChild(voile);
        boite.appendChild(panneau);
        boite.appendChild(bouton);
        document.body.appendChild(boite);
    }

    // Repère de lecture : le premier élément de contenu visible sous l'en-tête. Les textes n'ont pas la même
    // longueur d'une langue à l'autre ; on le remet à la même hauteur après le changement.
    function repere() {
        if (window.scrollY < 40) return null;
        var points = [0.25, 0.4, 0.55, 0.7];
        for (var i = 0; i < points.length; i++) {
            var pile = document.elementsFromPoint(innerWidth / 2, innerHeight * points[i]);
            for (var j = 0; j < pile.length; j++) {
                var el = pile[j];
                if (el === document.body || el === document.documentElement) break;
                if (el.closest('.i18n-selecteur, .nav, .pg-entete, .tools-popup')) continue;
                return { el: el, haut: el.getBoundingClientRect().top };
            }
        }
        return null;
    }

    // Police Tifinagh (Noto Sans Tifinagh) et sélecteur flottant. Le latin garde Archivo Narrow, l'arabe ses polices.
    function ajouterStyle() {
        var st = document.createElement('style');
        st.textContent =
            'html.langue-zgh body, html.langue-zgh body *:not(i):not([class*="fa-"]):not([class*="icon"]) {' +
            ' font-family: "Noto Sans Tifinagh", "Aptos Narrow", "Archivo Narrow", "Noto Kufi Arabic", sans-serif !important; letter-spacing: 0 !important; }' +
            'html.langue-zgh body { line-height: 1.7; }' +
            // Les bandeaux des sous-pages ont une hauteur fixe prévue pour l'arabe : le français et le Tifinagh sont plus longs.
            'html.langue-fr .subpage-hero, html.langue-zgh .subpage-hero { height: auto !important; min-height: 250px; padding: 48px 0 !important; }' +
            'html.langue-zgh h1, html.langue-zgh h2, html.langue-zgh h3 { word-break: normal; overflow-wrap: anywhere; }' +
            '.i18n-selecteur { position: fixed; bottom: calc(16px + env(safe-area-inset-bottom)); right: 16px; z-index: 990; }' +
            'html[dir="ltr"] .i18n-selecteur { right: auto; left: 16px; }' +
            '.i18n-selecteur button { font: 700 16px "Aptos Narrow", "Archivo Narrow", "Noto Kufi Arabic", "Noto Sans Tifinagh", sans-serif !important; cursor: pointer; }' +
            '.i18n-bouton { width: 48px; height: 48px; padding: 0; border: 2px solid #e0b23c; border-radius: 50%; background: #0b4f45; color: #fff;' +
            ' display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(0,0,0,.3); }' +
            '.i18n-panneau { position: absolute; bottom: 58px; right: 0; width: 220px; padding: 8px; background: #fff; border-radius: 16px;' +
            ' box-shadow: 0 10px 30px rgba(0,0,0,.28); display: grid; gap: 4px; }' +
            '.i18n-panneau[hidden], .i18n-voile[hidden] { display: none !important; }' +
            '.i18n-panneau button { min-height: 48px; border: 0; border-radius: 10px; background: #f1f5f4; color: #0f2f2a; }' +
            '.i18n-panneau button.active { background: #0b4f45; color: #fff; }' +
            '.i18n-voile { position: fixed; inset: 0; background: transparent; }' +
            '.i18n-selecteur button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }' +
            // Place en bas du pied de page : le bouton ne cache rien à la fin de la page.
            '.pg-pied, .master-footer { padding-bottom: 84px !important; }' +
            'html[dir="ltr"] .i18n-panneau { right: auto; left: 0; }' +
            '@media (max-width: 640px) {' +
            ' .i18n-selecteur:has(.i18n-panneau:not([hidden])) { z-index: 1004; }' +
            ' .i18n-voile { background: rgba(0,0,0,.5); }' +
            ' .i18n-panneau, html[dir="ltr"] .i18n-panneau { position: fixed; left: 0; right: 0; bottom: 0; width: auto; border-radius: 20px 20px 0 0;' +
            '  padding: 16px 16px calc(16px + env(safe-area-inset-bottom)); gap: 8px; z-index: 1; } }' +
            '@media print { .i18n-selecteur { display: none !important; } }';
        document.head.appendChild(st);
    }

    function demarrer() {
        ajouterStyle();
        ajouterSelecteur();
        document.addEventListener('click', function (e) {
            var b = e.target.closest && e.target.closest('[data-lang]');
            if (!b) return;
            var l = b.getAttribute('data-lang') === 'tz' ? 'zgh' : b.getAttribute('data-lang');
            if (LANGUES[l]) changer(l);
        });
        observateur = new MutationObserver(function (mutations) {
            if (enCours || courante === 'ar') return;
            enCours = true;
            mutations.forEach(function (m) {
                if (m.type === 'characterData') parcourir(m.target);
                else if (m.type === 'attributes') parcourir(m.target);
                else m.addedNodes.forEach(parcourir);
            });
            enCours = false;
        });
        observateur.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTS });
        var titre = document.querySelector('title'); // l'accueil réécrit son titre après le chargement
        if (titre) observateur.observe(titre, { childList: true });
        var l = langueDemandee();
        charger(l).then(function () { appliquer(l); });
    }

    window.MassaLangue = { changer: changer, courante: function () { return courante; } };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
    else demarrer();
})();
