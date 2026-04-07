/**
 * app.js — synchronous bootstrap, zero fetch(), works on any hosting.
 */
(function () {
  try {
    DataService.init().then(function(){
      HomePage.render();
      TeachersPage.init();
      PostsPage.init();
      PostFormPage.init();
      TutorFormPage.init();
      var wa  = DataService.getWhatsApp();
      var fab = document.getElementById('wa-fab');
      if (fab && wa) {
        fab.onclick = function () {
          UI.openWhatsApp(wa, 'আমি টিউশনের ব্যাপারে যোগাযোগ করতে চাই।');
        };
      }
    }).catch(function(err){ throw err; });
  } catch (err) {
    console.error('[App] Boot error:', err);
    document.body.innerHTML =
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'min-height:100vh;font-family:sans-serif;padding:32px;text-align:center;color:#475569;">' +
      '<div style="font-size:48px;margin-bottom:16px;">⚠️</div>' +
      '<div style="font-size:18px;font-weight:700;margin-bottom:8px;">লোড হয়নি</div>' +
      '<div style="font-size:14px;color:#94A3B8;">' + (err && err.message || '') + '</div>' +
      '<button onclick="location.reload()" style="margin-top:20px;padding:12px 24px;' +
      'background:#0F766E;color:#fff;border:none;border-radius:12px;font-size:14px;cursor:pointer;">' +
      '🔄 আবার চেষ্টা করুন</button></div>';
  }
})();
