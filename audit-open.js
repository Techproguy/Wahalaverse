// Sends visitors of audit.html into the app (external file because the CSP blocks inline scripts).
(function () {
  var vs = new URLSearchParams(location.search).get('vs');
  location.replace('./?page=audit' + (vs ? '&vs=' + encodeURIComponent(vs) : ''));
})();
