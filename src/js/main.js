(() => {
  document.documentElement.classList.add("js");
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Mobiles Menü ---------- */
  const burger = $("[data-burger]");
  const menue = $("[data-menue]");
  const setzeMenue = (offen) => {
    if (offen) menue.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menue.classList.toggle("ist-offen", offen)));
    document.body.classList.toggle("menue-offen", offen);
    burger.setAttribute("aria-expanded", offen);
    burger.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
    if (!offen) setTimeout(() => { if (!menue.classList.contains("ist-offen")) menue.hidden = true; }, 380);
  };
  burger.addEventListener("click", () => setzeMenue(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menue).forEach((a) => a.addEventListener("click", () => setzeMenue(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setzeMenue(false); burger.focus(); }
  });

  /* ---------- Aktiver Menüpunkt ---------- */
  const navLinks = $$(".nav a");
  const abschnitte = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const navBeob = new IntersectionObserver((eintraege) => {
    eintraege.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("ist-aktiv", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  abschnitte.forEach((s) => navBeob.observe(s));

  /* ---------- Einblenden ---------- */
  const zeigen = new IntersectionObserver((eintraege) => {
    eintraege.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("ist-da"); zeigen.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  $$("[data-reveal]").forEach((el) => zeigen.observe(el));

  /* ---------- Ablauf: Maßkette füllt sich beim Scrollen ---------- */
  const ablauf = $("[data-ablauf]");
  const kette = $("[data-kette]");
  const schritte = $$("[data-schritt]");
  const setzeAblauf = () => {
    const r = ablauf.getBoundingClientRect();
    const vh = innerHeight;
    const p = ruhig ? 1 : klemme((vh * 0.85 - r.top) / (r.height * 0.75));
    kette.style.setProperty("--p", p.toFixed(3));
    schritte.forEach((s, i) => s.classList.toggle("ist-da", p >= (i + 0.35) / schritte.length));
  };

  /* ---------- Kopf beim Scrollen ---------- */
  const kopf = $("[data-kopf]");
  let geplant = false;
  const beimScrollen = () => {
    geplant = false;
    kopf.classList.toggle("ist-fest", scrollY > 40);
    setzeAblauf();
  };
  addEventListener("scroll", () => { if (!geplant) { geplant = true; requestAnimationFrame(beimScrollen); } }, { passive: true });
  addEventListener("resize", beimScrollen);
  beimScrollen();

  /* ---------- Anfrage: Thema vorwählen und Mail vorbereiten ---------- */
  const form = $("[data-anfrage]");
  $$("[data-thema]").forEach((a) => a.addEventListener("click", () => {
    const box = $$('input[name="thema"]', form).find((i) => i.value === a.dataset.thema);
    if (box) box.checked = true;
  }));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const daten = new FormData(form);
    const themen = daten.getAll("thema");
    const name = (daten.get("name") || "").trim();
    const tel = (daten.get("telefon") || "").trim();
    const text = (daten.get("nachricht") || "").trim();
    const betreff = "Anfrage über die Website" + (themen.length ? ": " + themen.join(", ") : "");
    const zeilen = [
      "Guten Tag Herr Dorner,",
      "",
      text || "ich interessiere mich für Ihre Leistungen und bitte um Rückmeldung.",
      "",
      themen.length ? "Themen: " + themen.join(", ") : "",
      tel ? "Rückruf unter: " + tel : "",
      "",
      "Viele Grüße",
      name,
    ].filter((z, i, a) => !(z === "" && a[i - 1] === ""));
    const adresse = form.closest("section").querySelector('a[href^="mailto:"]').getAttribute("href").slice(7);
    form.dataset.mailto = "mailto:" + adresse + "?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(zeilen.join("\n"));
    location.href = form.dataset.mailto;
  });
})();
