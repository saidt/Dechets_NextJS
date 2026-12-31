# Changes since "Copy from current state" (57fbb37)

61 commits, 2026-11-03 → 2026-11-05. About 230 files changed.

## 1. Authentication and passwords
- **Passwords hashed with bcrypt** (cost 12), peppered with `NEXTAUTH_SECRET`, replacing the plain unsalted SHA-256 (`src/lib/crypt.ts`: `hashPassword`, `verifyPassword`, `isBcryptHash`).
- **Login checks the password directly** in NextAuth's `authorize()`. The public `/api/auth/login` route is deleted.
- **Lockout** after 5 failed logins within 15 minutes, per user ID (`LOGIN_MAX_FAILURES`, `LOGIN_LOCK_MINUTES` in `src/lib/consts.ts`), based on the `LOG` table.
- **Failed and blocked logins** are written to `LOG` ("Login failed", "Login blocked: user id locked"). The reason ("user not found", "not a bcrypt hash", "wrong password", "invalid input") goes to the server log only. The browser only ever sees "Invalid credentials !", or "Login unavailable…" when the database is unreachable.
- **Admin › "Hash mot de passe"** page (role `dbo.USER_.UPDATE_PSWD`): generates a bcrypt hash for a password, display only.
- **Login form:** show/hide password button, `autocomplete` hints, and a full page load after login, so browsers offer to save the credentials.
- **NextAuth Prisma adapter removed** (not used with Credentials + JWT).

## 2. Sessions
- **Database session check** on every page and API call (`checkSession()` in `src/lib/auth-lib.ts`), used by `proxy.ts` and the API routes. The open `/api/session` route is removed.
- **Fixed lifetime:** 1 day after login (`SESSION_MAX_AGE_HOURS`, set in `.env`), whatever the activity.
- **Bound to the browser and IP address:** a change of either one ends the session and writes a `LOG` entry ("Session revoked: …"). The client IP is the last entry of `X-Forwarded-For`, which is right with no proxy or one reverse proxy (`src/lib/client-info.ts`).
- **Only a SHA-256 of the session ID** is stored in `SESSION.SESSION_TOKEN`. The clear ID only exists in the encrypted cookie.
- **Profile › "Sessions" tab:** your active sessions, terminate one, or "Terminer les autres sessions".
- **Admin › "Sessions actives"** (role `dbo.SESSION.ADMIN`): all users' sessions, terminate any of them.
- Expired sessions are deleted at each login.

## 3. Authorisation (roles)
- **Every protected API route checks its role on the server:** `<TABLE>.LIST`, `.SHOW`, `.ADD`, `.UPDATE`, `.DELETE`. `sp/exec` checks `<PROC>.EXEC`; `sf/exec` only needs a login.
- **`user/*` routes** use the session's user ID and return 403 for another user. They never return `psw_hash`.
- **`maj-prix-detail` and `sp/exec` changed from GET to POST** (`sp/exec` takes a JSON body `{ spName, params }`), so a link on another site can no longer trigger them.
- **The sidebar and the menu search** show only the menus the user has the role for.

## 4. Error handling
- **Session ended:** API calls from an open page send the browser to the login page (`src/lib/apiFetch.ts`).
- **Notifications:** field checks, linked-record loads, export and print now show one instead of failing silently.
- **Error responses** contain only the database message, or else the error's own message (`src/lib/errorMessage.ts`).
- **One `pathname` variable** in each API route, used in all its messages.

## 5. Logging
- **`/api/protected/remote-log` removed:** API routes write audit rows straight to `LOG` with `dbLog()` (`src/lib/dbLog.ts`), with the user ID taken from the session.
- **`console.*` calls** replaced with `consoleDebug` / `consoleWarn` (dev mode only).

## 6. Bug fixes
- **Child-line DELETE** deleted by the parent ID instead of the line ID (6 routes).
- **Endless notifications** when the "Màj prix" stored procedure fails.
- **About 40 components** created inside other components (lists reloading and typed input lost on every re-render), plus the layout's styled components.
- **Server crash on page refresh** (`sessionStorage is not defined`) and the hydration mismatch in `AuthContext`.
- **Header search:** hooks called conditionally ("Rendered more hooks…").
- **Shared `Empty_*` objects** modified by the child pages.
- **Public pages** (`/`, `/about`, `/error`) no longer redirect to `/error` without a login.
- **Exact-match filters** (`{ value, exactFilter: true }` in `Filter<T>`) for parent and screen-set filters (`masterFilter`, `permanentFilter`). For example, rubric `TVA` no longer shows `TVA2`'s lines.
- **In-memory lists** filter on the values they display.

## 7. Code quality and dependencies
- **`'use server'`** removed from 86 files. The About page reads versions on the server.
- **ESLint** pinned to 9, so the linter works again. 88 unused variables and 64 `Number`/`String` types fixed.
- **`npm audit fix`:** Next 16.4.5, next-auth 4.24.15, Prisma 7.10.1. Vulnerabilities went from 39 to 16, with no critical ones left (`xlsx` remains: no fix on npm).
- **Packages:** `bcryptjs` added, `@next-auth/prisma-adapter` removed.

## 8. Since the first summary (2026-11-23 → 2026-11-26)
About 40 commits, 105 files changed.

### Authorisation
- **Super user:** `USER_.SUPER_USER = 'O'` passes every role check without `USER_ROLE` rows, on the server (`has_User_Role`, used by `checkRole`, `sp/exec`, `sp/param`) and in the screens (`hasRole` / `hasAnyRole`). Session checks and the own-data checks of `user/*` still apply. Only settable in SQL (see the checklist).
- **Child tabs** (sortie lignes / détails, retour, règlement, versement lignes, paramètre lignes) are shown only with the child table's `.LIST` role, instead of sending the user to the error page.

### Lists
- **Status bar** above the pagination: current sort, column filters (`=` for exact ones), quick search and the screen's fixed filter ("Filtre fixe"). Display only, bold. Compact format (SaidT): sort as `Montant ↑`, values in brackets (`Client : [ C1 ]`), blank when there is none.
- **Default sort:** `initialSort` on `GenericListPage` / `GenericMemListPage`, set on every server list from its `*_DEFAULT_SORT`, and on the profile and admin session lists (newest first) and profile roles (`role_id`). Lists filled by stored procedures keep the procedure's order.
- **Date pièce initial filter:** sorties, retours, règlements and versements start with `date_piece >=` the 1st of last month (`firstDayOfMonthOffset(-1)` in `date-utils`), as `initialFilter` unless the caller passes one. The date column's filter shows it and the user can change or clear it there.
- **Filter operators** in every list, server and in-memory: `=`, `<>`, `>=`, `<=`, `>`, `<` for dates (by day, DD/MM/YYYY), numbers and text; no operator keeps the default (text contains, number equals, date that day). In text, `%` is a wildcard: `AB%` starts with, `%AB` ends with, `%AB%` contains. `exactFilter` values are matched as they are. Shared parser: `src/lib/filterOperator.ts`.
- **Saved filters:** GLOBAL filters (set by admins in SQL, or saved from the app then changed to `TYPE = 'GLOBAL'`) are now loaded for every user; they never loaded before. They can't be overwritten or deleted from the app (save refused, `DELETE` answers 403). Saving a new filter now returns it (the insert was not awaited).

### Forms
- **`BasicTextField` kept the `slotProps` it was given:** the lock, clear, pick-list and follow icons were never shown in forms; now they are.
- **`MuiDatePicker`** (date only, stored at 00:00 UTC) replaces `MuiDateTimePicker` on the DD/MM/YYYY fields. New records start with today's date (`todayUtc()`) instead of the time the page was loaded.
- **Reference fields:** double-click opens the pick-list (create and edit modes); the dialog's close icon now closes it.
- **Hash page:** show/hide password icon, "Copier" button next to "Générer".
- **Tooltips** show on disabled toolbar buttons (`TipButton` wraps the button in a `span`), with no MUI warning.

### Période
- **Statistics crash fixed** (`date.getDate is not a function`): the period's dates arrive from JSON as strings and are now converted to `Date`.
- **When the period can't be read**, it defaults to the current month and the error is shown; the screens now apply those dates.

### Reports
- **Master/detail prints** for règlements, retours and paramètres (SaidT).
- **`accessorFn` columns** are formatted in PDFs like on screen (dates as DD/MM/YYYY, numbers with their decimals), e.g. the règlement date in the versement print.
- **React "key" warning** fixed when printing a record (`ReportDetail`).

### Other (SaidT)
- **Line pages:** the règlement line loads its règlement from the page address; effects of the règlement, versement and article coefficient pages depend on the field they use instead of the whole record (no reload loops); some column widths adjusted; dialog text has a margin.
- Dashboard counts of sorties and retours (all and non validés) moved to Prisma queries; period start/end dates corrected.
- `localLog` calls the API with a relative URL (no server address).
- "Throw error" test button removed from the home page; `consoleInfo` calls removed.

### Documentation
- **`RAPPORT_TECHNIQUE.docx`:** technical report (packages, structure, features, authentication, security, lists, forms, master/detail, reports, database and logging, known limits), updated with the changes above. It is the only copy, edited in Word; `CLAUDE.md` says to edit it in place.

## 9. Since production 019a1b4 (2026-11-26 → 2026-12-01), deployed with 9892e06
35 commits, 171 files changed (much of it the telemetry packages in `package-lock.json`).

### Lists
- **State kept for the browser tab:** every change of a list's state (page, page size, sort, column filters, quick search) is saved in `sessionStorage`, keyed by user, table (title for in-memory lists) and page path, so a child list keeps one state per parent record. A list displayed again starts from that state; if there is none, from the saved context (`localStorage`); then from its `initialFilter` / defaults. Pick-lists neither save nor restore.
- **Server lists starting from defaults open on their last page** (the first answer gives the total, then the last page is loaded). Restored states keep their page. **In-memory lists always open on page 1.**
- **"Supprimer contexte"** in the list options menu (SaidT) deletes the list's saved context (`localStorage`) and its state for the browser tab (`sessionStorage`). The tab states are kept after logout; this is the way to start a list again from its defaults. Without a saved context it says "Aucun contexte sauvegardé".
- **Pesées** start with `date_1 >=` the 1st of last month, like the other lists with a date pièce (SaidT).

### Numbers
- **SQL decimals arrive as numbers:** a Prisma client extension (`src/lib/prisma.ts`) turns every `Decimal` in query results (model and raw queries) into a JavaScript number. They used to reach the browser as strings (`"12.50"`).
- **Formatting by type:** lists, PDFs, Excel exports and in-memory filters treat a value as a number only when `typeof value === "number"`. A string made of digits (a code such as `"00123"`) stays a string: no number formatting, left-aligned, text in Excel.

### Reports
- **`meta.printed` and `meta.printWidth`** are required on every column (`Column<T>`): `printed: false` leaves a column out of PDFs (child ids, the Actions column), `printWidth` is its width on paper. The print widths were then adjusted per column (SaidT).
- **Thin lines** under the title, above and under the column headers and above the footer (the old borders were never drawn). Empty values print blank instead of "undefined".
- **Child lists in record prints** (sortie lignes / détails, sortie simple, retour, règlement, versement, paramètre) are loaded and printed only when the user has the child's `.LIST` role: the screen passes `hasLigneRole` / `hasDetailRole` to the print function (SaidT's pattern, `data, hasLigneRole, userId?`).

### Login, sessions, security
- **Password change in the profile** (new "Mot de passe" tab): current, new and confirmation (at least 6 characters, different from the current one). The server checks the current password (a wrong one counts toward the login lockout), saves the bcrypt hash, ends **all** the user's sessions and logs it (`Password changed`); the browser signs out and goes to `/auth/login?error=PasswordChanged`.
- **Idle pages go to the login page when the session ends:** `SessionWatcher` (in `app.tsx`) at the session's end time, and every `SESSION_CHECK_INTERVAL_SECONDS` / when the tab becomes visible through `GET /api/protected/session-check` (sessions ended early). Only on protected pages; `callbackUrl` brings the user back to the page.
- **Super user badge** in Profile › Utilisateur when `USER_.SUPER_USER = 'O'`.
- **"Terminer les autres sessions"** counts only sessions that were still active (expired rows are deleted too).
- **Fixes:**
  - the login form overwrote the typed password with the `.env` pre-fill on a re-render (first click "wrong password", second click fine);
  - a check loop on `session-check` (a `NaN` interval when the variable was missing, seconds used as milliseconds);
  - a redirect loop on the login page with a dead session cookie: the login page now signs out such a cookie, `AuthProvider` doesn't load user data on `/auth` pages, and `apiFetch` never redirects the login page to itself;
  - a loop after logout: that sign-out also hit the session of a login made on the same page (its address still had `?error=…`), so the user was sent back to the login page. The cookie is now checked once, when the page opens.

### Settings in `.env`
- **Server** (`src/lib/authSettings.ts`, read at start): `SESSION_MAX_AGE_HOURS` (24), `LOGIN_MAX_FAILURES` (5), `LOGIN_LOCK_MINUTES` (15).
- **Browser** (`src/lib/consts.ts`, written into the app at build): `NEXT_PUBLIC_FILTER_DEBOUNCE_MS` (500), `NEXT_PUBLIC_SESSION_CHECK_INTERVAL_SECONDS` (60).
- A missing or invalid value uses the default. Each constant has the name of its variable, with its unit (`SESSION_MAX_AGE_HOURS`, `FILTER_DEBOUNCE_MS`, `SESSION_CHECK_INTERVAL_SECONDS`…), converted where it is used. `.env.example` lists them.

### Code quality
- **`zod` declared in `package.json`:** it was only installed through an ESLint plugin (a dev dependency), so a production install without dev dependencies would have left it out.
- **Lint errors 500 → 319:** `catch (err: unknown)` in 158 places; the shared core (`types.ts`, `lib.ts`, `localData.ts`, `html.ts`) without `any` (`T extends object`, generic `getResponseData<T>`).
- **Fix:** `trimStrings` and `emptyStringsToNull` turned dates into `{}` (they walked into `Date` objects); they now only walk into plain objects and arrays.

### Telemetry (SaidT)
- **OpenTelemetry** for the Node server (`src/lib/telemetry`): request traces and the `http.server.request.duration` metric per route, SQL Server calls (tedious), Node runtime metrics, a health gauge, and the user id on request spans (`checkRole` registers it). Nothing is exported without `OTEL_EXPORTER_OTLP_ENDPOINT`.
- **JSON logs:** with `LOG_FORMAT=json`, the server log (`logInfo`, `logWarn`, `logError`) writes one JSON line per entry on stdout, with the error in `err`, instead of the log files.

### Other (SaidT)
- **`Dockerfile`** (multi-stage build on the team's Node 24 image) and `allowScripts` in `package.json` (Prisma, protobufjs, unrs-resolver install scripts).

## 10. Deployed with 2be7d8f (2026-12-01)
3 commits after 9892e06 (and the docs commit 10fbcc8).

### Filters
- **Expressions in column filters** (`src/lib/filterOperator.ts`, `parseFilterExpression`): terms joined by `|` (or) and `&` (and), grouped with parentheses; `&` binds tighter than `|`, as AND before OR in SQL. Each term keeps the operators (`=`, `<>`, `>=`, `<=`, `>`, `<`, `%` like) and `<>X%` is "not like". `\|`, `\&`, `\(`, `\)`, `\\` stand for the character itself. Examples:
  - `=CM | =KM | COUR%`: one of these;
  - `>=01/10/2026 & <=31/10/2026`: between two dates;
  - `(C0% | COUR%) & <>COUR100`: grouping.
- **OR between columns:** a filter can hold `"$or"`, a list of filters with OR between them (each one AND of its columns): `{"$or":[{"code":"=CM"},{"designation":"%longueur%"}]}`. A saved filter written as a list (`[{…},{…}]`) is read as `"$or"`. The status bar shows the alternatives as `( … ) OU ( … )`.
- Server lists (Prisma `where` with `OR` / `AND` / `NOT`, no raw SQL) and in-memory lists share the parser. A value without `|`, `&` or a leading `(` works as before; "Sac (25 kg)" and "(25 kg) sac" stay plain text. A saved filter whose text really contains `|` or `&` must now escape it (`Sable \& gravier`).
- The quick search is unchanged: plain "contains" on all fields.
- **Saved filters keep only the fields with a value** (`filledFilter`): the save dialog shows the cleaned filter, and saving with no filled field shows a warning instead of saving an empty filter. Older saved filters with empty fields still load.

### Lists (SaidT)
- **Child lists no longer show the id column** (sortie lignes / détails, retour, règlement and versement lignes, user roles).

## 11. Since production 2be7d8f (2026-12-01 → 2026-12-02), deployed with ec9868a
7 commits after 2be7d8f (and the docs commits f27ccd2, ec9868a).

### Errors
- **Every failed `await` is caught and shown.** A scan of all `await`s, unawaited promises and `catch` blocks found these gaps, now fixed:
  - **API routes (61 files):** the role check (`checkRole`) and `await params` ran before the handler's `try`; a database or session failure gave an empty 500 (the browser showed "Unexpected end of JSON input") and was not logged by `logError`. They are now inside the `try`, which answers `{ error }` and logs it. Child list routes name the route argument `routeParams` (the list settings keep `params`).
  - **List fetch helpers** (`fetchData`, `fetchAllData`, stored procedures, scalar functions) keep the API's status (they always answered 200); a non-JSON answer (an error page) becomes `{ error: "<status> <text>" }`.
  - **Record prints with child lists** read them with `getResponseData`: an API error stops the print with its message instead of "Cannot read properties of undefined".
  - **Sortie "Impression simple"** had no `try/catch`: its errors now show.
  - **In-memory tables** show filter, sort and paging errors instead of an empty list.
  - **Profile › Rôles and the user / roles load** (`AuthContext`) throw the real message instead of rejecting with `null`.
- **`ReferenceField`** no longer passes `onClear`, `mode` and `maxWidth` to MUI's TextField (React warned "Unknown event handler property `onClear`" when the tab became active again). `maxWidth` now sizes the pick-list dialog.

### Logout and login
- **Logout went to `http://localhost:3000/auth/login` in production.** `signOut({ callbackUrl, redirect: true })` lets NextAuth build the address from `NEXTAUTH_URL`, which falls back to localhost when it is not set. `signOutTo()` (`src/lib/signOutTo.ts`) ends the session without a redirect, then goes to the relative login path; used by every logout (header, profile, password change, ending one's own session).
- **The header's Login entry** goes to `/auth/login?callbackUrl=<current page>` itself (`signIn()` had the same problem).
- **The login form** only returns to a `callbackUrl` on this site; anything else gives `/`.

### Lists and sorties (SaidT)
- **Show and Edit buttons in lists** appear only with the table's `.SHOW` / `.UPDATE` role (`GenericListPage`).
- **`hasLigneRole`** declared before its first use in `Sortie_Dechet_Show.tsx`.
- **A pesée can be used by one sortie line only:** unique index `IDX_SORTIE_DECHET_LIGNE_PESEE_NUMERO` on `SORTIE_DECHET_LIGNE (PESEE_NUMERO) WHERE PESEE_NUMERO IS NOT NULL` (`sql/Tables.sql`). Already applied in production.

## 12. Since production ec9868a (2026-12-02 → 2026-12-10), deployed with 39da50a

### Excel export
- **Styled sheets** (`src/lib/excel.ts`, with `exceljs`, loaded on the first export only): header row bold, centred, light blue background (`DDEBF7`); a thin grey border on every cell, empty ones included; numbers right-aligned.
- **Numbers by type:** columns with `meta.decimals` are written as numbers with a `#,##0.00`-style format (they were formatted text), so Excel can sum and sort them; other numbers (ids, quantities) keep the General format. Codes made of digits stay text. Dates stay DD/MM/YYYY text.
- **Column widths** follow the screen widths.
- **`xlsx` removed** from `package.json` (SaidT; nothing used it any more). **`exceljs` 4.4.0 replaces `xlsx-js-style`** (unmaintained since 2022, built on SheetJS 0.18.5 and its known vulnerabilities). Same sheet: styles, number formats, widths. `exportToExcel` is now async (the two list pages await it). npm audit reports 8 findings in exceljs's own dependencies (`unzipper`, `archiver` / `glob`, an old `uuid`): they serve its Node.js file reading and writing, not the browser build the app uses.

### Dashboard (SaidT)
- **The current période** (`fetchPeriode`) is shown above the cards ("Période du … au …"); a loading error shows as a notification.
- `Loading` renamed `LoadingCircle` (`src/components/ui/LoadingCircle.tsx`).

### Record navigation
- **First / Previous / Next / Last on every show page** (Browse mode), through the list the record was opened from, with its sort, column filters, quick search and fixed filter: articles, article coefficients, clients, client opening balances, supplier shipments, parameters and their lines, periods, weighings, payments, returns, deposits and their lines, sorties and their lines and details, units and unit conversions.
- **Sky-blue buttons** (`NAV_BUTTON_COLOR`, `#0EA5E9`, `ActionButtons.tsx`). On the first record, First and Previous are disabled; on the last one, Next and Last. The page asks `?nav=neighbours` (`{ prev, next }`) when the record is shown and on Refresh.
- **From the current record, on the server:** the page sends the list's state to the record's own route, `GET <api>/<id>?nav=first|prev|next|last`, which answers `{ id }`; the page then shows it (`router.replace`, so Back returns to the list; ids go through `idToUrl`, see Ids in addresses). The server reads the current record's id and sort value and finds the next one with one Prisma query, so records added, changed or deleted meanwhile are taken into account. At either end: "Premier" / "Dernier enregistrement".
- **Shared code:** `navigate()` (`src/lib/prismaUtils.ts`), `httpNav()` (`src/types/http.ts`), the `NavRequest` / `NavResult` types (`src/lib/types.ts`). Each table has a `nav_<Entity>` function in `db-data` and the `httpNav` call in its record route. `GenericShowPage` always shows the buttons (no prop).
- **Lines stay in their parent:** child record routes add the parent's master filter from the address (`<entity>MasterFilter`, in `src/types/<entity>.ts`), never from the browser. The child list routes use the same helper.
- **Stable order:** every list sorts on its id after the chosen column (`idField` of `tableStateToPrismaQuery`), so equal values (same date) keep the same order in the list and in the navigation.
- Quick-search columns moved from the list routes to constants (`<ENTITY>_QUICK_SEARCH_COLUMNS` in `src/types/<entity>.ts`), shared by the list and record routes.
- **Codes with trailing spaces** (for example `'AMIRI          '` in a `varchar`): the current record is read with `findFirst`, not `findUnique`. Prisma groups `findUnique` calls made together (`?nav=neighbours` asks for both neighbours at once) and matches the rows by an exact JavaScript comparison, which the spaces broke: both neighbours came back null. SQL ignores trailing spaces, so the order and filters are unchanged.

### Fixed filters
- **`permanentFilter` is part of `TableState`**, sent apart from the column filters (`fetchData`, `httpListParams`) and applied by the server with AND (`tableStateToPrismaQuery`). It was merged into the user's filters before, so on the same column it replaced what the user typed; now the user narrows inside it. `fetchAllData` (print, export) and `addTableStateFilter` keep it.
- The list saves it with its tab state, for the record navigation; the list itself always sends the screen's own value.

### Stored-procedure lists
- **Refresh works** in the stored-procedure dialogs: `GenericMemListPage` takes only `fetchAllData` (`allData` removed) and calls the caller's latest one; Refresh and the first display both load through it.
- **Vérifier** no longer runs a procedure with the previous one's parameters ("Procedure … has no parameters and arguments were supplied"): parameters and columns are kept with their procedure's name.
- **Corriger** runs the procedure once with `MAJ = 'O'`, then reloads the list (three overlapping calls before).
- In-memory lists no longer reset their sort and search when the screen redraws.

### Clients (SaidT)
- **Tarif à date** in the client page's options menu (client GUESSOUSS, role `dbo.TARIF_DECHET_A_DATE.EXEC`): asks for a date and runs `TARIF_DECHET_A_DATE` (`ClientCode`, `DateTarif`). DH icon (`src/components/ui/icons.tsx`).

### SQL (SaidT)
- `sql/Triggers.sql` and `sql/Stored Procs.sql` track the triggers and procedures. Triggers only call procedures (local fast-forward cursors); procedures start with `set nocount on` and raise errors with `throw` (which stops the statement and rolls back the trigger's transaction, unlike `raiserror`).
- **`d_DateDeb` / `d_DateFin`** no longer build dates as `dd/mm/yyyy` text: the app's connection runs in `us_english` / `mdy` (driver defaults), where they gave "out-of-range value" (day > 12) or a wrong date (day ≤ 12). They are now `cast(cast(@Date as date) as datetime)` and the same day at 23:59:59.

### Ids in addresses
- **Encoded, decoded once, trailing spaces trimmed** (`src/lib/urlId.ts`): `idToUrl(id)` removes trailing spaces (SQL Server returns padded codes such as `'AMIRI          '` but ignores the spaces when comparing), then encodes (`HVU0-75W/C` → `HVU0-75W%2FC`); `idFromUrl` decodes. Pages read their ids with `useUrlParams()` (`src/lib/useUrlParams.ts`): `useParams()` leaves them encoded, while the API routes get them decoded by Next.js.
- `idToUrl` is used wherever an id goes into an address: `src/fetch/*`, the child pages' `apiUrl`, prints, `GenericShowPage` (read, save, delete, navigation, address after a creation), list show / edit links, "last viewed", and the links to related records.
- **Navigation:** the current record is read with `findFirst`, not `findUnique`. Prisma groups `findUnique` calls made together (`?nav=neighbours`) and matches the rows by an exact JavaScript comparison, which trailing spaces broke.

### Logging
- **Two logs, named apart:** *log DB* is the `LOG` table (audit: `dbLog`, `src/app/db-data/log.ts`, `src/types/log-db.ts`, `/api/protected/log-db`); *log file* is the winston files (`src/lib/serverFileLog.ts`, `src/components/logger/clientFileLog.ts`, `src/lib/logFiles.ts`, `src/types/log-file.ts`, `/api/protected/log-file`). `LogLevel` (`src/types/log-level.ts`) is shared: the file level and the `LOG.SEVERITE` value. The console helpers (`consoleInfo`, `consoleError`…) are in `src/lib/consoleLog.ts`.
- **`serverFileLog`** (`src/lib/serverFileLog.ts`, the former `serverLocalLog`) for API routes: writes the line with `logLevel` directly. Routes called the log route with `fetch` before: a relative address fails on the server, and a call from the server with the user's cookie comes from another IP and user agent, so the session check revoked the session. The `POST` of `/api/protected/log-file` uses it too.
- **`clientFileLog`** (the former `localLog` / `clientLocalLog`) for browser code only: `fetch('/api/protected/log-file')` (`POST`; the former `/api/protected/log` route is removed).
- Lines read `Sortie_Dechet_Ligne deleted | context={"id":4724}` (context as JSON): no trailing `": "` when there is no error (`logLevel`), and numeric ids logged as numbers on delete, as on create.
- Checked: no server logger reaches browser code, no browser logger or `apiFetch` reaches server code, and no API route calls an API route.
- **Admin › "Log (DB)"** (roles `dbo.LOG.LIST`, `dbo.LOG.SHOW`): list of the `LOG` table, from the first day of the previous month by default, and the show page of one entry, with record navigation.
- **Admin › "Log (fichiers)"** (role `LOG_FILE`): pick a day in the list (days that have a winston file, newest first), then **Voir** shows that day's log in console colours (dark background, grey timestamp, level in colour: info green, debug purple, warn yellow, error red; context in teal). A day split over several files (`client-YYYY-MM-DD.log`, `.log.1`…) is shown in order; above 5 MB, only the end of the day. Files read by `src/lib/logFiles.ts` (`/api/protected/log-file`, `/api/protected/log-file/<date>`), which also gives winston its folder and file name. With `LOG_FORMAT=json` (the cluster), winston writes no file, so the list is empty there; each server or pod only sees its own files.


## 13. Since 22e3f2c (2026-12-18 → 2026-12-22), deployed with 39da50a

### Profile: current and previous login
- **Profile › Utilisateur** shows **Current login** (this session's login) and **Previous login** (the one before it, "Aucune" the first time), instead of "Last connected".
- Both come from the `LOG` table's "User logged in" rows: the `jwt` callback (`src/lib/auth.ts`) reads the previous row at login, before the `signIn` event writes the new one, and keeps both times in the token (`loginAt`, `previousLoginAt`). Each session shows its own login, even after a later login on another device.
- **`USER_.LAST_CONNECT` removed** from the schema, `sql/Tables.sql`, `dbLogin` and the session; `updateUserLastConnected` deleted. Sessions opened before the deploy show a blank "Current login" until the next login.
- `auth.prisma`: `super_user` and `Session` lost their `@map` / `@@map`; SQL Server names are case-insensitive (database collation), so `SUPER_USER` and `SESSION` still match.

### Menu
- **Drill-down sidebar:** the menu groups (Base, Mouvements, Finance, Paramètres, Admin) are level-1 entries; a sub-menu (›) opens its own level, the first row (‹) goes back up, at any depth. The level shown is kept in `sessionStorage` (`sidebar/menuPath.ts`), so the panel reopens on it. `NavCollapse.tsx` removed.
- **Page search** (header): also on phones (after the back button), matches the page name as well as its address, searches pages at any menu depth, and closes after a pick.

### Documentation
- `Features.docx`: every feature, for non-developer users.
- `RAPPORT_TECHNIQUE.docx`: log renames (log DB / log file), login events without `LAST_CONNECT`.

---

## 14. Since production 39da50a (2026-12-22 → 2026-12-31), not deployed yet

### Login: Auth.js 5 and Microsoft Entra ID
- **Auth.js 5** (`next-auth` 4.24 → 5.0.0-beta.32): `NextAuth(authConfig)` in `src/lib/auth.ts` exports `handlers`, `auth`, `signIn`, `signOut`; `auth()` replaces `getServerSession` (layout, `auth-lib.ts`, `dbLog.ts`); the route is `export const { GET, POST } = handlers`. `trustHost: true`; the secret stays `NEXTAUTH_SECRET` (the password hashes are peppered with it). Cookies are now `authjs.*` (`__Secure-authjs.session-token` over HTTPS); `proxy.ts` clears them and the old `next-auth.*` ones. A refused password login sends only a code (`LoginRefused`: `invalid`, `unavailable`, `locked:<minutes>`), turned into the message by `LoginForm`.
- **Microsoft Entra ID login** (provider `microsoft-entra-id`): "Se connecter avec Microsoft" on the login page when `AUTH_MICROSOFT_ENTRA_ID_ID`, `AUTH_MICROSOFT_ENTRA_ID_SECRET` and `AUTH_MICROSOFT_ENTRA_ID_ISSUER` are set. The `signIn` callback accepts the account only if it is in the issuer's tenant and a `USER_` row has its UPN as `EMAIL` (`dbEntraLogin()` in `src/app/db-data/auth.ts`); `user.id` becomes `USER_.ID`, so session row, `LOG`, roles and previous login work as before. Refusals: "Login failed" in `LOG`, `/auth/login?error=EntraNotAllowed` or `EntraUnavailable`. No Graph photo (scope `openid profile email`). The "Mot de passe" tab of the profile is hidden after a Microsoft login.
- **`LOGIN_PASSWORD_ENABLED`** (server, default `false`): the user id / password login (Credentials provider) exists only when `true`. The login page shows the methods the server offers (`getProviders()`), or "Aucune méthode de connexion n'est configurée sur le serveur." with an error in the server log.
- **New passwords** (profile, Hash mot de passe): 8 characters or more with an uppercase letter, a lowercase letter, a digit and a symbol (`NEW_PASSWORD_CHECKS`, `new_Password_Schema` in `src/types/credentials.ts`), shown as a checklist under the field. Login itself still accepts the old ones.
- **No debug logger:** Auth.js calls a custom `logger.debug` even without `debug: true`, and its details printed the login request body with the password. Removed; `logger.error` / `logger.warn` stay.
- **`npm run dev:https`** (`next dev --webpack --experimental-https`, SaidT): HTTPS on a development PC, needed by Microsoft login; set `NEXTAUTH_URL=https://localhost:3000`. The `certificates` folder is not committed.

### Column filters
- **Wildcard `*`** as well as `%` in text.
- **`OR`, `AND`, `NOT`** as whole words, upper or lower case (`|`, `&`, `!` still work); `NOT` (or `!`) before a term or a parenthesised group; `AND` before `OR`, as in SQL. A real `OR`, `|`, `&` or `!` is written `\OR`, `\|`, `\&`, `\!`. Examples: `=CM or =KM or COUR%`, `NOT (C0% OR COUR%)`. Same parser for server and in-memory lists (`src/lib/filterOperator.ts`).

### Phone interface
- **Lists as cards:** below the `md` breakpoint, one card per row with one "Label: value" line per field (labels grey, values left-aligned); the key field in bold, or, when the key isn't on the card, the field(s) unique in the list (`meta.isUniqueKey`, from the Prisma `@@unique` indexes). Each list has its card fields (`*_Mobile_Columns`, `pickColumns()` in `src/lib/columns.ts`); stored-procedure lists show every result column.
- **`ReactCardList` / `ReactCardMemList`:** same props as `ReactTable` / `ReactMemTable` (server and in-memory lists); sort, filters and pagination on the card's fields. In-memory lists have "Aller à la page" and "Lignes par page" in their ☰ menu, as server lists.
- **Dashboard:** "Dix dernières sorties" shown as cards on phones.
- **Buttons:** same look and colours as on desktop, round (40 px) on phones; the ☰ menu entries in the colour of their desktop button. The record page toolbar is at the top of the page, like the list toolbar.
- **Dialogs** full screen on phones, with a smaller title; **tabs** scroll sideways; **number fields** open the numeric keyboard and turn a typed comma into a dot.
- **Notifications** at the bottom of the screen, full width, solid colour with black or white text (`AlertManager.tsx`).
- **Home page:** a portrait image on phones (`public/images/cables-mobile.png`, 540 × 720), no sideways scroll.
- **Settings** ("Paramètres d'affichage") in the user menu; the floating button and the phone's right menu are removed (SaidT).
- **Cards** keep 16 px of padding on phones.

### Keyboard (desktop)
- **Shortcuts** (`src/lib/useShortcuts.tsx`). Lists: Ctrl+R refresh, Ctrl+E export, Ctrl+P print, Ctrl+I add. Record pages: Ctrl+← / ← / → / Ctrl+→ first / previous / next / last, Ctrl+I add, Ctrl+E edit, Ctrl+Suppr delete, Ctrl+P print, Ctrl+R refresh; while editing, Entrée saves and Échap cancels. Each key only when its button is shown; off in dialogs, pick-lists and the lists of a record's tabs.
- **Tooltips** show the key ("Rafraîchir (Ctrl+R)"), only where it works.

### Lists: saved context in the database (SaidT)
- **"Enregistrer / Charger / Supprimer contexte" and "Last accessed"** are kept in `USER_TABLE_PARAM` (one row per user and table) instead of the browser's `localStorage`: the user finds them on any computer or browser. New route `GET / PUT / DELETE /api/protected/user/[id]/table-param/[tableName]` (only the session user's own rows), data module `src/app/db-data/user-table-param.ts`, client functions in `src/services/userSettingsService.ts`.
- Columns: `SORT` (JSON), `FILTER` (JSON `{ filter, quickSearch }`), `PAGE_SIZE`, `PAGE_NUMBER`, and `LAST_ACCESSED_ID` (renamed from `TABLE_ID`), written each time a record page is opened. "Supprimer contexte" clears the context and keeps the last accessed id.
- A list with no state for its browser tab (new tab, other computer) reads the saved context before its first fetch, so it loads once, directly with the context. The state of each browser tab stays in `sessionStorage`, read first.
- Contexts saved in the browsers before the deploy are not carried over: users save them once again.

### Forms
- **Unsaved changes:** leaving a record page being edited (app links, Annuler / Échap, closing or reloading the tab) asks "Des modifications ne sont pas enregistrées. Les abandonner ?" (`GenericShowPage.tsx`). The browser's Back button asks too: while the form has unsaved changes, the page adds a history entry with the same address, and Back only removes it and asks (Annuler keeps the form, OK goes back) (`src/lib/useUnsavedChangesGuard.ts`).
- **Fields:** every text field and drop-down goes through `MuiTextField` / `MuiNumberField` / `MuiSelect`; new `MuiPasswordInput` (show / hide eye) for the login page. `CustomTextField` and `CustomSelect` removed.
- **Login page:** labels above the fields; no coloured background on fields filled in by the browser (theme).
- **Record navigation:** fixed "Argument `raison_sociale` is missing" when the list is sorted on a required column (`prismaUtils.ts`: no `IS NULL` branch on a required column).

### Sessions
- **Browser / IP binding kept:** it was removed during this period (9ad70b4) and restored (b027335), so it works as in production: `SESSION.USER_AGENT` and `SESSION.IP_ADDRESS` are stored at login, and a request from another browser or IP address deletes the row, writes "Session revoked: … changed" to `LOG` and shows "Session closed: used from another browser or network !" (`SessionClientChanged`). The client IP is the last `X-Forwarded-For` entry (`src/lib/client-info.ts`). Profil › Sessions and Admin › Sessions actives show the "Navigateur" and "Adresse IP" columns. **Don't drop the columns.**

### Other
- **Internationalisation removed** (i18next, react-i18next, language files and selector; `<html lang="fr">`) (SaidT).
- **Colours:** MUI 9 ignores colours given as a direct prop (`color="text.secondary"`): set with `sx`.
- `.gitignore`: Office lock files (`~$*`).

### Documentation
- `Features.docx`, `RAPPORT_TECHNIQUE.docx`: phone interface, keyboard shortcuts, unsaved changes, saved context in the database.
- `RAPPORT_TECHNIQUE.docx`: Auth.js 5, Microsoft login, `LOGIN_PASSWORD_ENABLED`, binding restored, HTTPS, new password rule, filter keywords. `Features.docx`: SaidT's own updates.

---

## Production checklist

### Database
1. Widen the password column:
   ```sql
   ALTER TABLE dbo.USER_ ALTER COLUMN PSW_HASH nvarchar(255) NULL;
   ```
2. Session table: rename the columns and add the indexes:
   ```sql
   EXEC sp_rename 'dbo.Session.sessionToken', 'SESSION_TOKEN', 'COLUMN';
   EXEC sp_rename 'dbo.Session.userId', 'USER_ID', 'COLUMN';
   CREATE INDEX IDX_SESSION_USER_ID ON dbo.SESSION (USER_ID);
   CREATE INDEX IDX_SESSION_EXPIRES ON dbo.SESSION (EXPIRES);
   DELETE FROM dbo.SESSION;   -- old rows hold clear session ids
   ```
   Check them against what was actually run in dev: `src/prisma/schema/auth.prisma` must match the real column names (see `sql/Tables.sql`).
3. Add the super user flag (`'O'` = passes every role check, `'N'` = normal user):
   ```sql
   ALTER TABLE dbo.USER_ ADD SUPER_USER char(1) NOT NULL DEFAULT 'N';
   UPDATE dbo.USER_ SET SUPER_USER = 'O' WHERE ID = 'XXX';   -- the super users
   ```
4. Add the new roles and assign them in `User_Role`: `DBO.USER_.UPDATE_PSWD`, `DBO.SESSION.ADMIN`, `DBO.LOG.LIST`, `DBO.LOG.SHOW`, `LOG_FILE`.
5. **Procedures and functions changed since ec9868a:** `TARIF_DECHET_A_DATE` (new), `d_DateDeb` / `d_DateFin` (fixed), and the triggers / procedures of `sql/Triggers.sql` and `sql/Stored Procs.sql` (`set nocount on`, `throw`). Add the role `dbo.TARIF_DECHET_A_DATE.EXEC` and give it to the users who need it.
6. **Check that every user has the `.LIST`, `.SHOW`, `.ADD`, `.UPDATE`, `.DELETE` (and `.EXEC`) roles they need.** Without them they get 401s and their menus disappear.
7. **Regenerate every user's `PSW_HASH` with bcrypt**, using the production `NEXTAUTH_SECRET`.
8. **After deploying 2b9f354 or later**, drop the old last-connection column (the code no longer reads it):
   ```sql
   ALTER TABLE dbo.USER_ DROP COLUMN LAST_CONNECT;
   ```
9. **Keep `SESSION.USER_AGENT` and `SESSION.IP_ADDRESS`** (the binding is back). Check they exist; on a database where they were dropped, add them again:
   ```sql
   IF COL_LENGTH('dbo.SESSION', 'USER_AGENT') IS NULL ALTER TABLE dbo.SESSION ADD USER_AGENT nvarchar(500) NULL;
   IF COL_LENGTH('dbo.SESSION', 'IP_ADDRESS') IS NULL ALTER TABLE dbo.SESSION ADD IP_ADDRESS nvarchar(45) NULL;
   ```
10. **Before deploying section 14**, rename the last-accessed column (the code reads `LAST_ACCESSED_ID`), and check the unique index on `(USER_ID, TABLE_NAME)` exists (`is_unique = 1`):
   ```sql
   IF COL_LENGTH('dbo.USER_TABLE_PARAM', 'TABLE_ID') IS NOT NULL
     EXEC sp_rename 'dbo.USER_TABLE_PARAM.TABLE_ID', 'LAST_ACCESSED_ID', 'COLUMN';
   SELECT name, is_unique FROM sys.indexes WHERE object_id = OBJECT_ID('dbo.USER_TABLE_PARAM');
   ```
11. **Microsoft login:** every user who logs in with Microsoft needs `USER_.EMAIL` = their Microsoft sign-in name (UPN, e.g. `name@company.ma`), unique.

### Configuration
- **Telemetry** (set by the Helm chart): `OTEL_EXPORTER_OTLP_ENDPOINT` (nothing is exported without it), `OTEL_SERVICE_NAME`, `OTEL_RESOURCE_ATTRIBUTES` (`service.version`, `deployment.environment.name`), `OTEL_METRIC_EXPORT_INTERVAL`; `LOG_FORMAT=json` for JSON logs.
- **`NEXTAUTH_SECRET`** must be the same as the one used for the hashes. Changing it invalidates every password.
- **Client IP behind proxies:** the browser / IP binding reads the last `X-Forwarded-For` entry, so the ingress must pass the real client IP (`externalTrafficPolicy: Local` on its service, for example). Otherwise every user has the ingress's IP: nobody is logged out wrongly, but the IP check protects nothing.
- **`NEXTAUTH_URL`:** the public HTTPS address (for example `https://<production host>`). Auth.js uses it for its own addresses and the `Secure` cookie.
- **Microsoft Entra ID app registration:**
  - Authentication › Web › Add URI: `https://<production host>/api/auth/callback/microsoft-entra-id` (the localhost one can stay for development).
  - Set `AUTH_MICROSOFT_ENTRA_ID_ID` (application (client) ID), `AUTH_MICROSOFT_ENTRA_ID_SECRET` (the secret's **value**, not its ID) and `AUTH_MICROSOFT_ENTRA_ID_ISSUER` (`https://login.microsoftonline.com/<directory (tenant) ID>/v2.0`) in the production secrets.
  - Admin consent is already granted. Note the client secret's expiry date and renew it before then.
- **`LOGIN_PASSWORD_ENABLED`:** leave it unset (`false`) for Microsoft login only; set `true` to keep the user id / password login as well.
- **Don't set `NEXT_PUBLIC_USER_ID` / `NEXT_PUBLIC_PASSWORD`** in the production build (the `Dockerfile` passes them as build arguments: leave them empty): their values end up in the JavaScript sent to browsers.
- **Optional settings** (defaults in brackets, see `.env.example`): `LOGIN_PASSWORD_ENABLED` [false], `SESSION_MAX_AGE_HOURS` [24], `LOGIN_MAX_FAILURES` [5], `LOGIN_LOCK_MINUTES` [15] at server start; `NEXT_PUBLIC_FILTER_DEBOUNCE_MS` [500], `NEXT_PUBLIC_SESSION_CHECK_INTERVAL_SECONDS` [60] at build time.

### Build
- `npm install`, then `npx prisma generate`, then rebuild (section 14 removes i18next and react-i18next, moves to `next-auth` 5, and changes the Prisma schema). The Excel export needs the new `exceljs` package (installed by `npm install` / `npm ci`).
- Approve npm 12's install scripts for Prisma: `npm install-scripts approve prisma @prisma/engines`.

### What users will notice
- Lists come back as they left them in the same browser tab (page, sort, filters); a new tab starts from their saved context, or from the defaults on the last page.
- Everyone logs in once again (new Auth.js cookie).
- Login with the "Se connecter avec Microsoft" button; the user id / password form only if `LOGIN_PASSWORD_ENABLED=true`. A Microsoft account without a matching `USER_.EMAIL` gets "Ce compte Microsoft n'a pas accès à l'application."
- Sessions end exactly 1 day after login.
- A change of browser or IP address still logs users out, as now.
- Phones: lists as cards, round buttons, toolbars at the top, notifications at the bottom, full-screen dialogs.
- Keyboard shortcuts on lists and record pages, shown in the button tooltips.
- Leaving a record being edited (links, Annuler, Back button, closing the tab) asks before losing the changes.
- Saved contexts (Enregistrer contexte) and "Last accessed" follow the user to any computer; those saved in the browser before are gone, save them once again.
- An idle page goes to the login page when its session ends, and comes back to the same page after login.
- Users can change their own password (Profile › Mot de passe, password login only); it logs them out everywhere. New passwords need 8 characters with an uppercase letter, a lowercase letter, a digit and a symbol.
- Column filters and saved filters accept `OR`, `AND`, `NOT` (or `|`, `&`, `!`), parentheses and the `*` wildcard, e.g. `=G or =GR or =KG or =TONNE`, `not COUR*`.
- Excel exports have a styled header, borders, right-aligned numbers, and amounts Excel can sum.
- The dashboard shows the current période.
- Sortie and sortie line pages have First / Previous / Next / Last buttons, following the list they were opened from.
- Refresh works in the statistics and Vérifier dialogs.
- A fixed filter and a user filter on the same column now both apply.
- Client GUESSOUSS has "Tarif à date".

### Unlocking a user right away
```sql
DELETE FROM LOG WHERE USER_ID = 'XXX' AND MESSAGE = 'Login failed'
  AND DATE_OPER > DATEADD(MINUTE, -15, GETUTCDATE());
```
