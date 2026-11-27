# Travel Budget Planner

Plan trips, track every cost, and see how much of your annual travel budget is left. It's a single HTML file that runs in your browser: no account, no server, no build step.

The design is editorial: magazine type on paper and ink, one bold orange accent, and every trip shown as a boarding pass. There's a dark "ink" edition too.

**Live version:** [oogunmoy.github.io/travel-budget-planner](https://oogunmoy.github.io/travel-budget-planner/)

## Features

- **Four sections.** **Overview** (what's left, upcoming departures, what's due), **Trips** (every trip as a boarding pass), **Payments** (deposits and deadlines across all trips) and **Insights** (category breakdown, month by month, year over year). Each trip also has its own page.
- **Boarding passes.** Airport codes are filled in for about 200 common cities (Seattle → SEA, Lagos → LOS, Dubai → DXB). Type your own code in the small box next to any place.
- **Budget at a glance.** Set an annual budget and see what's left. A bar splits your spending into spent (completed trips), booked, planned and what's still free, with a marker when you go over.
- **Trip status that means something.** Each trip is **Wishlist**, **Planned**, **Booked** or **Completed**. Wishlist trips don't count against your budget, but the dashboard tells you whether they'd fit.
- **Multi-stop trips.** Each trip has trip-wide costs (like flights there and back) plus stops with their own dates, costs, currency and notes. Reorder stops by dragging or with the arrow buttons. Trip dates follow the stops.
- **8 cost categories.** Flights, airport transfers, getting around, accommodation, food & drink, activities, travel prep, and extras & shopping.
- **Math in any amount.** Type `10 + 7.50`, `150 x 3` or `6000 / 8`. Click back in to see or edit the formula; fields with a formula show *ƒ*. Typos are caught and the previous value is kept.
- **Local currencies.** Give a stop a currency and exchange rate, or click **Live rate** for today's rate. You can type prices in the local currency; they're converted for your totals and re-converted if the rate changes.
- **Payments & to-dos.** Track deposits, balances and deadlines on each trip. **Due soon** on the Overview shows what's overdue or due in the next 60 days, the **Payments** page lists everything with totals still to pay, and you're reminded to mark finished trips as completed.
- **Points, credits and trip budgets.** Out of pocket = trip cost − points − credits. Set an optional budget per trip and watch its progress bar.
- **Find things fast.** Search trips, places, notes and to-dos; filter by status; sort by date, cost, status or name.
- **Undo.** Deleting a trip, stop or to-do, clearing a year, or importing can all be undone from the notification.
- **Save anywhere.** Changes save in your browser automatically. **Save file** writes everything into the HTML file so it works on any device. JSON backups and Excel export/import are in the menu.
- **Paper and ink editions** (light and dark), keyboard shortcuts, print-friendly layout, and works on phones. Installable as an app (and works offline) when opened from the live site.

## How to use

1. Open `index.html` in a modern browser (Edge, Chrome, Safari or Firefox), or use the live version.
2. Set your **annual budget** in the banner.
3. Click **New trip** (or press <kbd>N</kbd>). Give it a name, status, start, first destination and dates. Its page opens.
4. Enter costs in the ledger for the trip-wide section and for each stop in the **Itinerary**. Add more stops with **Add a stop**.
5. Add deposits and deadlines under **Payments & to-dos**.
6. Change the status as plans firm up: Wishlist → Planned → Booked → Completed.

A trip counts toward the year it starts in. If you'd rather charge it to another year's budget (for example a January trip you paid for in December), change **Counts toward** on the trip.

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

There are two copies of your data, and the planner always uses whichever was changed most recently.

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

Your data never leaves your device. There are no accounts, servers, analytics or tracking.

The planner makes only two optional network requests:

- The [ExcelJS](https://github.com/exceljs/exceljs) library from jsDelivr, when you export or import a spreadsheet.
- An exchange-rate lookup from [ExchangeRate-API](https://www.exchangerate-api.com), when you click **Live rate**. It sends only the currency code and is cached for 12 hours.

Local storage lives in your browser profile. Anyone who can open your saved `.html` or backup file can read the data in it. In a private or incognito window, local storage is wiped when you close it, so click **Save file** before closing.

## Development

Everything is in `index.html` so the planner stays one portable file. The calculation and data code is in `<script id="tbp-engine">`, kept separate from the UI so it can be tested.

```text
index.html             the app (styles, markup, engine, UI)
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