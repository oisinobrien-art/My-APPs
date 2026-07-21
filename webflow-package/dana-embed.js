/* Daná interactions — paste into Webflow: page settings → Custom Code → Footer Code, wrapped in <script></script>.
   Powers the Switch and CaptureMethodTabs classes from dana-components.css without any framework. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.dana-switch').forEach(function (el) {
    el.addEventListener('click', function () { el.classList.toggle('is-on'); });
  });

  document.querySelectorAll('.dana-capture-tabs').forEach(function (group) {
    group.querySelectorAll('.dana-capture-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        group.querySelectorAll('.dana-capture-tab').forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        // Optional: show/hide matching panels via data-capture-panel="photo|voice|upload|type"
        var key = tab.getAttribute('data-capture-key');
        document.querySelectorAll('[data-capture-panel]').forEach(function (p) {
          p.style.display = p.getAttribute('data-capture-panel') === key ? '' : 'none';
        });
      });
    });
  });
});
