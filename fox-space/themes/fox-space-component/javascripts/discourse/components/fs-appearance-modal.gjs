import { themePrefix } from "virtual:theme";
import DModal from "discourse/ui-kit/d-modal";
import { i18n } from "discourse-i18n";
import FsPreferences from "./fs-preferences.gjs";

export default <template>
  <DModal
    class="fs-appearance-modal"
    @closeModal={{@closeModal}}
    @title={{i18n (themePrefix "appearance")}}
  >
    <:body>
      <p class="fs-appearance-modal__scope">{{i18n
          (themePrefix "appearance_scope")
        }}</p>
      <FsPreferences />
    </:body>
  </DModal>
</template>
