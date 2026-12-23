/* WahalaVerse — anonymous aggregate events for the Character Audit. DESIGN ONLY: OFF.
   ENABLED is false, there is no endpoint, and nothing in this file can send anything until
   someone writes that part after approval (docs/character-audit/ANALYTICS_DESIGN.md).

   What it does today: checks that every event matches a closed list, so a nickname, an answer
   or a verdict can never become part of a payload by accident.
   Exposes window.WahalaEvents / module.exports. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WahalaEvents = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ENABLED = false;
  const GAMES = ['survive2', 'sim', 'atl', 'create', 'create-custom', 'other'];
  // event -> the only property it may carry, and the only values that property may have.
  const SPEC = {
    audit_started: {},
    audit_completed: {},
    result_shared: { via: ['menu', 'save', 'copy', 'x', 'whatsapp'] },
    witness_invite_clicked: {},
    another_game_opened: { game: GAMES },
  };
  // Returns the exact payload that would be counted, or null. Unknown names, properties and
  // values are refused, never trimmed and passed on.
  function build(name, props) {
    const spec = Object.prototype.hasOwnProperty.call(SPEC, name) ? SPEC[name] : null, p = props || {};
    if (!spec) return null;
    const keys = Object.keys(p);
    if (keys.length !== Object.keys(spec).length || !keys.every((k) => spec[k] && spec[k].includes(p[k]))) return null;
    return Object.assign({ event: name }, p);
  }
  function track(name, props) {
    const payload = build(name, props);
    if (!ENABLED || !payload) return false;
    return false; // a sender is added here only after the privacy notice and consent step are approved
  }
  return { ENABLED, SPEC, build, track };
});
