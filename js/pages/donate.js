/* The card donation form: one time or recurring, from the site's donation campaign. */
import { fetchDefaultCampaign } from "/js/wix/campaigns.js";
import { createDonationStore } from "/js/wix/donation-store.js";
import { esc } from "/js/pages/ui.js";

var box = document.querySelector("[data-donate]");

fetchDefaultCampaign().then(function (campaign) {
  if (!campaign) { box.innerHTML = '<p class="small-note">Card donations aren\'t open right now. Please use PayPal above, or call Ray Terry at <a href="tel:+17047124644">(704) 712-4644</a>.</p>'; return; }
  var o = campaign.options;
  var store = createDonationStore(campaign, {
    paths: { thankYou: "/thank-you.html", campaign: "/donate.html" }
  });
  if (!store.getState().available) { box.innerHTML = '<p class="small-note">Card donations aren\'t open right now. Please use PayPal above.</p>'; return; }

  var h = '<form class="form donate-form" novalidate>';
  if (o.frequencies.length > 1) {
    h += '<div class="field"><span class="field-label">How often</span><div class="pick-row" role="group" aria-label="How often">' +
      o.frequencies.map(function (f) { return '<button type="button" class="pick" data-frequency="' + esc(f.value) + '">' + esc(f.label) + "</button>"; }).join("") + "</div></div>";
  }
  h += '<div class="field"><span class="field-label">Amount</span><div class="pick-row" role="group" aria-label="Amount">' +
    o.presets.map(function (p) { return '<button type="button" class="pick" data-preset="' + p.amount + '">' + esc(p.label) + "</button>"; }).join("") +
    (o.customAmount.enabled ? '<button type="button" class="pick" data-custom>Other amount</button>' : "") + "</div>" +
    '<p class="hint" data-impact hidden></p><p class="err-msg" data-msg="amount" hidden></p></div>';
  if (o.customAmount.enabled) {
    var lim = [o.customAmount.minLabel && "at least " + o.customAmount.minLabel, o.customAmount.maxLabel && "up to " + o.customAmount.maxLabel].filter(Boolean).join(", ");
    h += '<div class="field" data-custom-field hidden><label for="don-custom">Your amount' + (o.currency ? " (" + esc(o.currency) + ")" : "") + '</label>' +
      '<input id="don-custom" name="customAmount" type="text" inputmode="decimal" autocomplete="off"' + (lim ? ' placeholder="' + esc(lim) + '"' : "") + '>' +
      '<p class="err-msg" data-msg="customAmount" hidden></p></div>';
  }
  if (o.askCoverFee) {
    h += '<label class="check"><input type="checkbox" name="coverFee"><span data-fee-label>Add the card processing fee so all of my gift goes to the program.</span></label>';
  }
  if (o.commentsEnabled) {
    h += '<div class="field"><label for="don-note">Add a note <span class="hint">(optional)</span></label><textarea id="don-note" name="note" maxlength="' + o.commentMaxLength + '" style="min-height:90px"></textarea>' +
      '<p class="err-msg" data-msg="note" hidden></p></div>';
  }
  h += '<p class="err-msg" data-msg="frequency" hidden></p><div class="form-status" role="status" aria-live="polite"></div>' +
    '<div><button class="btn btn-primary" type="submit" data-donate-btn>Donate</button></div></form>';
  box.innerHTML = h;

  var form = box.querySelector("form");
  var btn = form.querySelector("[data-donate-btn]");
  var status = form.querySelector(".form-status");
  var customField = form.querySelector("[data-custom-field]");
  var impactEl = form.querySelector("[data-impact]");
  var feeLabel = form.querySelector("[data-fee-label]");

  form.addEventListener("click", function (e) {
    var b = e.target.closest("button.pick");
    if (!b) return;
    if (b.dataset.frequency) store.setFrequency(b.dataset.frequency);
    else if (b.dataset.preset) store.selectPreset(Number(b.dataset.preset));
    else if ("custom" in b.dataset) { store.selectCustom(); setTimeout(function () { var i = form.querySelector("#don-custom"); if (i) i.focus(); }, 0); }
  });
  form.addEventListener("input", function (e) {
    var t = e.target;
    if (t.name === "customAmount") store.setCustomAmount(t.value);
    else if (t.name === "note") store.setNote(t.value);
    else if (t.name === "coverFee") store.setCoverFee(t.checked);
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    store.donate().catch(function () {});
  });

  function render(s) {
    form.querySelectorAll("[data-frequency]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.frequency === s.frequency)); });
    form.querySelectorAll("[data-preset]").forEach(function (b) { b.setAttribute("aria-pressed", String(!s.customMode && Number(b.dataset.preset) === s.presetAmount)); });
    var cb = form.querySelector("[data-custom]");
    if (cb) cb.setAttribute("aria-pressed", String(!!s.customMode));
    if (customField) customField.hidden = !s.customMode;
    var preset = !s.customMode && o.presets.filter(function (p) { return p.amount === s.presetAmount; })[0];
    impactEl.textContent = preset && preset.impact ? preset.impact : "";
    impactEl.hidden = !impactEl.textContent;
    if (feeLabel && s.feeLabel) feeLabel.textContent = "Add " + s.feeLabel + " to cover the card processing fee.";
    form.querySelectorAll("[data-msg]").forEach(function (el) {
      var m = s.showErrors && s.messages[el.dataset.msg];
      el.textContent = m || "";
      el.hidden = !m;
    });
    btn.disabled = s.submitting;
    btn.textContent = s.submitting ? "Redirecting…" : s.buttonLabel;
    status.className = "form-status" + (s.error ? " show warn" : "");
    status.textContent = s.error || "";
  }
  store.subscribe(render);
  render(store.getState());
}).catch(function () {
  box.innerHTML = '<p class="small-note">We couldn\'t load the donation form right now. Please use PayPal above, or try again in a moment.</p>';
});
