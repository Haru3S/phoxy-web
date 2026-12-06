import { click, fillIn, visit } from "@ember/test-helpers";
import { test } from "qunit";
import { acceptance } from "discourse/tests/helpers/qunit-helpers";

acceptance("FoxSpace | native application boot", function (needs) {
  needs.user({ admin: true });
  needs.settings({
    desktop_category_page_style: "categories_only",
    mobile_category_page_style: "categories_only",
  });
  needs.hooks.beforeEach(function () {
    this.previousVisualPreferences = localStorage.getItem(
      "fox-space.visual.v1"
    );
    localStorage.setItem(
      "fox-space.visual.v1",
      JSON.stringify({ density: "standard", motion: "reduced", art: "off" })
    );
  });
  needs.hooks.afterEach(function () {
    if (this.previousVisualPreferences === null) {
      localStorage.removeItem("fox-space.visual.v1");
    } else {
      localStorage.setItem(
        "fox-space.visual.v1",
        this.previousVisualPreferences
      );
    }
  });

  test("eager component imports resolve and native routes render outside safe mode", async function (assert) {
    await visit("/latest");
    assert
      .dom(".fs-preferences")
      .doesNotExist(
        "appearance controls do not occupy a persistent page strip"
      );
    assert
      .dom(".fs-wordmark")
      .hasText("Fox Space", "the native home link has a typographic wordmark");
    await click(".fs-appearance__button");
    assert
      .dom("#fs-density")
      .hasValue("standard", "the preference controls initialized");
    assert
      .dom(".fs-appearance-modal__scope")
      .includesText("this browser only", "the local storage scope is explicit");
    await click(".modal-close");
    assert.dom(".topic-list").exists("the native topic list is operational");
    assert
      .dom(".theme-error-suffix")
      .doesNotExist("no attributed theme error is displayed");
    assert
      .dom(".fs-art")
      .doesNotExist("global topic lists remain content focused");

    await visit("/categories");
    assert
      .dom(".welcome-banner")
      .doesNotExist(
        "native welcome banner does not duplicate the editorial introduction"
      );
    assert
      .dom("#fs-discovery-title")
      .exists(
        { count: 1 },
        "one editorial heading accompanies native categories"
      );
    assert
      .dom(".fs-art")
      .exists("the supported discovery outlet renders the category specimen");
    assert
      .dom(".fs-appearance__button")
      .exists("appearance remains available after native navigation");
    assert
      .dom(".theme-error-suffix")
      .doesNotExist("category navigation produces no theme warning");

    await visit("/t/internationalization-localization/280");
    assert.dom(".topic-post").exists("native discussion posts render");
    assert
      .dom(".fs-discovery-heading")
      .doesNotExist("native discussions retain their own heading");
    assert
      .dom(".fs-art")
      .doesNotExist("discussion pages have no ambient scene");
    assert
      .dom(".theme-error-suffix")
      .doesNotExist("discussion navigation produces no theme warning");
  });

  test("artwork preference changes and teardown leave native navigation operational", async function (assert) {
    await visit("/categories");
    await click(".fs-appearance__button");
    await fillIn("#fs-art", "on");
    assert
      .dom(".fs-art__renderer")
      .exists("the lifecycle modifier mounted the unmanaged canvas host");
    assert
      .dom(".fs-art__fallback")
      .exists("a framework-owned static fallback remains available");
    assert
      .dom(".fs-art__caption")
      .hasText(
        "Temporary sunset placeholder",
        "artwork is explicitly temporary"
      );
    await fillIn("#fs-density", "cozy");
    assert
      .dom("#fs-motion")
      .hasValue("reduced", "density does not change motion preference");
    await fillIn("#fs-art", "off");
    await click(".modal-close");
    await visit("/latest");
    assert
      .dom(".topic-list")
      .exists("the native list still renders after artwork teardown");
    assert
      .dom(".fs-art__renderer")
      .doesNotExist("the category artwork host was removed");
    assert
      .dom(".broken-theme-alert-banner")
      .doesNotExist("lifecycle changes produce no component warning");
    await click(".fs-appearance__button");
    assert
      .dom("#fs-density")
      .hasValue("cozy", "density persists when appearance is reopened");
    assert.dom("#fs-motion").hasValue("reduced", "motion stays independent");
    assert.dom("#fs-art").hasValue("off", "art stays independently disabled");
  });
});
