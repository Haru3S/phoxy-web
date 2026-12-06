import Component from "@glimmer/component";
import { action } from "@ember/object";
import { service } from "@ember/service";
import { themePrefix } from "virtual:theme";
import DButton from "discourse/ui-kit/d-button";
import FsAppearanceModal from "./fs-appearance-modal.gjs";

export default class FsAppearanceButton extends Component {
  @service modal;

  @action
  open() {
    this.modal.show(FsAppearanceModal);
  }

  <template>
    <li class="header-dropdown-toggle fs-appearance">
      <DButton
        class="icon btn-flat fs-appearance__button"
        @action={{this.open}}
        @ariaLabel={{themePrefix "appearance"}}
        @icon="fs-gear"
        @title={{themePrefix "appearance"}}
      />
    </li>
  </template>
}
