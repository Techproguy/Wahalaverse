// Sends visitors of audit.html into the app (external file because the CSP blocks inline scripts).
// A witness invite travels after "#", which browsers never send to a server. Older links used
// "?vs="; they still work and are moved behind the "#" here.
(function () {
  var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  var vs = h.get('vs') || q.get('vs'), no = q.get('case');
  location.replace('./?page=audit' + (/^\d{1,9}$/.test(no || '') ? '&case=' + no : '') + (vs ? '#vs=' + encodeURIComponent(vs) : ''));
})();
