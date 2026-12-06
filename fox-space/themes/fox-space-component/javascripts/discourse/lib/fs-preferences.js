export const defaults = { density: "standard", motion: "standard", art: "on" };
export const choices = {
  density: ["compact", "standard", "cozy"],
  motion: ["standard", "reduced"],
  art: ["on", "off"],
};
export const key = "fox-space.visual.v1";
let memory = { ...defaults };

export function readPreferences() {
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(key));
  } catch {
    stored = memory;
  }
  return Object.fromEntries(
    Object.entries(defaults).map(([name, value]) => [
      name,
      choices[name].includes(stored?.[name]) ? stored[name] : value,
    ])
  );
}

export function applyPreferences(value) {
  for (const name of Object.keys(defaults)) {
    document.documentElement.dataset[
      `fs${name[0].toUpperCase()}${name.slice(1)}`
    ] = value[name];
  }
  window.dispatchEvent(new Event("fs-preferences"));
}

export function savePreference(name, value) {
  const next = readPreferences();
  if (!choices[name]?.includes(value)) {
    return;
  }
  next[name] = value;
  memory = next;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    /* Session styling still works. */
  }
  applyPreferences(next);
}
