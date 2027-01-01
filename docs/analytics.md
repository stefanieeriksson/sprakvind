# Analytics: events and the GTM setup

Only on the public web copy (sprakvind.tech, `ANALYTICS_HOSTS` in `js/core/analytics.js`; since Dec 2026 not on
sprakvind.netlify.app, which the owner uses for testing), through the GTM
container `GTM-K3CKKF6V` (loaded by the inline script at the top of index.html). Inside Claude and
on a local copy nothing is sent. No personal data: no names, no typed answers, no ids.

Every event is one flat push to the GTM dataLayer: `{event: '<name>', language, game, …}`. **Every push carries every
parameter key**, with the ones that don't apply set to `undefined`: GTM keeps dataLayer values between pushes, so
without this an event could pick up, say, the `difficulty` of an earlier one.

Page views (`virtual_page_view`, one per activity (Preview in Test mode: `preview`; Coverage in Test mode: `coverage`, from 18 Dec 2026), plus `/play-<game>` when a round starts) work as before (see
ARCHITECTURE.md → Analytics) and are not part of the list below.

## Events

| Event | When | Parameters (besides `language`) |
|---|---|---|
| `game_setup_view` | A game's start screen is shown | `game` |
| `game_start` | A round starts (after Start, "Play again", a Market practice set) | round parameters |
| `word_pack_selected` | With every `game_start` of Study Hall, Casino and Run | `game`, `word_packs` |
| `game_completed` | The round really finished (its end screen) | round parameters + results |
| `game_exited` | The player left mid-round and confirmed "Leave this…?" | round parameters + results + `exit_reason` |
| `game_abandoned` | The page was closed or hidden mid-round (at most once a round) | round parameters + results + `transport_type: "beacon"` |
| `replay_round_started` | A replay-list round starts (Casino, Run; practice) | `game`, `replay_words` |
| `new_best` | A Run beat the best score | `game`, `score` |
| `language_selected` | The language changed (settings, welcome screen, a loaded file) | `language` (the new one), `from_language` |
| `settings_opened` | The settings drawer opened | – |
| `pack_unlocked` | A word pack unlocked (core/progression.js): picked after a pack reached Solid, or with a Market promotion | `item` (the pack id), `item_type` (pick / promotion), `language` |
| `market_promotion` | A Market promotion: the player now also works at the next shop (games/market-progress.js) | `game` (market), `sub_game` (the new shop), `language` |
| `settings_changed` | A switch or the read-aloud choice changed | `setting` (sound, keyboard_hints, level_labels, romaji, test_mode, read_aloud, open_all_markets, harder_promotion, enable_all_packs, delivery_unlock_maps, delivery_unlock_jobs), `setting_value` |
| `store_purchase` | Something bought with chips | `item`, `item_type` (pet_item, room_colour, room_set), `cost`, `chips_before` |
| `pet_item_equipped` | A pet item put on or off, or a room colour picked | `item` (e.g. `head:hat`, `walls:Sage`, `…:none`), `item_type` |
| `pet_adopted` | A pet was made (Pocket pet set-up) | `game: pet`, `item` (its kind: kitty, bear…), `item_type`: `visit` ("Meet …", a visit starts) / `adopt_only` ("Just adopt") |
| `pet_goodbye_opened` | "Swap … for a new pet" opened the goodbye screen | `game: pet`, `item` (its kind), `score` (the pet's age in visit days) |
| `pet_said_goodbye` | The player said goodbye to the pet (a new one comes next) | `game: pet`, `item` (its kind), `item_type`: `hand_down` / `start_fresh`, `score` (its age in visit days) |
| `charity_mode_reached` | The Casino's daily cap (50 chips) reached: play for charity starts (once a day) | `game: casino`, `chips_won_today` |
| `welcome_step` | A choice on the welcome screen, on a first visit only (not when it is opened again from Settings) | `step`: `bet` / `run` (the first round there), `new` (brand new, to the Café), `arcade` (straight to the Arcade, no first round), `lang:de`, `closed` (closed without choosing) |
| `progress_exported` / `progress_imported` | "Move your progress": downloaded / loaded | – |
| `sync_code_created` | Sync across devices (core/sync.js): a new code made on this device | – |
| `sync_joined` | This device joined an existing code (after "Merge and sync", or at once if the code held nothing yet) | `item_type`: `link` (opened a share link) / `typed` |
| `sync_progress_loaded` | Progress from another device was merged into this one (only when it changed something here) | `item_type`: when (`start`, `back` after 2+ min away, `online`, `end` of an activity, `hide`, `now` the button, `join`) |
| `sync_stopped` | This device stopped syncing | `exit_reason`: `button` ("Stop syncing on this device"), `reset` (Reset progress), `code_gone` (the code was deleted) |
| `custom_language_loaded` | A language file loaded in settings | `custom_language` (its language code) |
| `js_error` | An error in the game (at most 5 per page load; browser noise like ResizeObserver left out) | `message` (≤150 characters, no web addresses), `source` (file name), `line` |

**Round parameters**

| Parameter | What |
|---|---|
| `game` | `study_hall`, `casino`, `run`, `market`, `pet`, `witness`, `trains`, `letter_drop` (Test mode), `delivery` (Test mode), `signs` (Test mode; `sub_game` = `words`, `questions` or `door`), `three` (Word Hunt, Test mode; `sub_game` = `hunt_survival`, `hunt_tempo`, `hunt_casual`, or for Match 3 `dna` or `pair`), `verbs` (Test mode; `sub_game` = the verb, e.g. `estoy`), `pairs` (Test mode; `sub_game` = `casual` or `tempo`; `game_parameters`: `board=fill/five;pictures=on/off;seconds=…`, for Japanese letters `letters=on` instead of `pictures`) |
| `difficulty` | Witness: `easy` / `medium` / `hard`. Pet: `level_1` … `level_4`. Other games: not set |
| `word_packs` | Study Hall, Casino, Run: pack ids joined with `+` (e.g. `verb+verb2`), `smart_mix`, `surprise`, or `market_practice` |
| `sub_game` | Market: the shop or service id (e.g. `fruta`, `billetes`). Delivery: the job (`food`, `courier`). Casino and Arcade: `first_round` for the first round. Casino: `subtext` / `what_fits` for a round of Subtext / What fits? (Test mode, 20 Dec 2026); not set for a normal round |
| `game_parameters` | One flat string of `key=value` pairs joined with `;`. Market: `shop=fruta;labels=auto;order_text=on` (+ `more=…` at the ticket office, `chatty=…;decoy=…` in the goods shops, the mixed market and the ticket office (was `hard=…` until 13 Dec 2026), `when=…` at the fix-it service). Study Hall, Casino, Run: `show_word=on/off`. Pet: `show_text=…`. Witness: `statement_text=…`. Delivery: `map=pueblo` (the job is in `sub_game`). Trains: `audio=…;translation=…;mode=translate/question/voices;tricky=…` (`voices` = Test mode, 18 Dec 2026) |
| `question_count` | The planned number of questions (customers, pet rounds, cases), or `survival` (Run's Survival, Trains' Endless) / `surprise` |

**Results** (`game_completed`, `game_exited`, `game_abandoned`)

| Parameter | What |
|---|---|
| `questions_answered` | Questions answered in this round |
| `percent_correct` | Right answers as a whole percentage of those answered |
| `chips_earned_own` | Change in the player's own chips during the round (can be negative in the Casino) |
| `chips_earned_charity` | Change in today's charity pot during the round |
| `replay_added` | Words on the replay list at that moment (Casino, Run) |
| `duration_seconds` | Seconds from the start of the round |
| `exit_reason` | `game_exited` only: `leave` (the Språkvind button), `activity` (another activity), `language` (another language) |

A player who switches to another tab mid-round and comes back sends `game_abandoned` and later still
`game_completed` or `game_exited`: count a round as truly abandoned only when neither follows.

## GTM setup (one trigger, one tag)

1. **Variables → User-Defined Variables → New → Data Layer Variable**, Version 2, one per parameter, named like the
   key: `language`, `game`, `sub_game`, `difficulty`, `word_packs`, `game_parameters`, `question_count`,
   `questions_answered`, `percent_correct`, `chips_earned_own`, `chips_earned_charity`, `replay_added`,
   `duration_seconds`, `exit_reason`, `replay_words`, `from_language`, `item`, `item_type`, `cost`, `chips_before`,
   `chips_won_today`, `score`, `setting`, `setting_value`, `custom_language`, `step`, `message`, `source`, `line`.
   (Built-in variable **Event** must be enabled: Variables → Configure → Event.)
2. **Triggers → New → Custom Event**: Event name `.*`, tick "Use regex matching". "This trigger fires on: Some Custom
   Events" where `Event` does not match RegEx `^gtm\.|^virtual_page_view$`.
3. **Tags → New → Google Analytics: GA4 Event**: your Measurement ID, Event Name `{{Event}}`, and under Event
   Parameters one row per variable from step 1 (name = the key, value = `{{key}}`; except `game` → `activity` and `language` → `lang`, see the end). Parameters that are undefined
   are simply not sent. Trigger: the one from step 2.
4. Preview (Tag Assistant) on sprakvind.tech (sprakvind.netlify.app doesn't load GTM any more), play a round, check the events, then Submit / Publish.

GA4 sends with `sendBeacon` / keep-alive by default, so `game_abandoned` usually arrives while the page closes;
`transport_type` is sent along as a plain parameter and needs no setup.

## GA4: what to register

Admin → Custom definitions:

- **Custom dimensions (event scope):** `activity`, `lang` (name it "Learning language", not "Language"), `sub_game`,
  `difficulty`, `word_packs`, `game_parameters`, `question_count`, `exit_reason`, `from_language`, `item`,
  `item_type`, `setting`, `setting_value`, `custom_language`, `step`, `message`, `source`. Not `language`: see below.
- **Custom metrics (event scope):** `questions_answered`, `percent_correct`, `chips_earned_own`,
  `chips_earned_charity`, `replay_added`, `duration_seconds` (unit: seconds), `replay_words`, `cost`,
  `chips_before`, `chips_won_today`, `score`.

`line` can stay unregistered (it is visible in DebugView and BigQuery). Mark `game_completed` as a key event if you
want it as a conversion.

## Import files for GTM (docs/gtm/)

- `sprakvind-container.json`: everything in one file: every Data Layer Variable, the "All game events" trigger, the
  "GA4 – game events" tag, the Google Tag (Initialization – All Pages, for page views) and the lookup table
  **GA4 Measurement ID**.

**Two products, one container (Dec 2026).** Both tags use `{{GA4 Measurement ID}}`, a lookup table on Page Hostname:
the main game's addresses → `G-HJMHB4XBBB`, HP's (`hpsv.netlify.app`) → `G-FNWN412069` (its own GA4 property),
the website's (`sprakvind-site.netlify.app`, repo sprakvind-site) → `G-L34JGJE99V`.
A new address goes in that table AND in `ANALYTICS_HOSTS` (js/core/analytics.js) and index.html.

Import in GTM: Admin → Import Container → choose the file → existing workspace → **Merge** → **Overwrite conflicting tags,
triggers and variables**. In GA4 the dataLayer key `game` is sent as the parameter **`activity`** (variable
"DLV – activity" reads the key `game`); every other parameter has the same name as its key. `transport_type` is not sent.

**`language` reaches GA4 as `lang` (13 Dec 2026).** GA4 already collects a parameter called `language` (the
browser's language, its built-in Language dimension), so a custom dimension for our `language` never showed up. The
dataLayer key stays `language`; the tag sends it as `lang` (value `{{DLV – language}}`), registered in GA4 as
"Learning language". The tag no longer sends `language` (the owner renamed the row in GTM, 13 Dec 2026).
