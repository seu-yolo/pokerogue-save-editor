# Rotom Pocket · PokéRogue Save Editor

Edit a [PokéRogue](https://pokerogue.net/) save from Chrome’s side panel. Heal your party or restock Poké Balls mid-run. Want to start your next run with Moltres? Look up `#146` in **Starters**.

**[Download v1.2.0 for pokerogue.net](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-v1.2.0.zip)** · [Installation](#installation) · [简体中文](README.md)

[▶ Watch the one-minute demo](https://seu-yolo.github.io/pokerogue-save-editor/?lang=en) · [Download MP4](https://seu-yolo.github.io/pokerogue-save-editor/rotom-pocket.mp4) · [Try the panel with sample data](https://seu-yolo.github.io/pokerogue-save-editor/sidepanel/index.html)

[![Video preview of a PokéRogue battle alongside the Heal all button in Rotom Pocket](docs/assets/rotom-preview.jpg)](https://seu-yolo.github.io/pokerogue-save-editor/?lang=en)

Recorded with an offline Guest and captioned in English and Chinese. Watch a run edit and undo, or skip to 00:26 to unlock Moltres and use Aeroblast on the first turn of a new run.

## Installation

1. Extract the ZIP. Open `chrome://extensions/` and turn on **Developer mode**.
2. Click **Load unpacked** and select the folder that directly contains `manifest.json`.
3. Open or refresh [PokéRogue](https://pokerogue.net/). Keep just one game tab open. Click the puzzle piece in Chrome’s toolbar and select **Rotom Pocket**.
4. Start or resume a run. When you can choose a move, click **Refresh** in the panel. Check the slot and wave.

Requires Chrome 116 or later. Editing works with game versions `1.12.3.3`, `1.12.0.11` and `1.12.0.10`. Other versions are read-only. [What we tested in Chrome](docs/OFFLINE_TESTING.md#chrome-实测与后续维护) (Chinese)

<details>
<summary>Playing offline?</summary>

Use [RogueSave-Offline-v1.2.0.zip](https://github.com/seu-yolo/pokerogue-save-editor/releases/download/v1.2.0/RogueSave-Offline-v1.2.0.zip) and follow the same steps. It only connects to `http://127.0.0.1:8000`. You’ll need a [separate copy of the game](docs/OFFLINE_TESTING.md) (Chinese).

</details>

<details>
<summary>Updating an existing installation?</summary>

Wait for saves to finish, check any unconfirmed results and export your backups. Extract the new files into the **same folder**, keeping `manifest.json` in place. Reload Rotom Pocket at `chrome://extensions/`, refresh the game and reopen the panel. Uninstalling the extension or clearing its storage can erase your history.

</details>

## Your first edit

**Open Backups and download both .prsv files, one for the run and one for the account.** Check that both downloads finished. The official site has no import menu.

- **Heal your party.** In **Run**, click **Heal all** → **Preview** → **Save run**. Stay on the same turn. You can undo the edit at the top of the panel while the run is unchanged.
- **Unlock a starter.** Under **Starters**, search by name or number, pick a Pokémon and review the unlocks before saving. This changes your options for the next run. Your current party stays the same.
- **Add vouchers.** In **Gacha**, enter the total you want. If you have 12 regular vouchers and want 5 more, enter `17`.

**Starters, vouchers and eggs affect every slot and have no one-click undo.** If a save is unconfirmed, stop and check the result before trying again.

<details>
<summary>How do I check a save or restore a backup?</summary>

For a run edit, click **Refresh** and check the values in that run. For an account edit, close the game tab, reopen the same account and run in a new tab, then click **Refresh** and check the values. Keep the original backups.

In a compatible offline game, open **Manage Data**. Use **Import Session** for the original run slot and **Import Data** for the account. Importing overwrites progress, so back up your current data first. The game cannot import diagnostic JSON.

</details>

[Side panel screenshot](docs/assets/v1.2.0/run-en.png) · [Release notes](https://github.com/seu-yolo/pokerogue-save-editor/releases/latest) · [Contributing](CONTRIBUTING.md)

## Feedback

[Report a problem](https://github.com/seu-yolo/pokerogue-save-editor/issues/new/choose) with the game, extension and Chrome versions and the steps you took. Redact screenshots. Keep credentials, saves and diagnostic files private.

Rotom Pocket is unofficial. Edit only your own saves. Edits can put your progress or account at risk. History stays on your device. The game handles account saves through its own service. We haven’t tested writes to a live account on pokerogue.net.

[MIT license](LICENSE) for original code and documentation. [Third-party assets and licenses](THIRD_PARTY_NOTICES.md)
