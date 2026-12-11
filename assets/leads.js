// Sends every lead form on the site to the server, where it appears in the admin panel (Leads).
// Any <form data-lead="waitlist|contact|newsletter"> is handled automatically.
(function () {
  window.ENTHALPY_sendLead = function (data) {
    data.page = location.pathname;
    return fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (body) {
        if (!r.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
        return body;
      });
    });
  };

  var THANKS = {
    waitlist: "You're on the waitlist. We'll message you on WhatsApp before we open.",
    contact: "Thank you. We'll get back to you within one working day.",
    newsletter: "You're subscribed. Look out for our next email."
  };

  function addHoneypot(form) {
    if (form.querySelector('[name="website"]')) return;
    var hp = document.createElement('div');
    hp.className = 'hp-field';
    hp.setAttribute('aria-hidden', 'true');
    hp.innerHTML = '<label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>';
    form.appendChild(hp);
  }

  function bind(form) {
    if (form.__leadBound) return;
    form.__leadBound = true;
    addHoneypot(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var type = form.getAttribute('data-lead');
      var btn = form.querySelector('button[type="submit"], button:not([type])');
      var msg = form.querySelector('.lead-msg');
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'lead-msg';
        msg.setAttribute('role', 'status');
        form.appendChild(msg);
      }
      var data = { type: type, source: form.getAttribute('data-source') || '' };
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === 'submit' || el.type === 'button') return;
        if (el.type === 'checkbox') data[el.name] = el.checked;
        else data[el.name] = el.value;
      });
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      msg.className = 'lead-msg';
      msg.textContent = '';
      window.ENTHALPY_sendLead(data).then(function () {
        msg.className = 'lead-msg ok';
        msg.textContent = THANKS[type] || 'Thank you, we have your details.';
        form.reset();
        if (window.dataLayer) window.dataLayer.push({ event: 'lead_submit', lead_type: type });
      }).catch(function (err) {
        msg.className = 'lead-msg err';
        msg.textContent = err.message;
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('form[data-lead]'), bind); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
