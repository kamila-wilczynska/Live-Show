# Event ticket booking (demo)

A ticket booking page built with plain HTML, CSS and JavaScript. Visitors choose how many tickets they need, enter guest details, and go through a mock payment step. In the oryginal project I connected it with Hubspot and in house backend.

This is an independent demo project. All data is mocked, no real payments are taken, and all copy, colours and layout are original placeholder content.

**Live demo:** https://kamila-wilczynska.github.io/Live-Show/

Try the different states:

- [Logged in](https://kamila-wilczynska.github.io/Live-Show/?user=member)
- [Logged out](https://kamila-wilczynska.github.io/Live-Show/?user=anon)
- [Sales closed](https://kamila-wilczynska.github.io/Live-Show/?user=member&sales=closed)

## Features

- **Booking modal** with a ticket stepper (maximum 2 per person) and a live total
- **Step-by-step flow:** choose tickets, enter guest details, then pay
  - the number of tickets is locked while the form is open, so guests always match the tickets
  - guest 2 fields appear only when two tickets are selected
  - details can be edited, or the ticket number changed, before paying
- **Form validation**
  - names accept letters only (any language), spaces, hyphens and apostrophes
  - other text fields block `<`, `>` and `=` or `+` at the start, to prevent HTML and spreadsheet-formula injection
  - clear error messages, with invalid fields marked via `aria-invalid`
- **Purchase guard:** after a (mock) purchase the "Book tickets" button is locked, using `localStorage` wrapped in `try/catch`
- **Sales switch:** a "Sold out" state that stops the modal from opening
- **Logged-out state:** a login prompt instead of the modal
- **FAQ accordion** and a ticket terms section linked from the modal
- Responsive layout (the modal becomes a bottom sheet on phones), keyboard support (Esc to close, visible focus) and ARIA attributes

## Tech stack

- HTML5
- CSS3 (Grid, Flexbox, custom properties)
- Vanilla JavaScript (ES2020+, Unicode regex, `localStorage`)

No build step and no dependencies.

## How it works

There is no backend. `script.js` fakes the logged-in user, the purchase record and the payment:

- the user comes from the `?user=` URL parameter
- the sales switch comes from `?sales=closed`
- the payment button waits briefly, then stores a flag in `localStorage`

The **Reset purchase** button in the demo bar clears that flag. To connect real services, replace the mock login, storage and payment code in `script.js`.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Project structure

```
index.html   page markup and booking modal
styles.css   styles
script.js    booking flow, validation and mock data
```