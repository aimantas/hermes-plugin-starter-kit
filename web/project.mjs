// The generator reads the tested example. No second template to update.
export const files = [
  "plugin.yaml",
  "__init__.py",
  "desktop/plugin.js",
  "tests/test_plugin.py",
  "tests/desktop.mjs",
  "LICENSE",
  ".gitignore",
];

export function valid(id) {
  return (
    typeof id === "string" &&
    id.length >= 2 &&
    id.length <= 40 &&
    /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) &&
    !/^(?:true|false|on|off|yes|no|null|con|nul|prn|aux|com[1-9]|lpt[1-9])$/.test(
      id,
    )
  );
}

export function commands(id, mode) {
  return [
    `cd ${id}`,
    ...(mode !== "page"
      ? [
          "python3 -m unittest discover -s tests",
          "hermes plugins doctor . --ci",
          "hermes plugins validate .",
        ]
      : []),
    ...(mode !== "tool" ? ["node --test tests/desktop.mjs"] : []),
  ].join("\n");
}

function instructions(id, mode, title) {
  const python = mode !== "page";
  const ui = mode !== "tool";
  const tool = id.replaceAll("-", "_") + "_count";
  return `# ${title}

Count words and Unicode code points. Words are separated by whitespace. A single visible symbol can contain several code points. The sample does not save text or make network requests. Text you put in chat may still go to your model provider.

## Check the project

Use Hermes Agent 1.0.3 or later${python ? ", Python 3.10+" : ""}${ui ? " and Hermes Desktop (Node 20+ for the UI test)" : ""}. From the parent of the extracted folder:

\`\`\`sh
${commands(id, mode)}
\`\`\`

${python ? `The Python test calls the registered handler. Doctor checks the plugin against Hermes. Validation runs project code, so review it first.\n` : ""}${ui ? "The JavaScript test checks registration and edits with a small SDK stand-in, not a native render.\n" : ""}
## Try it

${python ? `Use a development profile. Copy this folder as \`<Hermes home>/plugins/${id}/\` only if that folder does not already exist. The default home is \`~/.hermes\`; use the active profile’s own home if different. Run \`hermes plugins enable ${id}\` in that profile, then open a fresh session. Ask: “Use ${tool} to count the text: Small tools save time.” Expect 4 words and 22 characters. For the agent tool, edit \`count_text\` in \`__init__.py\`. Keep the tool name in sync with \`plugin.yaml\` and the test.\n` : `Create a new folder called \`${id}\` under your active Hermes home’s \`desktop-plugins\` directory. Copy only \`plugin.js\` into it. Do not overwrite another plugin. This standalone page has no Python tool.\n`}
${ui ? `Open Hermes Desktop, run **Reload desktop plugins** from the command palette and enable **${title}** in Plugins if needed. Open the sidebar entry and edit the example: the counts should change. Edit \`Counter\` in \`${python ? "desktop/" : ""}plugin.js\`. The page computes locally; it does not call the Python tool. Use plain JavaScript with Hermes SDK and React imports only.\n` : ""}
To undo, ${python ? `run \`hermes plugins disable ${id}\` in the same profile, ` : ""}${ui ? "turn off the Desktop plugin, " : ""}then move only the folder you added out of the plugin directory and restart Hermes.

## Before publishing

Choose a unique ID. Update the description, version, tests and docs to match your changes. Document any new access or costs. Keep the MIT notice. Remove local files, credentials and private examples before committing.

[Hermes plugin guide](https://hermesagent.com/docs/user-guide/features/plugins) · [Desktop SDK](https://hermesagent.com/docs/developer-guide/desktop-plugin-sdk) · [Starter kit by Aimantas](https://hermes-starter.aimantas.com/)
`;
}

export function project(source, id, mode) {
  if (!valid(id) || !["tool", "both", "page"].includes(mode))
    throw new Error("Invalid project ID or type.");
  const title = id
    .split("-")
    .map((x) => x[0].toUpperCase() + x.slice(1))
    .join(" ");
  const out = {};
  for (const file of files) {
    if (mode === "tool" && file.includes("desktop")) continue;
    if (mode === "page" && (file.endsWith(".py") || file === "plugin.yaml"))
      continue;
    const path = mode === "page" ? file.replace(/^desktop\//, "") : file;
    let body = source[file]
      .replaceAll("hermes-plugin-starter-kit", id)
      .replaceAll("hermes_plugin_starter_kit", id.replaceAll("-", "_"))
      .replaceAll("Hermes Plugin Starter Kit", title);
    if (mode === "page")
      body = body.replace("../desktop/plugin.js", "../plugin.js");
    out[path] = body;
  }
  out["README.md"] = instructions(id, mode, title);
  return out;
}

// ZIP store mode, fixed DOS date and UTF-8 filenames. Only small bundled sources.
function crc32(bytes) {
  let crc = -1;
  for (const b of bytes) {
    crc ^= b;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

export function archive(id, contents) {
  if (!valid(id)) throw new Error("Invalid folder");
  const text = new TextEncoder();
  const local = [],
    central = [];
  let offset = 0,
    size = 0;
  for (const [path, body] of Object.entries(contents)) {
    if (![...files, "plugin.js", "README.md"].includes(path))
      throw new Error("Unexpected file");
    const name = text.encode(`${id}/${path}`);
    const data = text.encode(body);
    const entry = new Uint8Array(30 + name.length);
    const h = new DataView(entry.buffer);
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x800, true);
    h.setUint16(12, 0x5821, true);
    h.setUint32(14, crc32(data), true);
    h.setUint32(18, data.length, true);
    h.setUint32(22, data.length, true);
    h.setUint16(26, name.length, true);
    entry.set(name, 30);
    local.push(entry, data);
    const record = new Uint8Array(46 + name.length);
    const c = new DataView(record.buffer);
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    record.set(entry.subarray(4, 30), 6);
    c.setUint32(42, offset, true);
    record.set(name, 46);
    central.push(record);
    size += record.length;
    offset += entry.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, central.length, true);
  end.setUint16(10, central.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...local, ...central, end], { type: "application/zip" });
}
