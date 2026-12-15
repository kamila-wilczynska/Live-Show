# Live Event Ticket Booking

A ticket booking page for a live, televised charity event, built for a commercial client. Logged-in users choose how many tickets they want, fill in guest details in an embedded CRM form, and go on to the site's existing payment checkout. Users who already hold tickets are blocked from booking again.

## Features

### Booking flow
- **Three-step popup:** choose the number of tickets → enter guest details → continue to payment
- **Ticket stepper:** the total price updates live, and a per-user limit is enforced
- **Quantity lock:** while the guest form is open, the number of tickets can't change, so the number of guests always matches what is paid for
- **Login gate:** logged-out users get the login modal instead of the booking popup
- **Sales switch:** a single config flag turns the button into "Sold out" and stops the popup from opening

### Guest details form (HubSpot developer embed)
- The form is rendered inline (no iframe), so the page can control it:
  - the email address and user ID are filled in from the logged-in account
  - the account email is shown read-only, and the lock is re-applied with a `MutationObserver` whenever the form re-renders
  - a hidden field passes the ticket count, which drives the form's conditional "Guest 2" section
- **Client-side validation before payment:**
  - names: Unicode letters only (`\p{L}`), with a Latin fallback for older engines
  - emails: a basic format check
  - other text fields: blocks HTML tags (`<`, `>`) and spreadsheet formula injection (`=` or `+` at the start), while still allowing phone numbers such as `+44…`
- If an answer is invalid, the form reopens with all previous answers restored and the message shown above it
- **Edit after submission:** the form can be reopened with the previous answers and resubmitted
- **Faster loading:** connections to HubSpot are opened, and its script downloaded, before the user clicks
- **Load timeout:** if the form hasn't loaded after 15 seconds, the user sees an error message

### Payment hand-off
- Hands off to a separate, site-wide checkout component (not included) that runs on every page
- That checkout always sends a generic one-off item with quantity 1. On this page a `fetch` wrapper rewrites the request to the event's own billing item, with quantity = number of tickets, without changing the shared checkout code.

### Duplicate purchase protection
- **Click guard:** a capture-phase listener runs before every other click handler, checks the user's existing tickets via the API and replays the original click only if they have none
- **Early check:** existing tickets are also checked on page load and after login, so returning buyers see a locked button straight away
- After a successful payment, the button locks immediately, without a page reload
- Configurable behaviour if the check fails: let the user book, or block until the check works

### Page content
- Event header, intro copy, charity block and event details with info pills
- Ticket terms & conditions, with a link in the popup that closes it and scrolls to the terms (the user's booking progress is kept)
- FAQ accordion
- Fully responsive. On small screens the popup becomes a bottom sheet that respects the safe area.

### Accessibility
- The popup is a dialog (`role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`)
- The ticket count is announced to screen readers through `aria-live`
- Errors are announced with `role="alert"`
- Focus styles are visible, and after a successful form submission the focus moves to the payment button

## Tech stack

- Vanilla JavaScript (ES2020+, async/await, Fetch API, `MutationObserver`, `CustomEvent`s)
- HTML5, CSS3 (Grid, Flexbox, `:has()`, `env(safe-area-inset-bottom)`)
- HubSpot Forms v4 developer embed (`HubSpotFormsV4` API, `hs-form-event:*` events)
- A third-party identity SDK and REST APIs with cookie-based sessions

## Configuration

All environment-specific values live in `window.GBN_CONFIG` in the `<head>`. The repository contains placeholders only. Set the real values in your CMS and don't commit them.

| Key | Purpose |
| --- | --- |
| `tickets.price`, `tickets.maxPerUser` | Price per ticket and limit per user |
| `tickets.salesOpen` | `false` shows "Sold out" and disables booking |
| `hubspot.portalId`, `hubspot.formId`, `hubspot.region` | Which HubSpot form to embed |
| `hubspotFields.*` | Internal names of the email, ticket-count, user-ID and event-email fields |
| `payments.donationsUrl` | Payment endpoint whose requests are rewritten |
| `payments.checkoutPlan` | Plan the site-wide checkout opens |
| `payments.genericItemCode` / `payments.eventItemCode` | Default item → the event's own item |
| `vouchers.url`, `vouchers.campaign` | Where existing tickets are checked, and for which campaign |

## Dependencies on the host site

- `window.gbnID`: the identity SDK (`_isLoggedIn`, `_currentUser`, `openLoginModal`, `on('login')`)
- The site-wide checkout script, which opens on `.plan-btn[data-plan]` and reads `#gbn-other-amount`

## Note

This is a commercial project, shared for portfolio purposes. Branding, event content and imagery belong to the client.
