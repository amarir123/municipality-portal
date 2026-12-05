/*
 * Fêtes nationales et religieuses, Ramadan — portail public.
 * Lit data/calendrier.json (tenu à la main, aucun appel à un site externe) et :
 *  - affiche une petite pastille discrète en bas de l'écran les jours de fête et pendant le Ramadan
 *    (aux couleurs du drapeau, masquable pour la journée, désactivable par "bandeau.actif": false) ;
 *  - sur la page Contact, ajoute les horaires du Ramadan au tableau des horaires pendant le Ramadan.
 * Aucune image officielle, aucun message envoyé à qui que ce soit.
 */
(function () {
    'use strict';

    var ROUGE = '#C1272D';
    var VERT = '#006233';

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function plusJours(texte, n) {
        var p = texte.split('-');
        var d = new Date(+p[0], +p[1] - 1, +p[2] + n);
        return iso(d);
    }

    function feteDuJour(cal, aujourdhui) {
        var mmjj = aujourdhui.slice(5);
        var fixes = cal.fixes || [];
        for (var i = 0; i < fixes.length; i++) {
            if (fixes[i].jour === mmjj) return { ar: fixes[i].ar, voeux: null, confirme: !fixes[i].a_verifier };
        }
        var annee = (cal.annees || {})[aujourdhui.slice(0, 4)] || {};
        var rel = annee.religieuses || [];
        for (var j = 0; j < rel.length; j++) {
            var fin = plusJours(rel[j].debut, Math.max(1, rel[j].jours || 1) - 1);
            if (aujourdhui >= rel[j].debut && aujourdhui <= fin) {
                return { ar: rel[j].ar, voeux: rel[j].voeux || null, confirme: !!rel[j].confirme };
            }
        }
        return null;
    }

    function ramadan(cal, aujourdhui) {
        var r = ((cal.annees || {})[aujourdhui.slice(0, 4)] || {}).ramadan;
        return r && aujourdhui >= r.debut && aujourdhui <= r.fin ? r : null;
    }

    function polices() {
        if (document.getElementById('fetes-polices')) return;
        var l = document.createElement('link');
        l.id = 'fetes-polices';
        l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600&family=Archivo+Narrow:wght@400;600&display=swap';
        document.head.appendChild(l);
    }

    function pastille(texte, note) {
        var cle = 'fetes-masque-' + iso(new Date());
        try { if (localStorage.getItem(cle) === '1') return; } catch (e) { /* stockage indisponible */ }

        polices();
        var div = document.createElement('div');
        div.setAttribute('role', 'status');
        div.setAttribute('dir', 'rtl');
        div.style.cssText = [
            'position:fixed', 'bottom:18px', 'left:50%', 'transform:translateX(-50%)', 'z-index:2000',
            'display:flex', 'align-items:center', 'gap:10px', 'max-width:92vw',
            'padding:8px 14px', 'border-radius:999px', 'background:rgba(255,255,255,0.96)',
            'border:1px solid ' + VERT, 'border-inline-start:5px solid ' + ROUGE,
            'box-shadow:0 6px 20px rgba(0,0,0,0.15)', 'font-size:14px', 'color:#1f2937',
            "font-family:'Noto Kufi Arabic','Aptos Narrow','Archivo Narrow',sans-serif",
        ].join(';');

        var point = document.createElement('span');
        point.style.cssText = 'width:10px;height:10px;border-radius:50%;background:' + ROUGE + ';box-shadow:0 0 0 3px rgba(0,98,51,0.35);flex:none';
        var t = document.createElement('span');
        t.textContent = texte;
        div.appendChild(point);
        div.appendChild(t);
        if (note) {
            var n = document.createElement('span');
            n.textContent = note;
            n.style.cssText = 'font-size:12px;color:#6b7280';
            div.appendChild(n);
        }
        var fermer = document.createElement('button');
        fermer.type = 'button';
        fermer.setAttribute('aria-label', 'إخفاء');
        fermer.textContent = '×';
        fermer.style.cssText = 'border:none;background:none;font-size:18px;line-height:1;cursor:pointer;color:#6b7280;padding:0 2px';
        fermer.onclick = function () {
            try { localStorage.setItem(cle, '1'); } catch (e) { /* rien */ }
            div.remove();
        };
        div.appendChild(fermer);
        document.body.appendChild(div);
    }

    function horairesRamadanContact(cal) {
        var tbody = document.querySelector('#hours .hours-table tbody');
        var h = (cal.horaires || {}).ramadan;
        if (!tbody || !h || document.getElementById('ligne-ramadan')) return;
        var tr = document.createElement('tr');
        tr.id = 'ligne-ramadan';
        var td1 = document.createElement('td');
        td1.textContent = 'رمضان كريم';
        td1.style.color = VERT;
        td1.style.fontWeight = '600';
        var td2 = document.createElement('td');
        td2.textContent = h.ar + (h.confirme ? '' : ' (في انتظار التأكيد)');
        tr.appendChild(td1);
        tr.appendChild(td2);
        tbody.insertBefore(tr, tbody.firstChild);
    }

    function demarrer() {
        fetch('data/calendrier.json', { cache: 'no-cache' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (cal) {
                if (!cal) return;
                var aujourdhui = iso(new Date());
                var r = ramadan(cal, aujourdhui);
                if (r) horairesRamadanContact(cal);
                if (cal.bandeau && cal.bandeau.actif === false) return;

                var fete = feteDuJour(cal, aujourdhui);
                if (fete) {
                    pastille(fete.ar + (fete.voeux ? ' — ' + fete.voeux : ''), fete.confirme ? '' : '(تاريخ يحتاج إلى تأكيد)');
                } else if (r) {
                    var h = (cal.horaires || {}).ramadan;
                    pastille('رمضان كريم' + (h ? ' — ' + h.ar : ''), h && !h.confirme ? '(في انتظار التأكيد)' : '');
                }
            })
            .catch(function () { /* calendrier absent : rien à afficher */ });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
    else demarrer();
})();
