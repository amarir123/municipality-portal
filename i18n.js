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
        ar: { lang: 'ar', dir: 'rtl', court: 'AR', nom: 'العربية' },
        fr: { lang: 'fr', dir: 'ltr', court: 'FR', nom: 'Français' },
        zgh: { lang: 'zgh-Tfng', dir: 'ltr', court: 'ⵜⵎⵣ', nom: 'ⵜⴰⵎⴰⵣⵉⵖⵜ' }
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
        charger(langue).then(function () { appliquer(langue); });
    }

    // Pages sans sélecteur de langue : petit sélecteur flottant, en bas, côté début de ligne.
    function ajouterSelecteur() {
        if (document.getElementById('toolsBtn')) return; // l'accueil a son menu « Outils »
        var boite = document.createElement('div');
        boite.className = 'i18n-selecteur';
        boite.setAttribute('role', 'group');
        boite.setAttribute('aria-label', 'Langue · اللغة · ⵜⵓⵜⵍⴰⵢⵜ');
        boite.setAttribute('data-i18n-ignorer', '');
        Object.keys(LANGUES).forEach(function (l) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('data-lang', l);
            b.setAttribute('lang', LANGUES[l].lang);
            b.title = LANGUES[l].nom;
            b.textContent = LANGUES[l].court;
            boite.appendChild(b);
        });
        document.body.appendChild(boite);
        document.body.style.paddingBottom = '72px';
        // Masqué quand la page montre déjà ses propres boutons de langue (barre du haut sur ordinateur).
        var ajuster = function () {
            var visible = Array.prototype.some.call(document.querySelectorAll('[data-lang]'), function (b) {
                return !boite.contains(b) && b.offsetParent !== null && LANGUES[b.getAttribute('data-lang') === 'tz' ? 'zgh' : b.getAttribute('data-lang')];
            });
            boite.style.display = visible ? 'none' : 'flex';
        };
        ajuster();
        window.addEventListener('resize', ajuster);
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
            '.i18n-selecteur { position: fixed; bottom: 16px; inset-inline-start: 16px; z-index: 9999; display: flex; gap: 4px;' +
            ' padding: 4px; border-radius: 999px; background: #0f3d3e; box-shadow: 0 4px 14px rgba(0,0,0,.25); }' +
            '.i18n-selecteur button { min-width: 44px; min-height: 44px; border: 0; border-radius: 999px; background: transparent;' +
            ' color: #fff; font: 700 15px "Archivo Narrow", "Noto Sans Tifinagh", sans-serif; cursor: pointer; }' +
            '.i18n-selecteur button.active { background: #fff; color: #0f3d3e; }' +
            '.i18n-selecteur button:focus-visible { outline: 3px solid #f2c94c; outline-offset: 2px; }';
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
        var l = langueDemandee();
        charger(l).then(function () { appliquer(l); });
    }

    window.MassaLangue = { changer: changer, courante: function () { return courante; } };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
    else demarrer();
})();
