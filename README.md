# Travel Budget Planner

Plan trips, track every cost, and see how much of your annual travel budget is left. It's a single HTML file that runs in your browser: no server and no build step. Sign in to OneDrive if you want your trips on every device.

The design is editorial: magazine type on paper and ink, one bold orange accent, and every trip shown as a boarding pass. There's a dark "ink" edition too.

**Live version:** [oogunmoy.github.io/travel-budget-planner](https://oogunmoy.github.io/travel-budget-planner/)

**Demo with sample trips:** [oogunmoy.github.io/travel-budget-planner/?demo](https://oogunmoy.github.io/travel-budget-planner/?demo). It's made-up data for showing the planner to others. The demo doesn't read or change the trips saved in your browser, OneDrive sync is off, and nothing you change in it is saved (reload to start over). Dates follow today's date, so there's always a trip coming up and a payment due.

## Features

- **Four sections.** **Overview** (what's left, your year in travel, what's coming up and what's due), **Trips** (every trip as a boarding pass), **Payments** (deposits, deadlines and paybacks) and **Insights** (category breakdown, month by month, year over year). Each trip also has its own page. Overview and Payments show the year you pick at the top.
- **Your year in travel.** The Overview counts the countries, US states and cities on your own trips that year (places on trips that haven't started yet are shown lighter), lists your firsts (places not in your planner before that year), and picks out the longest trip, biggest spend, best value per night, activities spend and trips paid for others. Write **Highlights** on a trip's page, one per line, and they collect there as the year's moments.
- **Boarding passes.** Airport codes are filled in for about 200 common cities (Seattle → SEA, Lagos → LOS, Dubai → DXB). Type your own code in the small box next to any place.
- **Budget at a glance.** Set an annual budget and see what's left. A bar splits your spending into spent (completed trips), booked, planned and what's still free, with a marker when you go over.
- **Trip status that means something.** Each trip is **Wishlist**, **Planned**, **Booked** or **Completed**. Wishlist trips don't count against your budget, but the dashboard tells you whether they'd fit.
- **Multi-stop trips.** Each trip has trip-wide costs (like flights there and back) plus stops with their own dates, costs, currency and notes. Reorder stops by dragging or with the arrow buttons. Trip dates follow the stops.
- **8 cost categories.** Flights, airport transfers, getting around, accommodation, food & drink, activities, travel prep, and extras & shopping.
- **Math in any amount.** Type `10 + 7.50`, `150 x 3` or `6000 / 8`. Click back in to see or edit the formula: every figure that adds up to the amount is listed under the box, numbered, with the total, and the list updates as you type. Fields with a formula show *ƒ* and how many amounts they hold. Typos are caught and the previous value is kept.
- **Local currencies.** Give a stop a currency and exchange rate, or click **Live rate** for today's rate. You can type prices in the local currency; they're converted for your totals and re-converted if the rate changes.
- **Payments & to-dos.** Track deposits, balances and deadlines on each trip. **Due soon** on the Overview shows what's overdue or due in the next 60 days (for another year, everything still open on that year's trips), the **Payments** page lists the year's payments and paybacks with totals still to pay plus a link to what's open in other years, and you're reminded to mark finished trips as completed.
- **Points, credits and trip budgets.** Out of pocket = trip cost − points − credits − money paid back to you. Set an optional budget per trip and watch its progress bar.
- **Trips you pay for someone else.** Mark who a trip is for (say, your mum) and choose whether it counts toward your budget. Track who's paying you back and how much has arrived; what's still owed shows on the Overview and the Payments page.
- **Find things fast.** Search trips, places, notes and to-dos; filter by status; sort by date, cost, status or name.
- **Undo.** Deleting a trip, stop or to-do, clearing a year, or importing can all be undone from the notification.
- **On every device.** Changes save in your browser automatically, and **OneDrive sync** keeps a copy in your own OneDrive so the same trips are on your phone and every computer you sign in on. **Save file** writes everything into the HTML file for a fully offline copy. JSON backups and Excel export/import are in the menu.
- **An app on your devices.** Install it from the live site and it opens in its own window and works offline (see [Install it as an app](#install-it-as-an-app)).
- **Paper and ink editions** (light and dark), keyboard shortcuts, print-friendly layout, and works on phones.

## How to use

1. Open `index.html` in a modern browser (Edge, Chrome, Safari or Firefox), or use the live version.
2. Set your **annual budget** in the banner.
3. Click **New trip** (or press <kbd>N</kbd>). Give it a name, status, start, first destination and dates. Its page opens.
4. Enter costs in the ledger for the trip-wide section and for each stop in the **Itinerary**. Add more stops with **Add a stop**.
5. Add deposits and deadlines under **Payments & to-dos**.
6. Change the status as plans firm up: Wishlist → Planned → Booked → Completed.

A trip counts toward the year it starts in. If you'd rather charge it to another year's budget (for example a January trip you paid for in December), change **Counts toward** on the trip.

### Trips you pay for someone else

On the trip page, fill in **Trip for** (for example *Mum*). Then:

- **Untick Count toward my budget** if it shouldn't use up your travel budget. It's kept out of your totals, nights and destinations, and the Overview shows it separately as *Paid for others*.
- **Leave it ticked** if it's part of your travel spending (a gift, say).
- **Being paid back?** Add each person under **Paybacks** with what they owe and what's arrived (math works here too: `1650 / 2`). Received money comes off what the trip cost you; anything still owed shows on the Overview and the Payments page, with a **Received** button for when it lands.

### Install it as an app

Open the [live version](https://oogunmoy.github.io/travel-budget-planner/), then:

- **Edge or Chrome on a computer:** click the install icon in the address bar (or menu › *Apps* › *Install*).
- **iPhone or iPad (Safari):** Share › *Add to Home Screen*.
- **Android (Chrome):** menu › *Install app*.

It opens in its own window, works offline and updates itself when you're online.

### Keyboard shortcuts

| Key | Action |
|---|---|
| <kbd>N</kbd> | New trip |
| <kbd>/</kbd> | Search trips (opens the Trips page) |
| <kbd>?</kbd> | Help |
| <kbd>Ctrl</kbd>+<kbd>S</kbd> | Save file |
| <kbd>Enter</kbd> in an amount | Work out the formula |
| <kbd>Esc</kbd> in an amount | Undo that edit |

## Saving your data

### OneDrive sync (recommended)

On the live site, click the save button in the header (or menu › **OneDrive sync**) and sign in with your personal Microsoft account. The planner keeps `travel-budget.json` in your OneDrive, under **Apps › Budget Builder**, and syncs a few seconds after each change, when you come back to the tab, and when you're back online.

- Sign in on each device (phone, laptop, installed app) with the same account and you'll see the same trips.
- Edits from different devices are combined trip by trip. If the same trip was changed on two devices before they synced, the most recent edit wins. Deleting a trip on one device deletes it everywhere.
- The planner can only see its own app folder, not the rest of your OneDrive.
- Everything is still saved in the browser, so it works offline and catches up later.
- Choose **Stay signed in** when Microsoft asks, or you may have to sign in again after restarting the browser. Nothing is lost meanwhile; it syncs as soon as you do.
- Sync needs the web version; a copy opened as a file from your computer uses **Save file** instead.

**Setup (once, for whoever hosts the site).** Sync signs in with the *Budget Builder* app registration in Microsoft Entra (client ID in `SYNC.clientId` in `index.html`). That registration needs these **Single-page application** redirect URIs:

- `https://oogunmoy.github.io/travel-budget-planner/auth.html`  
- `https://oogunmoy.github.io/travel-budget-planner/`

To use your own registration instead, create one for *personal Microsoft accounts*, add the same two URIs for your site with the `Files.ReadWrite.AppFolder` permission, and put its client ID in `SYNC`. The OneDrive folder is named after the app registration.

### Browser and file copies

Without sync there are two copies of your data, and the planner always uses whichever was changed most recently.

1. **This browser (automatic).** Every change is saved in your browser's local storage as you type.
2. **The file (when you click Save file).** Your data is written into the HTML file itself. The first time, your browser asks where to save; pick this same file to overwrite it. After that, Save file updates it in place (Edge and Chrome).

| Situation | What happens |
|---|---|
| Same browser, same file | Just works |
| You edited after your last Save file | The newer browser copy is used and the header shows **Unsaved changes** |
| The file was updated elsewhere (for example on another device through OneDrive) | The newer file copy is used |
| Different browser or device | You get whatever was in the file at the last Save file |

When you open the file from your computer and have unsaved changes, the header shows **Unsaved changes** and your browser warns you before closing.

**Backups:** **Download backup** saves a `.json` file. **Open backup or old planner** reads a backup, or the `.html` file from the previous version of this planner. You can replace everything or just add the trips you don't already have.

**Upgrading from the previous version:** open the new planner in the same browser and your old trips are brought over automatically. If they live in a saved `.html` file, use **Open backup or old planner** and pick that file. The old data isn't deleted.

## Excel

- **Export to Excel** creates `Travel Budget.xlsx` with a summary sheet plus one sheet per year: trips with dates, status and nights, a column per category, totals, points, credits and out of pocket, with stops and to-dos grouped under each trip.
- **Import trips from Excel** reads sheets with columns like *Departure Date*, *From*, *To*, *Lodging*, *Food*, *Activities* and *Notes*. Each row becomes a trip; combine multi-stop trips afterwards.

The Excel library is only downloaded when you use one of these, and it's pinned with a checksum.

## Privacy

Your data stays on your device unless you turn on OneDrive sync, which stores it in *your own* OneDrive and nowhere else. There are no servers, analytics or tracking.

The planner makes only these optional network requests:

- Sign-in with Microsoft and Microsoft Graph (`graph.microsoft.com`) to read and write `travel-budget.json` in your OneDrive app folder, only if you turn on sync. The [MSAL](https://github.com/AzureAD/microsoft-authentication-library-for-js) sign-in library comes from jsDelivr, pinned with a checksum.
- The [ExcelJS](https://github.com/exceljs/exceljs) library from jsDelivr, when you export or import a spreadsheet.
- An exchange-rate lookup from [ExchangeRate-API](https://www.exchangerate-api.com), when you click **Live rate**. It sends only the currency code and is cached for 12 hours.

Local storage lives in your browser profile. Anyone who can open your saved `.html` or backup file can read the data in it. In a private or incognito window, local storage is wiped when you close it, so click **Save file** before closing.

## Development

Everything is in `index.html` so the planner stays one portable file. The calculation and data code is in `<script id="tbp-engine">`, kept separate from the UI so it can be tested.

```text
index.html             the app (styles, markup, engine, UI, OneDrive sync)
auth.html              where the Microsoft sign-in window lands
manifest.webmanifest   install-as-app details
sw.js                  offline support on the live site
icons/                 app icons
tests/                 engine tests
```

Run the tests with Node 18 or later:

```sh
node tests/run-node.mjs
```

Or serve the folder over http and open `tests/index.html`. GitHub Actions runs the tests on every push.