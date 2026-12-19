import {prepareCC} from "/codex-rts-play/fronts/r10/3/contact-cc/assets.mjs";
import {prepareSharedPrimary} from "/codex-rts-play/fronts/r10/3/contact-cc/shared-primary.mjs";
import {prepareBuildingCasts} from "/codex-rts-play/fronts/r10/3/building-cast/current.mjs";
await Promise.all([prepareCC(true),prepareSharedPrimary(),prepareBuildingCasts(1)]);
await import("/codex-rts-play/fronts/r10/3/orbital-contact/start.mjs");
