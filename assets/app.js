line1
  line2 ทดสอบ
/* e-Office Student — ตัวเชื่อมกับ Google Apps Script */
(function () {
  // URL ของเว็บแอป Apps Script (ลงท้ายด้วย /exec)
  var API_URL = 'https://script.google.com/macros/s/AKfycbxxJJsqJPHjsJEfswuNVTFYHCmJwdAkBwJqEjAtA2p7Aslf5T1rA_6FuKnxl57sUcw/exec';

  function api(action, payload) {
    return fetch(API_URL, {
      method: 'POST',
      // ใช้ text/plain เพื่อไม่ให้เบราว์เซอร์ส่ง preflight (Apps Script ไม่รองรับ OPTIONS)
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: action, payload: payload || {} }),
      redirect: 'follow'
    })
      .then(function (r) {
        if (!r.ok) throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ (' + r.status + ')');
        return r.json();
      })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error || 'เกิดข้อผิดพลาด');
        return j.data;
      });
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  function toast(type, title, text) {
    var wrap = document.getElementById('toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toasts'; wrap.className = 'toasts'; document.body.appendChild(wrap); }
    var t = document.createElement('div');
    t.className = 'toast' + (type === 'error' ? ' toast--error' : '');
    t.innerHTML = '<div class="toast__icon">' + (type === 'error' ? '!' : '✓') + '</div>' +
      '<div class="toast__body"><div class="toast__title">' + esc(title) + '</div><div class="toast__text">' + esc(text) + '</div></div>';
    wrap.appendChild(t);
    setTimeout(function () { t.classList.add('show'); }, 20);
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 350); }, 3800);
  }

  // สถานะคำขอ → badge
  function has(v, s) { return String(v || '').indexOf(s) !== -1; }
  function statusBadge(s) {
    var c = has(s, '✅') ? 'b-approved' : has(s, '❌') ? 'b-rejected' : has(s, '⏳') ? 'b-pending' : 'b-other';
    return '<span class="badge ' + c + '">' + esc(s || '—') + '</span>';
  }
  function docBadge(s) {
    var c = has(s, 'เสร็จสิ้น') ? 'b-done' : has(s, 'กำลังดำเนิน') ? 'b-working' : has(s, 'รอดำเนินการ') ? 'b-docpending' : 'b-other';
    return '<span class="badge ' + c + '">' + esc(s || '—') + '</span>';
  }

  var TOKEN_KEY = 'eoffice_admin_token';
  window.EO = {
    api: api, esc: esc, toast: toast, has: has,
    statusBadge: statusBadge, docBadge: docBadge,
    token: function () { try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } },
    setToken: function (t) { try { t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY); } catch (e) {} }
  };
})();
