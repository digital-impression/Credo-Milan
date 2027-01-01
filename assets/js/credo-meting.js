/* ------------------------------------------------------------------
   Toestemming en meting.

   Wat dit bestand doet, in volgorde:

   1. Het vraagt de bezoeker of we mogen meten of de advertenties werken.
      Weigeren en toestaan staan naast elkaar en zien er hetzelfde uit.
   2. Zolang er geen ja is, wordt er niets van Google geladen en komt er
      geen cookie op het toestel. De site werkt dan gewoon.
   3. Na een ja laadt Google Tag Manager en tellen drie dingen als aanvraag:
      een klik op de boekknop (Crossuite), een klik op het telefoonnummer en
      een verstuurd formulier.

   Wat hier nooit gebeurt: er gaat niets door van wat iemand in een formulier
   schrijft. Google hoort alleen dát er een aanvraag was, nooit wat erin
   stond. Een kinepraktijk krijgt klachten en blessures in dat tekstvak, en
   dat zijn gezondheidsgegevens.

   De keuze blijft zes maanden staan en wordt dan opnieuw gevraagd. Ze staat
   in localStorage, niet in een cookie. Terugkomen op de keuze kan via
   'Cookievoorkeuren' in de voet van elke pagina en op de cookiepagina.

   GTM_ID is het enige wat je invult. Staat er niets, dan komt er geen banner
   en wordt er niets gemeten.
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  var GTM_ID  = 'GTM-P4VF7GG2';
  var SLEUTEL = 'credo-cookiekeuze';
  var GELDIG  = 183 * 24 * 60 * 60 * 1000;   // zes maanden

  if (window.CREDO && window.CREDO.gtmId) GTM_ID = window.CREDO.gtmId;

  /* Het pad naar de sitewortel volgt uit het adres van dit bestand zelf, zodat
     de link naar de cookiepagina klopt op elke diepte en in elke taalmap. */
  var zelf   = document.currentScript;
  var wortel = zelf && zelf.getAttribute('src')
    ? zelf.getAttribute('src').replace(/assets\/js\/credo-meting\.js.*$/, '')
    : '/';

  var TEKST = {
    nl: {
      label:  'Cookievoorkeuren',
      titel:  'Mogen we meten of onze advertenties werken?',
      tekst:  'Met je toestemming telt Google of een bezoek via een advertentie tot een afspraak leidt, en plaatst het daarvoor een cookie. Wat je in een formulier schrijft, sturen we nooit door. Weiger je, dan werkt de site net zo goed. Je keuze wijzigen kan altijd, onderaan elke pagina.',
      nee:    'Weigeren',
      ja:     'Toestaan',
      meer:   'Meer over cookies',
      stand:  { ja: 'Je koos eerder: toestaan.', nee: 'Je koos eerder: weigeren.' }
    },
    en: {
      label:  'Cookie settings',
      titel:  'May we measure whether our ads work?',
      tekst:  'With your permission, Google counts whether a visit from an ad leads to an appointment, and places a cookie to do so. We never pass on what you write in a form. If you decline, the site works just as well. You can change your choice at any time, at the bottom of every page.',
      nee:    'Decline',
      ja:     'Allow',
      meer:   'More about cookies',
      stand:  { ja: 'Your earlier choice: allow.', nee: 'Your earlier choice: decline.' }
    },
    fr: {
      label:  'Préférences cookies',
      titel:  'Pouvons-nous mesurer si nos annonces fonctionnent ?',
      tekst:  'Avec votre accord, Google compte si une visite venant d\u2019une annonce mène à un rendez-vous, et place un cookie pour cela. Nous ne transmettons jamais ce que vous écrivez dans un formulaire. Si vous refusez, le site fonctionne tout aussi bien. Vous pouvez modifier votre choix à tout moment, en bas de chaque page.',
      nee:    'Refuser',
      ja:     'Accepter',
      meer:   'En savoir plus sur les cookies',
      stand:  { ja: 'Votre choix précédent : accepter.', nee: 'Votre choix précédent : refuser.' }
    }
  };
  var taal = (document.documentElement.lang || 'nl').slice(0, 2).toLowerCase();
  var T = TEKST[taal] || TEKST.nl;

  /* ---------- De keuze bewaren en lezen ---------- */
  function lees() {
    try {
      var k = JSON.parse(window.localStorage.getItem(SLEUTEL) || 'null');
      if (!k || (k.keuze !== 'ja' && k.keuze !== 'nee')) return null;
      if (!k.op || Date.now() - k.op > GELDIG) return null;
      return k.keuze;
    } catch (e) { return null; }
  }
  function bewaar(keuze) {
    try { window.localStorage.setItem(SLEUTEL, JSON.stringify({ keuze: keuze, op: Date.now() })); }
    catch (e) { /* privévenster zonder opslag: de keuze geldt dan voor deze pagina */ }
  }

  var keuze = lees();

  /* ---------- Google: alles staat dicht tot er een ja is ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  var geladen = false;
  function laadGoogle() {
    /* Alleen wat nodig is om aanvragen te tellen. Geen advertenties op maat
       en geen bezoekersstatistiek: die twee blijven dicht. */
    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted' });
    if (geladen || !GTM_ID) return;
    geladen = true;
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID);
    document.head.appendChild(s);
  }

  /* Wie zijn ja intrekt, raakt ook de cookies kwijt die er al stonden. */
  function wisCookies() {
    var host = location.hostname;
    var domeinen = ['', host, '.' + host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var naam = c.split('=')[0].trim();
      if (!/^(_gcl_|_gac_|_ga|_gid)/.test(naam)) return;
      domeinen.forEach(function (d) {
        document.cookie = naam + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  function sluitGoogle() {
    gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied' });
    wisCookies();
  }

  /* ---------- Een aanvraag melden ----------
     Alleen de naam van de gebeurtenis. Zonder ja gebeurt er niets, ook niet
     achteraf: een klik van vóór de toestemming wordt niet alsnog geteld. */
  function meet(naam) {
    if (keuze !== 'ja' || !GTM_ID) return;
    window.dataLayer.push({ event: 'credo_' + naam });
  }
  window.credoMeet = meet;

  /* De advertentieklik zit als gclid in het adres van de eerste pagina. Wie
     doorklikt voor hij kiest, zou die kwijt zijn. Zolang er geen keuze is,
     reist hij daarom mee in het adres van de volgende pagina. Er wordt niets
     voor bewaard op het toestel, en na een nee stopt het. */
  var KLIK_IDS = ['gclid', 'gbraid', 'wbraid'];
  function neemKlikMee(a) {
    if (keuze === 'nee' || !location.search) return;
    var hier, doel;
    try { hier = new URL(location.href); doel = new URL(a.href, location.href); } catch (e) { return; }
    if (doel.origin !== hier.origin || doel.pathname === hier.pathname) return;
    var iets = false;
    KLIK_IDS.forEach(function (k) {
      var v = hier.searchParams.get(k);
      if (v && !doel.searchParams.has(k)) { doel.searchParams.set(k, v); iets = true; }
    });
    if (iets) a.href = doel.href;
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('book.crossuite.app') !== -1) { meet('boek_afspraak'); return; }
    if (href.indexOf('tel:') === 0) { meet('bel_klik'); return; }
    if (GTM_ID) neemKlikMee(a);
  }, true);

  /* ---------- De banner ---------- */
  var banner = null;

  function el(tag, klasse, tekst) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst) n.textContent = tekst;
    return n;
  }

  function sluitBanner() {
    if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
    banner = null;
  }

  function kies(nieuw) {
    var vorig = keuze;
    keuze = nieuw;
    bewaar(nieuw);
    if (nieuw === 'ja') laadGoogle();
    else if (vorig === 'ja') sluitGoogle();
    sluitBanner();
  }

  function toonBanner(metFocus) {
    if (banner) { if (metFocus) banner.focus(); return; }

    banner = el('section', 'ck');
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', T.label);
    banner.setAttribute('tabindex', '-1');

    banner.appendChild(el('h2', 'ck-titel', T.titel));
    banner.appendChild(el('p', 'ck-tekst', T.tekst));
    if (keuze) banner.appendChild(el('p', 'ck-stand', T.stand[keuze]));

    var rij = el('div', 'ck-knoppen');
    var nee = el('button', 'ck-knop', T.nee);
    var ja  = el('button', 'ck-knop', T.ja);
    nee.type = 'button'; ja.type = 'button';
    nee.addEventListener('click', function () { kies('nee'); });
    ja.addEventListener('click', function () { kies('ja'); });
    rij.appendChild(nee);
    rij.appendChild(ja);
    banner.appendChild(rij);

    var meer = el('a', 'ck-meer', T.meer);
    meer.href = wortel + 'cookies/';
    banner.appendChild(meer);

    document.body.appendChild(banner);
    if (metFocus) banner.focus();
  }

  /* ---------- Start ---------- */
  function start() {
    // Elke knop met data-cookiekeuze opent de vraag opnieuw.
    document.querySelectorAll('[data-cookiekeuze]').forEach(function (knop) {
      if (!GTM_ID) {
        var vak = knop.parentNode && knop.parentNode.tagName === 'LI' ? knop.parentNode : knop;
        vak.hidden = true;
        return;
      }
      knop.addEventListener('click', function (e) { e.preventDefault(); toonBanner(true); });
    });

    if (!GTM_ID) return;              // nog geen meting ingesteld: niets vragen
    if (keuze === 'ja') laadGoogle();
    else if (keuze === null) toonBanner(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
