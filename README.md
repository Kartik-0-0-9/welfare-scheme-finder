# Welfare Scheme Finder (सरकारी योजना खोज)

A free Hindi and English web app that asks simple tap-to-answer questions and lists the central government welfare schemes a person **may** qualify for. Every result links to the official page and shows the date its rules were checked.

- No AI or LLM, no server, no sign-up, no fees, no outside fonts or scripts.
- Never asks for a name, phone number or Aadhaar. Answers stay in the browser and are not saved or sent.
- Works on any phone browser. Once opened over https, it can be added to the home screen and works offline.
- A Listen button reads questions and results aloud, but only with a Hindi or English voice stored on the phone, so no text is sent to an online voice service. Phones without such a voice show no Listen button.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page and its styles |
| `app.js` | Questions, screens and the Hindi/English text |
| `rules.js` | The 12 scheme rules, each with its official sources and check date |
| `tests/test_rules.js` | 41 made-up people with hand-worked answers (92 checks) |
| `tests/test_screens.js` | 33 checks that click through every screen path |
| `manifest.json`, `icon.svg`, `icon-192.png`, `icon-512.png`, `sw.js` | Let people install it and use it offline |

## Try it on your computer

Open `index.html` in a browser. Nothing to install.

## Run the tests

You need Node.js. From this folder:

```
node tests/test_rules.js
```

The screen tests also need jsdom, installed once in any folder:

```
npm install jsdom@24
JSDOM_PATH=/path/to/that/folder/node_modules/jsdom node tests/test_screens.js
```

Run both after every change.

## Put it online for free (your step)

GitHub Pages hosts it free:

1. Create a free GitHub account and a new public repository.
2. Upload every file in this folder.
3. In the repository's Settings, open Pages, choose the main branch, and save.
4. The app appears at `https://<your-username>.github.io/<repository-name>/`.

Before sharing widely, open it on two or three real phones (one cheap Android phone at least), try "Add to Home screen", then turn on flight mode and open it again to check it works offline.

## Changing a rule

1. Read the scheme's official page.
2. Edit that scheme in `rules.js`: the conditions, the text, the sources and `CHECKED` (or the scheme's own `checked` date).
3. Add a made-up person for the change in `tests/test_rules.js` and run the tests.

Re-check every rule at least every 3 months and after each Union Budget. If you change `app.js` or `rules.js`, also change the name in `sw.js` (for example `yojana-saathi-v4`) so phones pick up the new version.

## Known limits

- Disability pension (IGNDPS): 80% or more counts as severe (NSAP Guidelines 2014). Below 80% the app says "check", because two or more disabilities together also count.
- PM Matru Vandana: the app checks first child or second girl child only. Newer conditions (2022 onward, such as any exclusion for government employees) were not confirmed.
- PM-KISAN exclusions come from the scheme's FAQ, which may be older than the July 2025 press release.
- The NSAP rules come from a 2025 PIB note and the 2014 guidelines; states run these pensions and may add their own rules and amounts.
- PM-JAY and Ujjwala are shown as links only, because their full rules could not be confirmed.
- The Hindi text was reread but has not had a native-speaker review. Have someone check it before sharing widely.
- Never tested in a real browser or on a real phone yet. Screen tests ran in a simulated browser (jsdom), which doesn't show layout, fonts, voices or offline use.
- Some official websites (pmkisan.gov.in, eshram.gov.in, swavlambancard.gov.in, pmuy.gov.in) could not be opened from the build machine, so those links are not confirmed to load.

## Acknowledgement

The code was written with Claude, Anthropic's AI model.
