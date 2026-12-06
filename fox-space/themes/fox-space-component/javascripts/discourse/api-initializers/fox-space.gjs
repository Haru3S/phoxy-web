import { apiInitializer } from "discourse/lib/api";
import FsAppearanceButton from "../components/fs-appearance-button.gjs";
import FsDiscoveryHeading from "../components/fs-discovery-heading.gjs";
import FsWordmark from "../components/fs-wordmark.gjs";
import {
  applyPreferences,
  key,
  readPreferences,
} from "../lib/fs-preferences.js";

export default apiInitializer((api) => {
  applyPreferences(readPreferences());
  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      applyPreferences(readPreferences());
    }
  });
  const icons = {
    house: "house",
    search: "magnifying-glass",
    bars: "list",
    plus: "plus",
    bell: "bell",
    bookmark: "bookmark-simple",
    gear: "gear",
    "arrow-left": "arrow-left",
    "arrow-right": "arrow-right",
    xmark: "x",
    check: "check",
    reply: "chat-circle",
    heart: "heart",
    user: "user",
    "chevron-down": "caret-down",
  };
  for (const [native, phosphor] of Object.entries(icons)) {
    api.replaceIcon(native, `fs-${phosphor}`);
  }
  api.headerIcons.add("fox-space-appearance", FsAppearanceButton, {
    before: "search",
  });
  api.renderInOutlet("home-logo-contents", FsWordmark);
  api.renderInOutlet("discovery-list-controls-above", FsDiscoveryHeading);
  api.registerValueTransformer(
    "welcome-banner-display-for-route",
    ({ value, context }) => {
      const route = context.currentRouteName;
      return route === context.homepage ||
        route === "discovery.categories" ||
        route.startsWith("discovery.category")
        ? false
        : value;
    }
  );
});
