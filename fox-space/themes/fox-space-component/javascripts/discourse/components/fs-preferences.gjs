import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { on } from "@ember/modifier";
import { action } from "@ember/object";
import { themePrefix } from "virtual:theme";
import { i18n } from "discourse-i18n";
import { readPreferences, savePreference } from "../lib/fs-preferences.js";

export default class FsPreferences extends Component {
  @tracked values = readPreferences();

  @action
  change(event) {
    const { name, value } = event.target;
    savePreference(name, value);
    this.values = { ...this.values, [name]: value };
  }

  <template>
    <div class="fs-preferences">
      <label for="fs-density">{{i18n (themePrefix "density")}}</label>
      <select
        id="fs-density"
        name="density"
        value={{this.values.density}}
        {{on "change" this.change}}
      >
        <option
          selected={{eq this.values.density "compact"}}
          value="compact"
        >{{i18n (themePrefix "compact")}}</option>
        <option
          selected={{eq this.values.density "standard"}}
          value="standard"
        >{{i18n (themePrefix "standard")}}</option>
        <option selected={{eq this.values.density "cozy"}} value="cozy">{{i18n
            (themePrefix "cozy")
          }}</option>
      </select>
      <label for="fs-motion">{{i18n (themePrefix "motion")}}</label>
      <select
        id="fs-motion"
        name="motion"
        value={{this.values.motion}}
        {{on "change" this.change}}
      >
        <option
          selected={{eq this.values.motion "standard"}}
          value="standard"
        >{{i18n (themePrefix "standard")}}</option>
        <option
          selected={{eq this.values.motion "reduced"}}
          value="reduced"
        >{{i18n (themePrefix "reduced")}}</option>
      </select>
      <label for="fs-art">{{i18n (themePrefix "art")}}</label>
      <select
        id="fs-art"
        name="art"
        value={{this.values.art}}
        {{on "change" this.change}}
      >
        <option selected={{eq this.values.art "on"}} value="on">{{i18n
            (themePrefix "on")
          }}</option>
        <option selected={{eq this.values.art "off"}} value="off">{{i18n
            (themePrefix "off")
          }}</option>
      </select>
    </div>
  </template>
}
