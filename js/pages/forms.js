/* Every form on the page whose element carries data-wix-form="<form id>": the fields come from
   the form as set up in the dashboard, and submissions land in the site's form submissions. */
import { createFormStore, FORM_ERROR, otherText, otherValue } from "/js/wix/form-store.js";
import { esc } from "/js/pages/ui.js";

function inputType(control) {
  return { email: "email", url: "url", phone: "tel", password: "password", number: "number", date: "date", time: "time", datetime: "datetime-local" }[control] || "text";
}

function mark(form, f) {
  if (!f.required) return "";
  if (form.requiredIndicator === "NONE") return "";
  return form.requiredIndicator === "TEXT" ? ' <span class="hint">(required)</span>' : ' <span aria-hidden="true">*</span>';
}

function fieldHtml(form, f, s, uid) {
  var id = uid + "-" + f.target.replace(/[^a-z0-9_-]/gi, "_");
  var v = s.values[f.target];
  var label = f.showLabel === false ? "" : esc(f.label) + mark(form, f);
  var labelTag = '<label for="' + id + '"' + (f.showLabel === false ? ' class="sr-only"' : "") + ">" + (label || esc(f.label)) + "</label>";
  var dis = f.readOnly ? " disabled" : "";
  var ph = f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "";
  var desc = f.description ? '<span class="hint">' + esc(f.description) + "</span>" : "";
  var err = '<span class="err-msg" data-err="' + esc(f.target) + '" hidden></span>';
  var name = ' name="' + esc(f.target) + '"';
  var choices = f.choices || [];

  switch (f.control) {
    case "textarea":
      return '<div class="field">' + labelTag + '<textarea id="' + id + '"' + name + ph + dis + (f.validation && f.validation.maxLength ? ' maxlength="' + f.validation.maxLength + '"' : "") + ">" + esc(v || "") + "</textarea>" + desc + err + "</div>";
    case "select":
      return '<div class="field">' + labelTag + '<select id="' + id + '"' + name + dis + '><option value="">Choose…</option>' +
        choices.map(function (c) { return '<option value="' + esc(c.value) + '"' + (v === c.value ? " selected" : "") + ">" + esc(c.label) + "</option>"; }).join("") + "</select>" + desc + err + "</div>";
    case "radio":
    case "checkboxGroup":
    case "tags":
      var t = f.control === "radio" ? "radio" : "checkbox";
      var arr = Array.isArray(v) ? v : [v];
      var other = f.otherOption ? otherText(f, v) : null;
      return '<fieldset class="field choice-group"><legend>' + esc(f.label) + mark(form, f) + "</legend>" +
        choices.map(function (c) { return '<label class="check"><input type="' + t + '"' + name + ' value="' + esc(c.value) + '"' + (arr.indexOf(c.value) >= 0 ? " checked" : "") + dis + "><span>" + esc(c.label) + "</span></label>"; }).join("") +
        (f.otherOption ? '<label class="check"><input type="' + t + '"' + name + ' value="__other"' + (other !== null && other !== undefined ? " checked" : "") + "><span>" + esc(f.otherOption.label || "Other") + '</span></label><input class="other-input" data-other="' + esc(f.target) + '" type="text" value="' + esc(other || "") + '"' + (other === null || other === undefined ? " hidden" : "") + ">" : "") +
        desc + err + "</fieldset>";
    case "checkbox":
      return '<label class="check"><input id="' + id + '" type="checkbox"' + name + (v === true ? " checked" : "") + dis + "><span>" + esc(f.label) + mark(form, f) + "</span></label>" + err;
    case "address":
      return '<fieldset class="field"><legend>' + esc(f.label) + mark(form, f) + "</legend>" +
        (f.addressParts || []).map(function (p) {
          var pid = id + "-" + p.sub, pv = (v || {})[p.sub] || "";
          var pn = ' name="' + esc(f.target + "/" + p.sub) + '"';
          var inner = p.choices
            ? '<select id="' + pid + '"' + pn + '><option value="">Choose…</option>' + p.choices.map(function (c) { return '<option value="' + esc(c.value) + '"' + (pv === c.value ? " selected" : "") + ">" + esc(c.label) + "</option>"; }).join("") + "</select>"
            : '<input id="' + pid + '"' + pn + ' type="text" value="' + esc(pv) + '">';
          return '<div class="field"><label for="' + pid + '">' + esc(p.label || p.sub) + "</label>" + inner + '<span class="err-msg" data-err="' + esc(f.target + "/" + p.sub) + '" hidden></span></div>';
        }).join("") + err + "</fieldset>";
    case "file":
    case "signature":
      return '<div class="field">' + labelTag + '<input id="' + id + '" type="file"' + name + (f.validation && f.validation.accept ? ' accept="' + esc(f.validation.accept) + '"' : "") + (f.validation && f.validation.fileLimit > 1 ? " multiple" : "") + ">" + desc + err + "</div>";
    case "payment":
    case "appointment":
    case "unknown":
      return '<div class="field"><span class="field-label">' + esc(f.label) + '</span><span class="hint">This part of the form isn\'t available here. Please call Ray Terry at (704) 712-4644.</span></div>';
    default:
      var val = v == null ? "" : v;
      var extra = "";
      if (f.control === "number" && f.validation) {
        if (f.validation.minimum != null) extra += ' min="' + f.validation.minimum + '"';
        if (f.validation.maximum != null) extra += ' max="' + f.validation.maximum + '"';
        if (f.validation.multipleOf) extra += ' step="' + f.validation.multipleOf + '"';
      }
      return '<div class="field">' + labelTag + '<input id="' + id + '" type="' + inputType(f.control) + '"' + name + ' value="' + esc(val) + '"' + ph + dis + extra + ">" + desc + err + "</div>";
  }
}

document.querySelectorAll("form[data-wix-form]").forEach(function (formEl, n) {
  var uid = "wf" + n;
  var store = createFormStore({ formId: formEl.getAttribute("data-wix-form") });
  var submitLabel = formEl.getAttribute("data-submit-label") || "Submit";
  var signature = "";

  function fieldByTarget(s, target) {
    return (s.form ? s.form.fields : []).filter(function (f) { return f.target === target; })[0];
  }

  function build(s) {
    var form = s.form;
    var stepId = form.steps[s.step] && form.steps[s.step].id;
    var fields = form.fields.filter(function (f) { return !stepId || !f.stepId || f.stepId === stepId; });
    var last = s.step >= form.steps.length - 1;
    var h = "";
    if (form.steps.length > 1) h += '<p class="small-note">Step ' + (s.step + 1) + " of " + form.steps.length + "</p>";
    h += fields.map(function (f) { return fieldHtml(form, f, s, uid); }).join("");
    h += '<div class="form-status" role="status" aria-live="polite"></div><div class="btn-row" style="margin-top:6px">';
    if (s.step > 0) h += '<button class="btn btn-ghost" type="button" data-prev>' + esc(form.previousText || "Back") + "</button>";
    h += '<button class="btn btn-primary" type="submit" data-go>' + esc(last ? form.submitText || submitLabel : form.nextText || "Next") + ' <span class="arrow" aria-hidden="true">&rarr;</span></button></div>';
    formEl.innerHTML = h;
  }

  function render(s) {
    if (s.outcome) {
      if (s.outcome.url) {
        if (s.outcome.newTab) window.open(s.outcome.url, "_blank", "noopener");
        else { location.href = s.outcome.url; return; }
      }
      var msg = (s.outcome.message || "").trim();
      formEl.innerHTML = '<div class="form-status show ok">' + (msg ? msg.split("\n").map(esc).join("<br>") : "Thanks! We got it and will be in touch soon.") + "</div>";
      if (s.outcome.durationSeconds) setTimeout(function () { signature = ""; store.reset(); }, s.outcome.durationSeconds * 1000);
      signature = "done";
      return;
    }
    if (!s.form) {
      formEl.innerHTML = s.errors[FORM_ERROR]
        ? '<div class="form-status show warn">This form couldn\'t load. Please call Ray Terry at <a href="tel:+17047124644">(704) 712-4644</a>.</div>'
        : '<p class="small-note">Loading the form…</p>';
      signature = "";
      return;
    }
    if (s.closed) {
      formEl.innerHTML = '<div class="form-status show warn">' + esc(s.form.disabledMessage || "This form isn't taking responses right now.") + "</div>";
      signature = "closed";
      return;
    }
    var sig = s.step + "|" + s.form.fields.map(function (f) { return f.target + ":" + (f.choices || []).length + ":" + (f.addressParts || []).length + ":" + f.required; }).join(",");
    if (sig !== signature) { signature = sig; build(s); }
    formEl.querySelectorAll("[data-err]").forEach(function (el) {
      var m = s.errors[el.getAttribute("data-err")];
      el.textContent = m || "";
      el.hidden = !m;
      var ctl = formEl.querySelector('[name="' + CSS.escape(el.getAttribute("data-err")) + '"]');
      if (ctl) { if (m) ctl.setAttribute("aria-invalid", "true"); else ctl.removeAttribute("aria-invalid"); }
    });
    var st = formEl.querySelector(".form-status");
    if (st) { st.className = "form-status" + (s.errors[FORM_ERROR] ? " show warn" : ""); st.textContent = s.errors[FORM_ERROR] || ""; }
    var go = formEl.querySelector("[data-go]");
    if (go) { go.disabled = s.loading; go.setAttribute("aria-busy", String(!!s.loading)); }
  }

  function readGroup(name) {
    return Array.prototype.map.call(formEl.querySelectorAll('input[name="' + CSS.escape(name) + '"]:checked'), function (i) { return i.value; });
  }

  function onChange(e) {
    var t = e.target, s = store.getState();
    if (t.dataset.other !== undefined) {
      var fo = fieldByTarget(s, t.dataset.other);
      if (fo) store.setValue(fo.target, otherValue(fo, t.value));
      return;
    }
    if (!t.name) return;
    var slash = t.name.indexOf("/");
    if (slash > 0 && !fieldByTarget(s, t.name)) {
      var target = t.name.slice(0, slash), sub = t.name.slice(slash + 1), patch = {};
      patch[sub] = t.value;
      store.setValue(target, Object.assign({}, s.values[target], patch));
      return;
    }
    var f = fieldByTarget(s, t.name);
    if (!f) return;
    if (f.control === "checkbox") store.setValue(f.target, t.checked);
    else if (f.control === "file" || f.control === "signature") store.setValue(f.target, Array.from(t.files || []));
    else if (f.control === "number") store.setValue(f.target, t.value === "" ? "" : Number(t.value));
    else if (f.control === "radio" || f.control === "checkboxGroup" || f.control === "tags") {
      var vals = f.control === "radio" ? [t.value] : readGroup(f.target);
      var otherBox = formEl.querySelector('[data-other="' + CSS.escape(f.target) + '"]');
      var usesOther = vals.indexOf("__other") >= 0;
      if (otherBox) otherBox.hidden = !usesOther;
      var real = vals.filter(function (x) { return x !== "__other"; });
      if (usesOther) store.setValue(f.target, otherValue(f, otherBox ? otherBox.value : ""));
      else store.setValue(f.target, f.control === "radio" ? (real[0] || "") : real);
    } else store.setValue(f.target, t.value);
  }

  formEl.addEventListener("input", onChange);
  formEl.addEventListener("change", function (e) {
    var t = e.target;
    if (t.type === "radio" || t.type === "checkbox" || t.type === "file" || t.tagName === "SELECT") onChange(e);
  });
  formEl.addEventListener("focusout", function (e) {
    var t = e.target;
    if (t.name && fieldByTarget(store.getState(), t.name)) store.validate(t.name);
  });
  formEl.addEventListener("click", function (e) {
    if (e.target.closest("[data-prev]")) store.previous();
  });
  formEl.addEventListener("submit", function (e) {
    var s = store.getState();
    if (s.form && s.step < s.form.steps.length - 1) store.next(e);
    else store.submit(e);
  });

  store.subscribe(render);
  render(store.getState());
  store.start();
});
