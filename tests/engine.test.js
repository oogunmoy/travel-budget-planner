// Engine tests. Run in a browser with tests/index.html (served over http) or with `node tests/run-node.mjs`.
// The engine lives inline in index.html (so the planner stays a single portable file); both runners extract it.

export function extractEngine(html) {
    const m = /<script id="tbp-engine">([\s\S]*?)<\/script>/.exec(html);
    if (!m) throw new Error('Could not find <script id="tbp-engine"> in index.html');
    return m[1];
}

export function run(E) {
    const results = [];
    const test = (name, fn) => {
        try {
            fn();
            results.push({ name, ok: true });
        } catch (e) {
            results.push({ name, ok: false, error: e && e.message ? e.message : String(e) });
        }
    };
    const eq = (a, b, msg) => {
        const A = JSON.stringify(a), B = JSON.stringify(b);
        if (A !== B) throw new Error((msg ? msg + ': ' : '') + 'expected ' + B + ', got ' + A);
    };
    const ok = (v, msg) => { if (!v) throw new Error(msg || 'expected truthy'); };

    const legacyFixture = () => ({
        2026: {
            annualBudget: 5000,
            yearNotes: 'Big year',
            trips: [{
                id: 'trip_1', name: 'Paris', startLocation: 'Seattle', endLocation: '', startDate: '2026-03-01', endDate: '2026-03-05',
                status: 'booked', pointsUsed: 100, credits: 50, notes: 'n',
                sharedExpenses: { flights: { actual: 800, expr: '400*2' } },
                legs: [{ id: 'leg_1', destination: 'Paris', startDate: '2026-03-01', endDate: '2026-03-05', currency: 'EUR', exchangeRate: 0.92, expenses: { food: { actual: 200 }, accommodation: { actual: 600 } }, notes: '' }]
            }, {
                id: 'trip_2', name: 'Old format', destination: 'Lagos', startDate: '2027-01-02', endDate: '2027-01-09', status: 'planned',
                expenses: { flights: { actual: 1200 } }
            }]
        }
    });

    // ---- money expressions (bug: math in fields stored wrong numbers) ----
    test('evalExpr handles everyday maths', () => {
        eq(E.evalExpr('10 + 7.50').value, 17.5);
        eq(E.evalExpr('150 x 3').value, 450);
        eq(E.evalExpr('150 X 3').value, 450);
        eq(E.evalExpr('2 × 3').value, 6);
        eq(E.evalExpr('$1,200 / 4').value, 300);
        eq(E.evalExpr('(80+20)*1.2').value, 120);
        eq(E.evalExpr('AED 100 + 50').value, 150);
        eq(E.evalExpr('12,50').value, 12.5, 'comma decimal');
        eq(E.evalExpr('1,234,567').value, 1234567, 'thousands');
        eq(E.evalExpr('$ 1,200').value, 1200, 'space after symbol');
        eq(E.evalExpr('100 − 20').value, 80, 'unicode minus');
        eq(E.evalExpr('6000 / 8').value, 750);
        eq(E.evalExpr('1.2345').value, 1.23);
        eq(E.evalExpr('3.6725', 6).value, 3.6725, 'rate precision');
    });
    test('evalExpr flags formulas vs plain numbers', () => {
        eq(E.evalExpr('10+5').isExpr, true);
        eq(E.evalExpr('15').isExpr, false);
        eq(E.evalExpr('-5').isExpr, false);
        eq(E.evalExpr('-5').value, -5);
        eq(E.evalExpr('').empty, true);
        eq(E.evalExpr('   ').value, 0);
    });
    test('evalExpr rejects bad input instead of guessing', () => {
        ['abc', '10+', '5/0', '((1)', '1 2', '100 250', '10 ** 2', 'alert(1)'].forEach(s => eq(E.evalExpr(s).ok, false, s));
    });
    test('typing a formula one key at a time ends with the right value', () => {
        let last = null;
        const typed = '10+7.50';
        for (let i = 1; i <= typed.length; i++) {
            const r = E.evalExpr(typed.slice(0, i));
            if (r.ok) last = r.value;
        }
        eq(last, 17.5);
    });

    // ---- migration ----
    test('migrates the old year-keyed format', () => {
        const st = E.migrate(legacyFixture());
        eq(st.schema, 2);
        eq(st.years[2026], { budget: 5000, notes: 'Big year' });
        eq(st.trips.length, 2);
        const t = st.trips[0];
        eq([t.year, t.status, t.pointsUsed, t.credits], [2026, 'booked', 100, 50]);
        eq(t.sharedExpenses.flights, { actual: 800, expr: '400*2' });
        eq(t.legs[0].currency, 'EUR');
        eq(t.legs[0].expenses.food.actual, 200);
        eq(t.legs[0].expenses.flights.actual, 0, 'missing categories filled with 0');
        eq(t.tasks, []);
    });
    test('keeps legacy trips in the year they were filed under', () => {
        const st = E.migrate(legacyFixture());
        eq(st.trips[1].year, 2026, 'dated 2027 but filed under 2026');
    });
    test('converts the oldest single-destination trips into a stop', () => {
        const t = E.migrate(legacyFixture()).trips[1];
        eq(t.legs.length, 1);
        eq(t.legs[0].destination, 'Lagos');
        eq(t.legs[0].expenses.flights.actual, 1200);
        const noDest = E.normTrip({ name: 'x', expenses: { food: { actual: 40 } } }, 2025);
        eq(noDest.sharedExpenses.food.actual, 40, 'expenses without a destination are kept as trip-wide');
    });
    test('fromLegacy only uses extra years the file lacks', () => {
        const st = E.fromLegacy(legacyFixture(), { 2026: { annualBudget: 1, trips: [] }, 2025: { annualBudget: 900, trips: [] } });
        eq(st.years[2026].budget, 5000);
        eq(st.years[2025].budget, 900);
    });
    test('normState de-duplicates ids and fixes bad values', () => {
        const st = E.normState({ schema: 2, trips: [{ id: 'a', name: '', status: 'weird', legs: [{ id: 'l' }, { id: 'l' }] }, { id: 'a', name: 'B' }], settings: { homeCurrency: 'eur' } });
        ok(st.trips[0].id !== st.trips[1].id, 'trip ids unique');
        ok(st.trips[0].legs[0].id !== st.trips[0].legs[1].id, 'leg ids unique');
        eq(st.trips[0].name, 'Untitled trip');
        eq(st.trips[0].status, 'planned');
        eq(st.settings.homeCurrency, 'EUR');
    });

    // ---- storage precedence (bug: edits after Save File were lost) ----
    test('pickNewest prefers whichever copy changed last', () => {
        const file = Object.assign(E.migrate(legacyFixture()), { updatedAt: 100 });
        const newer = Object.assign(E.migrate(legacyFixture()), { updatedAt: 200 });
        const older = Object.assign(E.migrate(legacyFixture()), { updatedAt: 50 });
        eq(E.pickNewest(file, newer).source, 'browser');
        eq(E.pickNewest(file, newer).newerThanFile, true);
        eq(E.pickNewest(file, older).source, 'file');
        eq(E.pickNewest(file, Object.assign({}, newer, { updatedAt: 100 })).source, 'file', 'tie goes to the file');
        eq(E.pickNewest(E.freshState(), older).source, 'browser', 'empty file');
        eq(E.pickNewest(null, null).state, null);
    });

    // ---- embedding (bug: </script> in notes corrupted the saved file) ----
    test('embedded data survives notes that contain HTML and quotes', () => {
        const st = E.migrate(legacyFixture());
        st.trips[0].notes = 'see </script><b>x</b> "quoted" it\'s \u2028 done';
        st.trips[0].name = 'Mom\'s 60th "Surprise" Trip';
        const page = '<html><body><script id="tbp-data" type="application/json">{}</script><script>var x = 1;</script></body></html>';
        const saved = E.injectData(page, st);
        ok(!/<\/script><b>/.test(saved), 'raw closing tag must not appear');
        ok(saved.endsWith('<script>var x = 1;</script></body></html>'), 'rest of page untouched');
        const back = E.migrate(E.extractData(saved));
        eq(back.trips[0].notes, st.trips[0].notes);
        eq(back.trips[0].name, st.trips[0].name);
    });
    test('extractData reads files from the previous version', () => {
        const old = '<script id="embedded-data" type="application/json">' + JSON.stringify(legacyFixture()) + '</script>';
        const obj = E.extractData(old);
        ok(E.isLegacy(obj));
        eq(E.migrate(obj).trips.length, 2);
        eq(E.extractData('<html></html>'), null);
    });
    test('injectData refuses a page without the data block', () => {
        let threw = false;
        try { E.injectData('<html></html>', E.freshState()); } catch (e) { threw = true; }
        ok(threw);
    });

    // ---- totals ----
    test('trip totals subtract points and credits', () => {
        const t = E.migrate(legacyFixture()).trips[0];
        eq(E.tripGross(t), 1600);
        eq(E.tripOffsets(t), 150);
        eq(E.tripOOP(t), 1450);
        eq(E.tripCategoryTotals(t).flights, 800);
        eq(E.tripNights(t), 4);
    });
    test('year summary buckets by status and ignores the wishlist', () => {
        const st = E.migrate(legacyFixture());
        st.trips[1].status = 'completed';
        st.trips.push(E.normTrip({ name: 'Dream', status: 'wishlist', year: 2026, startDate: '2026-12-01', sharedExpenses: { flights: { actual: 3000 } } }));
        st.trips.push(E.normTrip({ name: 'Maybe', status: 'planned', year: 2026, sharedExpenses: { food: { actual: 250 } } }));
        const s = E.yearSummary(st, 2026);
        eq(s.byStatus, { wishlist: 3000, planned: 250, booked: 1450, completed: 1200 });
        eq(s.projected, 2900);
        eq(s.remaining, 2100);
        eq(s.remainingWithWishlist, -900);
        eq(s.tripCount, 3);
        eq(s.counts.wishlist, 1);
        eq(s.gross, 3050, 'wishlist excluded from gross');
        eq(s.months[2].booked, 1450, 'March');
        eq(s.undated, 1450, 'Lagos trip starts in 2027 and Maybe has no date');
    });
    test('over budget gives a negative remaining', () => {
        const st = E.migrate(legacyFixture());
        st.years[2026].budget = 100;
        eq(E.yearSummary(st, 2026).remaining < 0, true);
    });

    // ---- currency ----
    test('local-currency amounts convert and re-convert when the rate changes', () => {
        const l = E.normLeg({ currency: 'AED', exchangeRate: 3.6725, expenses: { food: { actual: 100, local: 367.25 }, flights: { actual: 50 } } });
        eq(E.toHome(367.25, 3.6725), 100);
        eq(E.toLocal(100, 3.6725), 367.25);
        l.exchangeRate = 3.5;
        E.reconvertLeg(l);
        eq(l.expenses.food.actual, 104.93);
        eq(l.expenses.flights.actual, 50, 'amounts typed in the home currency stay put');
    });

    // ---- dates, sorting, search ----
    test('trip dates follow the stops', () => {
        const t = E.normTrip({ name: 'x', legs: [{ startDate: '2026-05-04', endDate: '2026-05-08' }, { startDate: '2026-05-01', endDate: '2026-05-03' }, { startDate: '2026-05-08' }] });
        E.syncTripDatesFromLegs(t);
        eq([t.startDate, t.endDate], ['2026-05-01', '2026-05-08']);
    });
    test('fmtRange reads naturally', () => {
        eq(E.fmtRange('2027-04-01', '2027-04-04'), 'Apr 1 – 4, 2027');
        eq(E.fmtRange('2027-04-28', '2027-05-03'), 'Apr 28 – May 3, 2027');
        eq(E.fmtRange('2026-12-28', '2027-01-03'), 'Dec 28, 2026 – Jan 3, 2027');
        eq(E.fmtRange('2027-04-01', ''), 'Apr 1, 2027');
        eq(E.fmtRange('', ''), '');
        eq(E.daysBetween('2026-03-07', '2026-03-09'), 2, 'across a DST change');
        eq(E.yearOfDate('0002-02-20'), null, 'half-typed years are ignored');
        eq(E.yearOfDate('2027-02-20'), 2027);
    });
    test('sortTrips puts undated trips last and sorts by cost', () => {
        const a = E.normTrip({ name: 'A', startDate: '2026-06-01', sharedExpenses: { food: { actual: 10 } } });
        const b = E.normTrip({ name: 'B', sharedExpenses: { food: { actual: 99 } } });
        const c = E.normTrip({ name: 'C', startDate: '2026-02-01', sharedExpenses: { food: { actual: 50 } } });
        eq(E.sortTrips([a, b, c], 'date').map(t => t.name), ['C', 'A', 'B']);
        eq(E.sortTrips([a, b, c], 'cost').map(t => t.name), ['B', 'C', 'A']);
        eq(E.sortTrips([b, c, a], 'name').map(t => t.name), ['A', 'B', 'C']);
    });
    test('search matches stops, notes and to-dos', () => {
        const t = E.normTrip({ name: 'Birthday', notes: 'yacht day', legs: [{ destination: 'Dubai, UAE' }], tasks: [{ text: 'Villa deposit' }] });
        ok(E.matchesSearch(t, 'dubai'));
        ok(E.matchesSearch(t, 'villa birthday'));
        ok(E.matchesSearch(t, 'YACHT'));
        ok(!E.matchesSearch(t, 'paris'));
    });

    // ---- coming up ----
    test('upcomingTasks lists overdue and soon-due items across years', () => {
        const st = E.freshState();
        st.trips.push(E.normTrip({ name: 'Dubai', year: 2027, tasks: [
            { id: 'k1', text: 'Villa deposit', due: '2026-11-20' },
            { id: 'k2', text: 'Balance', due: '2026-12-15' },
            { id: 'k3', text: 'Far away', due: '2027-03-01' },
            { id: 'k4', text: 'Done', due: '2026-11-28', done: true },
            { id: 'k5', text: 'No date' }
        ] }));
        const up = E.upcomingTasks(st, '2026-11-27', 60);
        eq(up.map(u => u.task.id), ['k1', 'k2']);
        eq(up[0].days, -7);
    });
    test('tripTimeline finds the current, next and finished trips', () => {
        const st = E.freshState();
        st.trips.push(E.normTrip({ name: 'Now', status: 'booked', startDate: '2026-11-25', endDate: '2026-11-30' }));
        st.trips.push(E.normTrip({ name: 'Next', status: 'planned', startDate: '2027-04-01', endDate: '2027-04-04' }));
        st.trips.push(E.normTrip({ name: 'Dream', status: 'wishlist', startDate: '2026-12-01' }));
        st.trips.push(E.normTrip({ name: 'Done?', status: 'booked', startDate: '2026-10-01', endDate: '2026-10-05' }));
        const tl = E.tripTimeline(st, '2026-11-27');
        eq(tl.current.map(t => t.name), ['Now']);
        eq(tl.next.name, 'Next');
        eq(tl.toComplete.map(t => t.name), ['Done?']);
    });

    // ---- copy + merge ----
    test('duplicateTrip makes an independent copy', () => {
        const src = E.normTrip({ name: 'Paris', status: 'completed', legs: [{ destination: 'Paris' }], tasks: [{ text: 'pay', done: true }] });
        const c = E.duplicateTrip(src);
        ok(c.id !== src.id && c.legs[0].id !== src.legs[0].id && c.tasks[0].id !== src.tasks[0].id);
        eq([c.name, c.status, c.tasks[0].done], ['Paris (copy)', 'planned', false]);
        c.legs[0].destination = 'Lyon';
        eq(src.legs[0].destination, 'Paris');
    });
    test('mergeStates adds only trips you do not already have', () => {
        const base = E.migrate(legacyFixture());
        const incoming = E.migrate(legacyFixture());
        incoming.trips.push(E.normTrip({ id: 'new', name: 'New', year: 2025 }));
        incoming.years[2025] = { budget: 800, notes: '' };
        const r = E.mergeStates(base, incoming);
        eq(r.added, 1);
        eq(r.state.trips.length, 3);
        eq(r.state.years[2025].budget, 800);
        eq(base.trips.length, 2, 'inputs untouched');
    });
    test('yearsWithData ignores empty year entries', () => {
        const st = E.freshState();
        st.years[2024] = { budget: 0, notes: '' };
        st.years[2025] = { budget: 10, notes: '' };
        st.trips.push(E.normTrip({ name: 'x', year: 2027 }));
        eq(E.yearsWithData(st), [2025, 2027]);
    });
    // ---- trips paid for someone else ----
    test('paybacks come off the cost and what is still owed is tracked', () => {
        const t = E.normTrip({ name: 'Mom\'s 70th', forWho: 'Mom', sharedExpenses: { flights: { actual: 1200 } }, paybacks: [{ from: 'Mom', amount: 500, received: 200 }, { from: 'Aunt', amount: 100, received: 100 }] });
        eq(E.tripReceived(t), 300);
        eq(E.tripOwed(t), 300);
        eq(E.tripOOP(t), 900);
        eq(t.counts, true, 'counts toward the budget unless switched off');
        eq(E.normTrip({ name: 'x' }).paybacks, []);
    });
    test('trips switched out of the budget are tracked separately', () => {
        const st = E.freshState();
        st.years[2026] = { budget: 5000, notes: '' };
        st.trips.push(E.normTrip({ name: 'Mine', year: 2026, status: 'booked', startDate: '2026-05-01', endDate: '2026-05-04', sharedExpenses: { flights: { actual: 1000 } } }));
        st.trips.push(E.normTrip({ name: 'For Mom', year: 2026, status: 'booked', forWho: 'Mom', counts: false, startDate: '2026-06-01', endDate: '2026-06-10', sharedExpenses: { flights: { actual: 800 } }, paybacks: [{ from: 'Mom', amount: 300 }] }));
        st.trips.push(E.normTrip({ name: 'Counted gift', year: 2026, status: 'completed', forWho: 'Mom', startDate: '2026-02-01', endDate: '2026-02-05', sharedExpenses: { flights: { actual: 400 } } }));
        const s = E.yearSummary(st, 2026);
        eq(s.projected, 1400, 'mine + counted gift');
        eq(s.others, 800);
        eq(s.othersCount, 1);
        eq(s.owed, 300);
        eq(s.tripCount, 2);
        eq(s.counts.booked, 2, 'status counts include every trip');
        eq(s.budgetCounts.booked, 1, 'budget tiles only count counted trips');
        eq(s.nights, 3, 'nights only count your own trips');
        eq(s.ownSpend, 1000, 'cost per night uses your own trips only');
        eq(E.tripTimeline(st, '2026-04-01').next.name, 'Mine', 'countdowns ignore trips for others');
        ok(E.matchesSearch(st.trips[1], 'mom'));
    });

    // ---- OneDrive sync merge ----
    const doc = (trips, extra) => Object.assign(E.freshState(), { trips: trips.map(t => E.normTrip(t)) }, extra || {});
    test('first sync keeps trips from both devices', () => {
        const local = doc([{ id: 'a', name: 'A', year: 2026 }], { updatedAt: 10 });
        const remote = doc([{ id: 'b', name: 'B', year: 2026 }], { updatedAt: 20 });
        const r = E.syncMerge(null, local, remote);
        eq(r.state.trips.map(t => t.id).sort(), ['a', 'b']);
        eq([r.localChanged, r.remoteChanged], [true, true]);
    });
    test('first sync on a new device keeps the real budgets and currency', () => {
        const remote = doc([{ id: 'a', name: 'A', year: 2025 }], { updatedAt: 10, settings: { homeCurrency: 'GBP' }, years: { 2025: { budget: 31073.18, notes: 'n' }, 2026: { budget: 30000, notes: '' } } });
        const local = doc([], { updatedAt: 99, years: { 2026: { budget: 0, notes: '' } } });
        const r = E.syncMerge(null, local, remote);
        eq([r.state.years['2025'].budget, r.state.years['2026'].budget, r.state.settings.homeCurrency], [31073.18, 30000, 'GBP']);
        eq([r.localChanged, r.remoteChanged], [true, false]);
        const busy = doc([{ id: 'b', name: 'B', year: 2026 }], { updatedAt: 99 });
        eq(E.syncMerge(null, busy, remote).state.settings.homeCurrency, 'GBP', 'a new device with a trip still takes the synced currency');
    });
    test('a sync that only pulls changes keeps the newest edit time', () => {
        const base = doc([{ id: 'x', name: 'X', year: 2026 }], { updatedAt: 1 });
        const local = doc([{ id: 'x', name: 'X', year: 2026 }], { updatedAt: 1 });
        const remote = doc([{ id: 'x', name: 'X on phone', year: 2026 }], { updatedAt: 9 });
        eq(E.syncMerge(base, local, remote).state.updatedAt, 9);
    });
    test('sync takes the side that changed and keeps deletions', () => {
        const base = doc([{ id: 'a', name: 'A', year: 2026 }, { id: 'b', name: 'B', year: 2026 }]);
        const local = doc([{ id: 'a', name: 'A edited here', year: 2026 }, { id: 'b', name: 'B', year: 2026 }], { updatedAt: 5 });
        const remote = doc([{ id: 'a', name: 'A', year: 2026 }], { updatedAt: 9 });
        const r = E.syncMerge(base, local, remote);
        eq(r.state.trips.map(t => t.name), ['A edited here'], 'local edit kept, remote deletion of B applied');
        eq([r.localChanged, r.remoteChanged], [true, true]);
    });
    test('sync keeps a trip edited on one side even if the other deleted it', () => {
        const base = doc([{ id: 'a', name: 'A', year: 2026 }]);
        const local = doc([], { updatedAt: 5 });
        const remote = doc([{ id: 'a', name: 'A renamed', year: 2026 }], { updatedAt: 3 });
        eq(E.syncMerge(base, local, remote).state.trips.map(t => t.name), ['A renamed']);
    });
    test('when both edit the same trip the newer copy wins', () => {
        const base = doc([{ id: 'a', name: 'A', year: 2026 }]);
        const local = doc([{ id: 'a', name: 'Local', year: 2026 }], { updatedAt: 5 });
        const remote = doc([{ id: 'a', name: 'Remote', year: 2026 }], { updatedAt: 9 });
        eq(E.syncMerge(base, local, remote).state.trips[0].name, 'Remote');
        eq(E.syncMerge(base, Object.assign(local, { updatedAt: 99 }), remote).state.trips[0].name, 'Local');
    });
    test('sync merges year budgets separately and reports no change when equal', () => {
        const base = doc([], { years: { 2026: { budget: 1000, notes: '' }, 2027: { budget: 0, notes: '' } } });
        const local = doc([], { years: { 2026: { budget: 1500, notes: '' }, 2027: { budget: 0, notes: '' } }, updatedAt: 2 });
        const remote = doc([], { years: { 2026: { budget: 1000, notes: '' }, 2027: { budget: 800, notes: '' } }, updatedAt: 3 });
        const r = E.syncMerge(base, local, remote);
        eq([r.state.years[2026].budget, r.state.years[2027].budget], [1500, 800]);
        const same = E.syncMerge(r.state, r.state, JSON.parse(JSON.stringify(r.state)));
        eq([same.localChanged, same.remoteChanged], [false, false]);
        eq(E.syncMerge(null, local, null).remoteChanged, true, 'nothing in OneDrive yet');
    });

    // ---- airport codes ----
    test('placeCode knows common airports and falls back sensibly', () => {
        eq(E.placeCode('Lagos, Nigeria'), 'LOS');
        eq(E.placeCode('Dubai, UAE'), 'DXB');
        eq(E.placeCode('São Paulo'), 'GRU');
        eq(E.placeCode('New York, NY'), 'JFK');
        eq(E.placeCode('St. Lucia'), 'STL', 'unknown place uses its first letters');
        eq(E.placeCode('Seattle', 'bfi'), 'BFI', 'your own code wins');
        eq(E.placeCode('lhr'), 'LHR', 'a typed code is kept');
        eq(E.placeCode(''), '');
    });
    test('tripCodes gives origin, destination and stops in between', () => {
        const t = E.normTrip({ name: 'x', startLocation: 'Seattle, WA', endLocation: 'Seattle, WA', legs: [{ destination: 'Paris, France' }, { destination: 'Rome, Italy' }] });
        const c = E.tripCodes(t);
        eq([c.from.code, c.to.code, c.via.map(v => v.code), c.back.code], ['SEA', 'FCO', ['CDG'], 'SEA']);
        eq(c.to.city, 'Rome');
        const noStops = E.tripCodes(E.normTrip({ name: 'y', startLocation: 'Seattle', endLocation: 'Tokyo' }));
        eq(noStops.to.code, 'HND');
        eq(E.tripCodes(E.normTrip({ name: 'z' })).from, null);
    });

    test('exprTerms lists the amounts that make up a sum', () => {
        eq(E.exprTerms('44.30 + 9.12 + 24.11').map(x => x.value), [44.3, 9.12, 24.11]);
        eq(E.exprTerms('416.24 - 24.24 + 758.18').map(x => x.value), [416.24, -24.24, 758.18]);
        const m = E.exprTerms('2 x 118.8 + 5 x 60');
        eq(m.map(x => [x.text, x.value]), [['2 x 118.8', 237.6], ['5 x 60', 300]]);
        eq(E.exprTerms('(80+20)*1.2 + 10').map(x => x.value), [120, 10]);
        eq(E.exprTerms('-5 + 20').map(x => x.value), [-5, 20]);
        eq(E.exprTerms('$1,200 + 3').map(x => x.value), [1200, 3]);
        eq(E.exprTerms('300'), [{ text: '300', value: 300, ok: true }]);
        eq(E.exprTerms(''), []);
        const total = E.exprTerms('108.73 + 12.51 + 31.23 +18.69').reduce((a, x) => a + x.value, 0);
        eq(E.round2(total), E.evalExpr('108.73 + 12.51 + 31.23 +18.69').value);
        eq(E.exprTerms('10 + abc').map(x => x.ok), [true, false]);
    });

    test('placeOf reads cities, states and countries the way people type them', () => {
        const p = x => { const r = E.placeOf(x); return r && [r.city, r.country, r.state]; };
        eq(p('Dakar, Senegal'), ['Dakar', 'SN', '']);
        eq(p('Seattle, WA'), ['Seattle', 'US', 'WA']);
        eq(p('Atlanta, GA'), ['Atlanta', 'US', 'GA']);
        eq(p('London, GB'), ['London', 'GB', '']);
        eq(p('New York'), ['New York', 'US', 'NY']);
        eq(p('Chicago'), ['Chicago', 'US', 'IL']);
        eq(p('Harrisburg, PA'), ['Harrisburg', 'US', 'PA']);
        eq(p('Houston, Texas'), ['Houston', 'US', 'TX']);
        eq(p('Montenegro (via DBV)'), ['', 'ME', '']);
        eq(p('Providenciales, Turks & Caicos'), ['Providenciales', 'TC', '']);
        eq(p('Dubai, United Arab Emirates'), ['Dubai', 'AE', '']);
        eq(p('Todos Santos, Mexico'), ['Todos Santos', 'MX', '']);
        eq(p('Uyo'), ['Uyo', 'NG', '']);
        eq(p('Somewhere'), ['Somewhere', '', '']);
        eq(E.placeOf('  '), null);
    });

    test('yearHighlights counts places, firsts and standout trips for one year', () => {
        const st = E.normState({ trips: [
            { id: 'a', name: 'Old Paris', year: 2025, status: 'completed', startLocation: 'Portland, OR', startDate: '2025-05-01', endDate: '2025-05-05', legs: [{ destination: 'Paris, France' }, { destination: 'New York' }] },
            { id: 'b', name: 'Dakar + Lagos', year: 2026, status: 'completed', startLocation: 'Portland, OR', startDate: '2026-03-31', endDate: '2026-04-19', highlights: 'Gorée Island\n- Birthday dinner\n\n', sharedExpenses: { flights: { actual: 3000 } }, legs: [{ destination: 'Dakar, Senegal', expenses: { activities: { actual: 1000 } } }, { destination: 'Lagos, Nigeria' }, { destination: 'Portland, OR' }] },
            { id: 'c', name: 'NYFW', year: 2026, status: 'completed', startLocation: 'Portland, OR', startDate: '2026-09-09', endDate: '2026-09-16', sharedExpenses: { accommodation: { actual: 5000 } }, legs: [{ destination: 'New York' }] },
            { id: 'd', name: 'Paris again', year: 2026, status: 'booked', startLocation: 'Portland, OR', startDate: '2026-12-20', endDate: '2026-12-22', legs: [{ destination: 'Paris, France' }] },
            { id: 'e', name: "Mum's flight", year: 2026, status: 'completed', forWho: 'Mum', counts: false, startLocation: 'Houston, TX', startDate: '2026-08-15', sharedExpenses: { flights: { actual: 293.4 } }, legs: [{ destination: 'Edmonton, Canada' }] },
            { id: 'f', name: 'Someday', year: 2026, status: 'wishlist', legs: [{ destination: 'Tokyo, Japan' }] }
        ] });
        const y = E.yearHighlights(st, 2026, '2026-11-30');
        eq(y.trips, 3);
        eq(y.countries.map(c => [c.name, c.upcoming]), [['Nigeria', false], ['Senegal', false], ['France', true]]);
        eq(y.states.map(s => s.name), ['New York']);
        eq(y.cities.map(c => c.name), ['Dakar', 'Lagos', 'New York', 'Paris']);
        eq(y.firsts.countries.map(c => c.key), ['NG', 'SN']);
        eq(y.firsts.cities.map(c => c.name), ['Dakar', 'Lagos']);
        eq(y.longest.trip.id, 'b');
        eq(y.biggest.trip.id, 'c');
        eq(y.activities.total, 1000);
        eq(y.forOthers, [{ who: 'Mum', trips: 1, cost: 293.4 }]);
        eq(y.moments.map(m => m.text), ['Gorée Island', 'Birthday dinner']);
        ok(y.hasEarlier);
        eq(E.normTrip({ name: 'x', highlights: 'Concert' }).highlights, 'Concert');
    });

    return results;
}
