# Angel Eyes Capo – Static Site Prototype

Sito vetrina statico (HTML/CSS/JS) per presentare kit fai-da-te e fari completi con angel eyes dedicati a microcar Aixam, Ligier e Casalini. Tutti i testi e le immagini sono segnaposto: aggiornare contenuti e prezzi prima della pubblicazione.

## Struttura progetto

- `index.html` – Home con hero, categorie e prodotti in evidenza.
- `prodotti.html` – Catalogo con ricerca e filtri client-side.
- `prodotto.html` – Scheda prodotto dinamica via query string (`?slug=`).
- `ordine.html` – Modulo ordine manuale con mailto e salvataggio locale.
- `pagamento.html` – Dati bonifico (mostrati su richiesta) e copia IBAN.
- `faq.html`, `contatti.html`, `policy-*.html` – Contenuti informativi.
- `assets/css/style.css` – Stili responsive mobile-first.
- `assets/js/app.js` – Logica UI, filtri, gestione ordini.
- `assets/js/store.js` – Catalogo prodotti (12 elementi di esempio).
- `assets/img/` – Inserire immagini reali (attualmente segnaposto).
- `robots.txt`, `sitemap.xml` – SEO di base.

## Avvio locale e live preview

1. Apri la cartella del progetto in un editor o IDE.
2. Usa un’estensione di live server (es. Live Server per VS Code) oppure avvia un server statico:
   ```bash
   # Python 3
   python -m http.server 3000
   # oppure Node
   npx serve .
   ```
3. Visita `http://localhost:3000` (o la porta scelta) per navigare il sito.
4. I file sono statici: ogni modifica richiede solo il refresh del browser.

## Configurazione rapida

- Aggiorna i dati del brand in `assets/js/app.js`:
  ```js
  const CONFIG = {
    BRAND: "Angel Eyes Capo",
    EMAIL_ORDINI: "ordini@example.com",
    EMAIL_INFO: "info@example.com",
    NUM_WHATSAPP: "39333111222",
    IBAN: "IT00X000000000000000000000",
    INTESTATARIO: "Mario Rossi",
    BANCA: "Revolut Bank UAB"
  };
  ```
  Sostituisci email, numero WhatsApp e IBAN reali prima del go-live.

- Aggiorna il catalogo in `assets/js/store.js`:
  - Ogni prodotto è un oggetto con slug univoco.
  - Per aggiungerne uno nuovo, copia un oggetto esistente e modifica campi come `tipo`, `marca`, `varianti`, `tags`, `prezzo`.
  - Assicurati di mantenere il campo `categoria` coerente per sfruttare i filtri (`angel-eyes`, `accessori`, ecc.).

- Inserisci immagini reali in `assets/img/` e aggiorna gli url nei prodotti.

## Personalizzazioni consigliate

- Aggiornare testi hero, FAQ, policy e contact con informazioni effettive.
- Integrare servizi di form (Formspree, Netlify Forms, ecc.) per `contatti.html`.
- Verificare accessibilità (contrast ratio, aria-attributes) dopo inserimento brand identity.
- Impostare analytics solo se necessario e nel rispetto GDPR.

## Deploy

### GitHub Pages
1. Esegui commit del codice su un repository GitHub pubblico.
2. Vai su **Settings → Pages** e seleziona branch `main` / folder `/root`.
3. Attendi la build automatica e visita l’URL pubblicato.

### Netlify
1. Crea un nuovo sito da GitHub o trascina la cartella compressa su `https://app.netlify.com/drop`.
2. Netlify rileva il progetto statico (nessun build command necessario).
3. Configura dominio personalizzato o subdomain Netlify.

## TODO prima del lancio

- [ ] Inserire logo ufficiale e aggiornare tipografia/colore in `style.css`.
- [ ] Sostituire foto prodotti e verificare compatibilità reale.
- [ ] Aggiornare prezzi, disponibilità e tempi di lavorazione.
- [ ] Rivedere policy spedizioni/resi/omologazione con consulente.
- [ ] Collegare moduli contatto e ordine a indirizzi aziendali.
- [ ] Attivare analytics solo se necessario e conforme alla normativa.
