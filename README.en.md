# Rotom Pocket · PokéRogue Save Editor

[简体中文](README.md) · [Try a sample save](https://seu-yolo.github.io/pokerogue-save-editor/) · [Release notes](https://github.com/seu-yolo/pokerogue-save-editor/releases/latest) · [Report a problem](https://github.com/seu-yolo/pokerogue-save-editor/issues/new/choose)

Manage a PokéRogue run, collection and backups in a Chrome side panel. This unofficial extension supports Chrome 116+ and editing game versions **1.12.3.3, 1.12.0.11 and 1.12.0.10**. Other versions stay read-only. Export availability depends on the game.

**Try the [interactive demo](https://seu-yolo.github.io/pokerogue-save-editor/) first.** Choose +1,000, preview the difference, save the run and undo it. The demo uses fictional data. It cannot connect to the game or open your files.

## Installation

| Where you play | Download |
| --- | --- |
| [pokerogue.net](https://pokerogue.net/) | [Website ZIP](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-v1.2.0.zip) |
| Local game at `http://127.0.0.1:8000` | [Offline ZIP](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-Offline-v1.2.0.zip) · game files not included |

1. Extract the appropriate ZIP. Skip GitHub’s automatically generated source archives.
2. Open `chrome://extensions/`, enable Developer mode and click **Load unpacked**. Choose the folder containing `manifest.json`.
3. Open a single game tab or refresh it. Click the extension icon, start or resume a run and click **Refresh** when you can select a move.

The UI starts in Chinese for Chinese browser locales and English otherwise. Click EN or 中文 to switch. The extension remembers your choice, guide setting and favorite IDs locally. Game-provided names follow the game language. Some technical errors retain their original wording.

### Updating without losing history

Finish pending saves, verify any uncertain results and export backups. Extract the new files into the **same folder** as the previous build without nesting them. Reload Rotom Pocket in `chrome://extensions/`, refresh the game and reopen the panel. Never uninstall or clear storage to update. The panel stays read-only if Chrome still runs an old background worker.

## Protect your save

Download both files in **Backups** before editing. Check that the downloads finished. Use only data you control. Editing can put your progress or account at risk.

| Scope | Contents | Recovery |
| --- | --- | --- |
| Run .prsv | Current slot, party, items and money | Undo immediately while state matches. Compatible offline game → Manage Data → Import Session → original slot. |
| Account .prsv | Starters, vouchers and eggs for every slot | No one-click undo. Compatible offline game → Manage Data → Import Data. |

**The official website has no import menu.** Importing replaces the selected data. Keep a separate copy of current progress first. Local JSON history is for diagnostics. The game cannot import it.

If a save is unconfirmed, **do not submit again**. Keep the original backups. For a run, click Refresh and check the actual values in the same run. For account changes, close the old game tab and open the same account and run in a new one before refreshing and checking. Follow the instructions on screen.

<p><img src="docs/assets/v1.2.0/run-en.png" alt="Run controls" width="245"> <img src="docs/assets/v1.2.0/backup.png" alt="Separate account and run exports" width="245"></p>

## Features

- **Run** lets you adjust money, heal the party, manage balls and supported items and set a one-time rare encounter. Star an item to pin it to the top of the list.
- **Starters** supports name search, exact IDs such as `#146`, favorites and starter unlocks for future runs. Existing unlocks are preserved.
- **Gacha** sets voucher totals for changed types only. Legendary Eggs still need 100 waves to hatch.
- **Backups** keeps recent edits and unresolved transactions locally. The game itself handles account saves. The extension uses no external analytics.

[Chrome verification notes](docs/OFFLINE_TESTING.md#chrome-实测与后续维护) distinguish the public login page, isolated server tests and offline Guests. We have not tested writes to a live production account.

## Contributing

See [CONTRIBUTING](CONTRIBUTING.md) and [the changelog](CHANGELOG.md). Do not post credentials, saves, diagnostic JSON or unredacted screenshots. Original code is [MIT licensed](LICENSE). Third-party assets have [separate terms](THIRD_PARTY_NOTICES.md). This project is independent of PokéRogue, Nintendo and The Pokémon Company.
