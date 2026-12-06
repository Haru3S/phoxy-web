import Component from "@glimmer/component";
import { service } from "@ember/service";
import { themePrefix } from "virtual:theme";
import { defaultHomepage } from "discourse/lib/utilities";
import { i18n } from "discourse-i18n";
import FsArt from "./fs-art.gjs";

export default class FsDiscoveryHeading extends Component {
  @service router;

  get category() {
    return this.args.outletArgs?.category;
  }

  get visible() {
    const route = this.router.currentRouteName;
    return (
      this.category ||
      route === "discovery.categories" ||
      route === `discovery.${defaultHomepage()}`
    );
  }

  <template>
    {{#if this.visible}}
      <section
        aria-labelledby="fs-discovery-title"
        class="fs-discovery-heading"
      >
        <div class="fs-discovery-heading__intro">
          <h1 id="fs-discovery-title">{{if
              this.category
              this.category.name
              (i18n (themePrefix "name"))
            }}</h1>
          {{#if this.category}}
            {{#if this.category.description_text}}<p
              >{{this.category.description_text}}</p>{{/if}}
          {{else}}
            <p>{{i18n (themePrefix "tagline")}}</p>
          {{/if}}
        </div>
        <FsArt @embedded={{true}} />
      </section>
    {{/if}}
  </template>
}
