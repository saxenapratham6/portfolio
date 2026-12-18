(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Footer year
  const yr = $("#yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // Local time in San Diego
  const clock = $("#clock");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Los_Angeles" });
    const tick = () => { clock.textContent = fmt.format(new Date()) + " PT"; };
    tick();
    setInterval(tick, 30000);
  }

  // Toast
  const toast = $("#toast");
  let toastTimer;
  const say = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  };

  // Copy email
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      say("Email copied");
    } catch {
      location.href = "mailto:" + text;
    }
  };
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy)));

  // Active section in the side nav
  const links = $$(".toc a");
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window && links.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove("on"));
        byId.get(e.target.id)?.classList.add("on");
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  // Command palette
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (isMac) $$("kbd.mod").forEach((k) => (k.textContent = "⌘"));

  const dlg = $("#palette");
  const q = $("#pal-q");
  const list = $("#pal-list");
  if (!dlg || typeof dlg.showModal !== "function") return;

  const root = document.body.dataset.root ?? "";
  const go = (id) => () => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    else location.href = (root || "./") + "#" + id;
  };
  const visit = (path) => () => { location.href = root + path; };
  const open = (url) => () => window.open(url, "_blank", "noopener");
  const items = [
    { label: "About", hint: "01", run: go("about") },
    { label: "Work", hint: "02", run: go("work") },
    { label: "Research", hint: "03", run: go("research") },
    { label: "Projects", hint: "04", run: go("projects") },
    { label: "Toolkit and education", hint: "05", run: go("toolkit") },
    { label: "Writing", hint: "06", run: go("writing") },
    { label: "Contact", hint: "07", run: go("contact") },
    { label: "All writing", hint: "blog", run: visit("blog") },
    { label: "Read: An AI tutor that won't write your code", hint: "post", run: visit("blog/tutor-that-wont-code") },
    { label: "Read: Tools that talk: building a voice agent's backend", hint: "post", run: visit("blog/voice-agent-tools") },
    { label: "Read: Checking every claim a RAG answer makes", hint: "post", run: visit("blog/claim-check-rag") },
    { label: "Read: An agent harness you can read in one sitting", hint: "post", run: visit("blog/relay-agent-harness") },
    { label: "Read: Do agents learn the rule, or a shortcut?", hint: "post", run: visit("blog/rules-or-shortcuts") },
    { label: "Read: Building an AI detective", hint: "post", run: visit("blog/ai-detective") },
    { label: "Read: What a forward deployed engineer actually does", hint: "post", run: visit("blog/what-an-fde-does") },
    { label: "Read: Voice AI and the half-second problem", hint: "post", run: visit("blog/voice-ai-latency") },
    { label: "Read: Why AI labs are guarding their homework", hint: "post", run: visit("blog/distillation-security") },
    { label: "Read: Managed agents", hint: "post", run: visit("blog/managed-agents") },
    { label: "Read: Deterministic rails, a thin layer of AI", hint: "post", run: visit("blog/deterministic-rails") },
    { label: "Read: On-policy distillation, explained", hint: "post", run: visit("blog/on-policy-distillation") },
    { label: "Copy email address", hint: "action", run: () => copy("saxenapratham6@gmail.com") },
    { label: "Open GitHub", hint: "link", run: open("https://github.com/saxenapratham6") },
    { label: "Open LinkedIn", hint: "link", run: open("https://www.linkedin.com/in/pratham-saxena-b32594208/") },
  ];
  let shown = items;
  let sel = 0;

  const render = () => {
    const term = q.value.trim().toLowerCase();
    shown = items.filter((i) => i.label.toLowerCase().includes(term));
    sel = Math.min(sel, Math.max(shown.length - 1, 0));
    list.replaceChildren(...shown.map((it, i) => {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(i === sel));
      li.textContent = it.label;
      const s = document.createElement("small");
      s.textContent = it.hint;
      li.append(s);
      li.addEventListener("mousemove", () => { if (sel !== i) { sel = i; render(); } });
      li.addEventListener("click", () => choose(i));
      return li;
    }));
  };
  const choose = (i) => {
    const it = shown[i];
    dlg.close();
    if (it) it.run();
  };
  const show = () => {
    if (dlg.open) return;
    q.value = ""; sel = 0; render();
    dlg.showModal();
    q.focus();
  };

  $$("[data-open-palette]").forEach((b) => b.addEventListener("click", show));
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); dlg.open ? dlg.close() : show(); }
  });
  q.addEventListener("input", () => { sel = 0; render(); });
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); render(); }
    else if (e.key === "Enter") { e.preventDefault(); choose(sel); }
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
})();
