import { project, commands, valid, archive } from "./project.mjs";

const $ = (selector) => document.querySelector(selector);
const modes = [...document.querySelectorAll("[data-mode]")];
const slug = $("#slug"),
  file = $("#file"),
  text = $("#text");
let mode = "both",
  sample,
  content;

function preview() {
  const words = (text.value.match(/[^\p{White_Space}\u001c-\u001f]+/gu) || [])
    .length;
  const chars = Array.from(text.value).length;
  $("output").textContent =
    `${words} word${words === 1 ? "" : "s"} · ${chars} character${chars === 1 ? "" : "s"}`;
}
function showFile() {
  $("#body").textContent = content[file.value];
  $("#body").scrollTop = 0;
  $("#copy").textContent = "Copy file";
}
function update() {
  const id = slug.value;
  const good = valid(id);
  slug.setAttribute("aria-invalid", String(!good));
  $("#error").hidden = good;
  $("#download").disabled = !good;
  $("#note").textContent = "Generated in your browser. No upload.";
  for (const button of modes)
    button.setAttribute("aria-pressed", String(mode === button.dataset.mode));
  const name = good ? id : "word-counter";
  content = project(sample, name, mode);
  const paths = Object.keys(content),
    selected = file.value;
  file.replaceChildren(...paths.map((path) => new Option(path, path)));
  if (paths.includes(selected)) file.value = selected;
  showFile();
  $("#total").textContent = `${paths.length} files`;
  $("#folder").textContent = `${name}.zip` + (good ? "" : " (example)");
  $("#title").textContent = name
    .split("-")
    .map((x) => x[0].toUpperCase() + x.slice(1))
    .join(" ");
  const python = mode !== "page",
    ui = mode !== "tool";
  $("#kind").textContent = {
    both: "Python + JS",
    tool: "Python",
    page: "JavaScript",
  }[mode];
  $("#about").textContent = {
    both: "The tool and the Desktop page count independently. The page never sends text to the agent.",
    tool: `The Python tool is called ${name.replaceAll("-", "_")}_count. This preview shows the same counting rules in JavaScript.`,
    page: "The sidebar page works on its own. Hermes Desktop supplies React, so you don’t need a build step.",
  }[mode];
  $("#needs").textContent =
    "Use Hermes Agent 1.0.3 or later." +
    (python ? " Run the Python tests with Python 3.10+." : "") +
    (ui ? " Use Hermes Desktop for the page and Node 20+ for its test." : "");
  $("#commands").textContent = commands(name, mode);
  $("#load").textContent =
    "Use a development profile. Don’t replace existing files. " +
    (python
      ? `Copy the project folder into plugins/ in your Hermes home. Run hermes plugins enable ${name} in that profile and start a fresh session. `
      : `Copy plugin.js into desktop-plugins/${name}/ in your Hermes home. `) +
    (ui
      ? "Run Reload desktop plugins in Desktop and enable the page in Plugins."
      : "");
  $("#change").textContent =
    (python ? "Edit count_text in __init__.py. " : "") +
    (ui ? `Change Counter in ${python ? "desktop/" : ""}plugin.js. ` : "") +
    "Try counting lines, then update the tests. The README includes removal instructions.";
}
function tab(demo) {
  $("#example").hidden = !demo;
  $("#editor").hidden = demo;
  $("#demo").setAttribute("aria-pressed", String(demo));
  $("#source").setAttribute("aria-pressed", String(!demo));
}
$("#demo").onclick = () => tab(true);
$("#source").onclick = () => tab(false);
file.onchange = showFile;
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#body").textContent);
    $("#copy").textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("#body"));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    $("#copy").textContent = "Copy manually";
  }
};
for (const button of modes)
  button.onclick = () => {
    mode = button.dataset.mode;
    update();
  };
slug.oninput = update;
text.oninput = preview;
$("#reset").onclick = () => {
  text.value = text.defaultValue;
  preview();
  text.focus();
};
$("#download").onclick = () => {
  update();
  if (!valid(slug.value)) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(archive(slug.value, content));
  link.download = `${slug.value}.zip`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  $("#note").textContent = "ZIP ready. Open README.md for setup.";
};
try {
  const result = await fetch("/sample.json");
  if (!result.ok) throw new Error("Sample unavailable");
  sample = await result.json();
  update();
  preview();
  $(".bench").hidden = false;
  $("#fallback").hidden = true;
} catch {
  $("#fallback").lastChild.textContent = ". Reload to retry the generator.";
}
