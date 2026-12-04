// The Request Access window. ENDPOINT is where requests are posted (Marta's Google Sheet script, see Google Sheet script.txt).
// Until it is set, sending opens a prefilled email to Igar, so no request is lost.
(() => {
  const ENDPOINT = "";
  const TO = "Igar@mindscriber.com";
  const dialog = document.getElementById("request");
  const form = document.getElementById("request-form");
  const note = document.getElementById("request-note");
  const steps = dialog.querySelectorAll(".modal-step");
  const show = (name) => steps.forEach((s) => { s.hidden = s.dataset.step !== name; });

  const open = (e) => {
    e?.preventDefault();
    show("form");
    note.textContent = "";
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
  };
  const close = () => (dialog.close ? dialog.close() : dialog.removeAttribute("open"));

  document.querySelectorAll("[data-open-request]").forEach((a) => a.addEventListener("click", open));
  dialog.querySelector("[data-close]").addEventListener("click", close);
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  if (location.hash === "#request") open();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // a bot filled the hidden field
    const missing = [...form.querySelectorAll("[required]")].find((f) => !f.value.trim() || !f.checkValidity());
    if (missing) { note.textContent = missing.name === "email" && missing.value ? "Please enter a valid work email." : "Please fill in all fields."; missing.focus(); return; }
    delete data.website;
    if (!ENDPOINT) {
      const body = `Full name: ${data.name}\nCompany: ${data.company}\nWork email: ${data.email}\nRole: ${data.role}`;
      location.href = `mailto:${TO}?subject=${encodeURIComponent("Enterprise access: " + data.company)}&body=${encodeURIComponent(body)}`;
      form.reset();
      show("thanks");
      return;
    }
    note.textContent = "Sending…";
    try {
      if (ENDPOINT.includes("script.google.com")) {
        // Marta's Google Sheet script (3 Dec): saves a row and emails Igar. Plain text, so the browser sends it without a preflight.
        await fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: JSON.stringify({ ...data, page: location.href }) });
        form.reset();
        show("thanks");
        return;
      }
      const r = await fetch(ENDPOINT, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      show("thanks");
    } catch {
      note.textContent = `Something went wrong. Please email ${TO}.`;
    }
  });
})();
