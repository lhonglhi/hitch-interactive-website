/* Hitch Interactive — Email Inquiry modal (bilingual).
   The destination address is not present in page markup or visible copy.
   For production, point FORM_ENDPOINT at a form service / backend to fully
   server-side the address; until then, submission opens the visitor's mail
   client via a runtime-assembled address. */
(function () {
  var ADDR = atob('c2FsZXNAaW50ZWxsaWdlbnRyYWNpbmcuY29t');
  var FORM_ENDPOINT = null; // e.g. 'https://formspree.io/f/XXXX'

  var L = {
    en: {
      titles: { pricing: 'Pricing Request', rental: 'Rental Inquiry', courses: 'Course Inquiry', services: 'Services Inquiry', general: 'Contact Sales' },
      name: 'Your name', email: 'Your email', org: 'Organization (optional)',
      msg: 'Tell us about your needs', send: 'Send inquiry', cancel: 'Cancel',
      note: 'Submitting opens your email app with this inquiry pre-filled.',
      done: 'Your email app should now be open with this inquiry. Press Send there to deliver it. If nothing opened, email us directly at:',
      copy: 'Copy address', copied: 'Copied', close: 'Close', sep: ': '
    },
    zh: {
      titles: { pricing: '产品询价', rental: '租赁咨询', courses: '课程咨询', services: '服务咨询', general: '联系销售' },
      name: '您的姓名', email: '您的邮箱', org: '单位/公司（选填）',
      msg: '请描述您的需求', send: '发送咨询', cancel: '取消',
      note: '提交后将打开您的邮件应用并自动填好本次咨询内容。',
      done: '您的邮件应用应已打开并填好本次咨询，请在邮件里点「发送」。如果没有打开，请直接发邮件到：',
      copy: '复制地址', copied: '已复制', close: '关闭', sep: '：'
    }
  };

  function lang() { return window.__hitchLang === 'zh' ? 'zh' : 'en'; }

  function buildModal() {
    if (document.getElementById('inqModal')) return;
    var wrapDiv = document.createElement('div');
    wrapDiv.id = 'inqModal';
    wrapDiv.className = 'inq-overlay';
    wrapDiv.innerHTML =
      '<div class="inq-box" role="dialog" aria-modal="true">' +
      '<h3 id="inqTitle"></h3>' +
      '<p id="inqProduct" class="inq-prod"></p>' +
      '<input id="inqName" type="text">' +
      '<input id="inqEmail" type="email">' +
      '<input id="inqOrg" type="text">' +
      '<textarea id="inqMsg" rows="4"></textarea>' +
      '<p id="inqNote" class="inq-note"></p>' +
      '<div id="inqDone" class="inq-done"><span id="inqDoneText"></span><b id="inqAddr"></b>' +
      '<button id="inqCopy" class="inq-btn ghost" type="button"></button></div>' +
      '<div class="inq-actions">' +
      '<button id="inqCancel" class="inq-btn ghost" type="button"></button>' +
      '<button id="inqSend" class="inq-btn primary" type="button"></button>' +
      '</div></div>';
    document.body.appendChild(wrapDiv);
    wrapDiv.addEventListener('click', function (e) { if (e.target === wrapDiv) closeInquiry(); });
    document.getElementById('inqCancel').addEventListener('click', closeInquiry);
    document.getElementById('inqSend').addEventListener('click', sendInquiry);
    document.getElementById('inqCopy').addEventListener('click', copyAddr);
    ['inqEmail', 'inqMsg'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () { this.classList.remove('inq-bad'); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeInquiry(); });
  }

  var state = { kind: 'general', product: '' };

  window.openInquiry = function (kind, product) {
    buildModal();
    state.kind = kind || 'general';
    state.product = product || '';
    var t = L[lang()];
    document.getElementById('inqTitle').textContent = t.titles[state.kind] + (state.product ? t.sep + state.product : '');
    document.getElementById('inqProduct').textContent = '';
    document.getElementById('inqName').placeholder = t.name;
    document.getElementById('inqEmail').placeholder = t.email;
    document.getElementById('inqOrg').placeholder = t.org;
    document.getElementById('inqMsg').placeholder = t.msg;
    document.getElementById('inqNote').textContent = FORM_ENDPOINT ? '' : t.note;
    document.getElementById('inqCancel').textContent = t.cancel;
    document.getElementById('inqSend').textContent = t.send;
    document.getElementById('inqDoneText').textContent = t.done;
    document.getElementById('inqCopy').textContent = t.copy;
    document.querySelector('#inqModal .inq-box').classList.remove('sent');
    document.getElementById('inqEmail').classList.remove('inq-bad');
    document.getElementById('inqMsg').classList.remove('inq-bad');
    document.getElementById('inqModal').style.display = 'flex';
    return false;
  };

  window.closeInquiry = function () {
    var m = document.getElementById('inqModal');
    if (m) m.style.display = 'none';
  };

  function copyAddr() {
    var t = L[lang()], btn = document.getElementById('inqCopy');
    function ok() { btn.textContent = t.copied; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ADDR).then(ok, function () {});
    else {
      var r = document.createRange(); r.selectNodeContents(document.getElementById('inqAddr'));
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { if (document.execCommand('copy')) ok(); } catch (e) {}
    }
  }

  function sendInquiry() {
    var t = L[lang()];
    var emailEl = document.getElementById('inqEmail'), msgEl = document.getElementById('inqMsg');
    var name = document.getElementById('inqName').value.trim();
    var email = emailEl.value.trim();
    var org = document.getElementById('inqOrg').value.trim();
    var msg = msgEl.value.trim();
    // 邮箱和需求必填: 空着或邮箱格式不对就标红, 不发
    var badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), badMsg = !msg;
    emailEl.classList.toggle('inq-bad', badEmail);
    msgEl.classList.toggle('inq-bad', badMsg);
    if (badEmail || badMsg) { (badEmail ? emailEl : msgEl).focus(); return; }
    var subject = t.titles[state.kind] + (state.product ? t.sep + state.product : '') + ' [hitchinteractive.com]';
    var body = (name ? 'Name: ' + name + '\r\n' : '') + 'Email: ' + email + '\r\n' +
               (org ? 'Organization: ' + org + '\r\n' : '') + '\r\n' + msg.replace(/\r?\n/g, '\r\n');
    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: subject, name: name, email: email, org: org, message: msg }) })
        .then(function () { closeInquiry(); alert(lang() === 'zh' ? '已发送，谢谢！' : 'Sent. Thank you!'); });
    } else {
      window.location.href = 'mailto:' + ADDR + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      // 访客电脑没装 / 没设邮件应用时 mailto 不会有反应: 弹窗不直接关, 换成「没打开就直接发到这个地址」+ 复制按钮
      document.getElementById('inqAddr').textContent = ADDR;
      document.getElementById('inqCancel').textContent = t.close;
      document.querySelector('#inqModal .inq-box').classList.add('sent');
    }
  }
})();
