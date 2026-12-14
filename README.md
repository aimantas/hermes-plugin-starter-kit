# Hermes Plugin Starter Kit

Build a native [Hermes Agent](https://hermesagent.com/) plugin by changing one small example. The Python tool counts words in chat. The Desktop page puts an editable counter in the sidebar. They run independently, so you can keep either one.

**[Generate a project](https://hermes-starter.aimantas.com/)** · [Download the clean example ZIP](https://hermes-starter.aimantas.com/word-counter.zip) · [Use this template](https://github.com/aimantas/hermes-plugin-starter-kit/generate)

## Pick a starting point

| I want to… | Start here |
| --- | --- |
| Give the agent a function | Choose **Agent tool**. Edit `count_text` in `__init__.py`. |
| Build a sidebar page | Choose **Desktop page**. Edit `Counter` in `plugin.js`. No Python backend. |
| Ship both together | Choose **Tool + page**. The Desktop entry lives in `desktop/plugin.js`. |

The generator runs in your browser. The ZIP contains the selected source, matching tests, a README, `.gitignore` and the MIT license. It doesn’t include the website. The **GitHub template** includes the whole project, including the generator. No package install is required for the example.

## Test this repository

Use Hermes Agent 1.0.3 or later, Python 3.10+ and Node 20+. Use `python` instead of `python3` if that's your Python 3 launcher. Review the files first: the checks execute plugin code.

```sh
git clone https://github.com/aimantas/hermes-plugin-starter-kit.git
cd hermes-plugin-starter-kit
python3 -m unittest discover -s tests
node --test tests/*.mjs
hermes plugins doctor . --ci
hermes plugins validate .
```

Doctor should find one tool. The Python tests call its registered handler. The Desktop test uses SDK and React stand-ins to check the route, text input and reset button. It doesn’t launch Hermes Desktop. To test the actual UI, follow the steps below.

## Try it in Hermes

Use a development profile. The commands below refer to the unmodified repository. If you generated a ZIP, follow its own README instead.

1. Review `plugin.yaml`, `__init__.py` and `desktop/plugin.js`. These are the runtime files. The example uses no credentials, persistent storage, third-party Python packages or outbound requests. Text in a chat may still go to your model provider. Avoid sensitive samples.
2. Install from GitHub after reviewing the source, or copy just those runtime files into a **new** `<Hermes home>/plugins/hermes-plugin-starter-kit/` folder, preserving the `desktop/` subfolder. Use one method only. The default home is `~/.hermes`; a named profile has its own home. For a remote agent the Python files belong on the host running Hermes.

```sh
hermes plugins install aimantas/hermes-plugin-starter-kit --no-enable
hermes plugins enable hermes-plugin-starter-kit
hermes plugins doctor hermes-plugin-starter-kit
```

Skip the install line if you copied files manually. Start a fresh session. Ask: **Use `hermes_plugin_starter_kit_count` on this exact text: Small tools save time.** Expect 4 words and 22 characters. Words are whitespace-separated. Characters count Unicode code points, including spaces, rather than visible glyphs.

In Desktop, run **Reload desktop plugins** from the command palette. Enable the plugin in **Plugins** if necessary, open its sidebar entry and edit the sample. Click **Clear** to check that both counts return to zero. A remote agent installation alone won’t necessarily put files on your Desktop computer.

**To undo:** disable the Desktop plugin and run `hermes plugins disable hermes-plugin-starter-kit` in the same profile. For a CLI installation, inspect `hermes plugins remove --help` before removing it. For a manual installation, move only the folder you added outside the plugins directory. Restart Hermes.

## Make it yours

Try adding a line count. Write a failing test in `tests/test_plugin.py`, change `count_text`, then change `Counter` and the Desktop test. A Desktop page is uncompiled ESM: use `jsx()` and import only the Hermes SDK, React and the React JSX runtime.

The generator handles renaming. If you used the GitHub template instead, generate a clean example and use its files as your plugin root. Remove the generator (`web/`, `build.mjs`, `tests/build.mjs`, `tests/project.mjs`) and this site’s `wrangler.jsonc` before publishing your own plugin. Keep the ID consistent across the directory, manifest, registered tool, Desktop ID and tests. Never deploy a fork with the original domain configuration.

To work on the generator itself, run `node build.mjs`, then `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` and visit [localhost](http://127.0.0.1:8080/). Build into an empty `dist/` before deployment. `web/project.mjs` adapts the tested runtime sources and writes the ZIP.

## Publish your plugin

Use a unique name. Describe what it reads, writes and costs, add a real example and document removal. Check the version and license, remove credentials and private files, run the tests and validate the final checkout. Publishing to GitHub does not list a plugin in the official catalog.

[Plugin guide](https://hermesagent.com/docs/user-guide/features/plugins) · [Desktop SDK](https://hermesagent.com/docs/developer-guide/desktop-plugin-sdk) · [Catalog submission rules](https://hermesagent.com/docs/developer-guide/plugins/catalog-submission)

Code and generated examples: [MIT](LICENSE). The site bundles [Literata](web/fonts/literata-OFL.txt) and [Manrope](web/fonts/manrope-OFL.txt) under their respective SIL Open Font Licenses.

An independent project by [Aimantas](https://aimantas.com/). Not affiliated with Nous Research. Managed by humans - Built by AI.
