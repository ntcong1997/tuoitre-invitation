(() => {
  const EVENT_START = new Date("2026-12-19T08:30:00+07:00");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Get guest info from URL ---------- */
  const urlParams = new URLSearchParams(window.location.search);
  const guestName = urlParams.get('name') || urlParams.get('guest') || '';
  const invitationCode = urlParams.get('code') || '';
  
  // Display guest name if available
  if (guestName) {
    // Chỉ thay tên ở các vị trí ngoài form (ticket, lời chào)
    $$('.js-name-display').forEach((el) => {
      el.textContent = guestName;
    });
    
    // Show name on ticket stub
    const stubName = $('.js-guest-name');
    if (stubName) stubName.textContent = guestName.toUpperCase();
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: 0.2 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Countdown ---------- */
  const cd = $("#countdown");
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let diff = EVENT_START - Date.now();
    if (diff <= 0) { cd.innerHTML = "<p>Sự kiện đang diễn ra — hẹn gặp bạn tại Hội trường tầng 2!</p>"; return clearInterval(timer); }
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    $('[data-cd="d"]', cd).textContent = pad(d);
    $('[data-cd="h"]', cd).textContent = pad(h);
    $('[data-cd="m"]', cd).textContent = pad(m);
    $('[data-cd="s"]', cd).textContent = pad(Math.floor(diff / 1e3));
  };
  const timer = setInterval(tick, 1000); tick();

  /* ---------- Add to calendar ---------- */
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tuoi Tre//Welcome//VI", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", "UID:welcome-to-tuoitre-20261219@tuoitre", "DTSTAMP:20261201T000000Z",
    "DTSTART:20261219T013000Z", "DTEND:20261219T043000Z",
    "SUMMARY:Welcome to Tuổi Trẻ", "LOCATION:Hội trường tầng 2 - Báo Tuổi Trẻ",
    "DESCRIPTION:Hãy cùng tham gia và mang đến câu chuyện của riêng mình!",
    "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:Welcome to Tuổi Trẻ", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  $$(".js-ics").forEach((b) => b.addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "welcome-to-tuoi-tre.ics" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }));

  /* ---------- Filmstrip + lightbox ---------- */
  const strip = $("#strip");
  $$(".strip-nav button").forEach((b) => b.addEventListener("click", () => {
    strip.scrollBy({ left: Number(b.dataset.dir) * strip.clientWidth * 0.8, behavior: "smooth" });
  }));
  const lb = $("#lightbox"), lbImg = $("img", lb), lbCap = $(".lightbox__cap", lb);
  const closeLb = () => { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; };
  $$(".frame").forEach((f) => f.addEventListener("click", () => {
    const img = $("img", f);
    lbImg.src = img.src; lbImg.alt = img.alt; lbCap.textContent = f.dataset.caption || img.alt;
    lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
  }));
  lb.addEventListener("click", (e) => { if (e.target !== lbImg) closeLb(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

  /* =========================================================
     RSVP FORM
     ========================================================= */
  const form = $("#rsvpForm");
  const submitRow = $(".submit-row", form);
  const submitBtn = $("#submitBtn");
  const formError = $("#formError");
  const doneYes = $("#doneYes"), doneNo = $("#doneNo");

  const val = (name) => (form.elements[name]?.value || "").trim();
  const checked = (name) => $$(`input[name="${name}"]:checked`, form).map((i) => i.value);
  const attending = () => checked("attending")[0];

  // Branching: Có → show full form; Không → only reason
  $$('input[name="attending"]', form).forEach((r) => r.addEventListener("change", () => {
    $$(".branch", form).forEach((b) => (b.hidden = b.dataset.branch !== attending()));
    submitRow.hidden = false;
    submitBtn.textContent = attending() === "Có" ? "Gửi xác nhận tham dự" : "Gửi phản hồi";
    clearErr("attending");
  }));

  // "Khác / Ý kiến khác" → reveal free-text input
  const syncOthers = () => $$("[data-other]", form).forEach((inp) => {
    const other = form.elements[inp.dataset.other];
    other.hidden = !inp.checked;
    if (inp.checked && document.activeElement === inp) other.focus();
  });
  form.addEventListener("change", syncOthers);

  // Errors
  const showErr = (key) => { const e = $(`[data-err="${key}"]`, form); e.classList.add("is-shown"); e.closest(".q").classList.add("has-err"); return e; };
  const clearErr = (key) => { const e = $(`[data-err="${key}"]`, form); if (!e) return; e.classList.remove("is-shown"); e.closest(".q").classList.remove("has-err"); };
  form.addEventListener("input", (e) => {
    const n = e.target.name;
    clearErr(n === "keywords" ? "keywords" : n === "tenureOther" ? "tenure" : n === "expectationsOther" ? "expectations" : n);
  });

  const validate = () => {
    const errs = [];
    const a = attending();
    if (!a) errs.push(showErr("attending"));
    if (a === "Không" && !val("reason")) errs.push(showErr("reason"));
    if (a === "Có") {
      const t = checked("tenure")[0];
      if (!t || (t === "Khác" && !val("tenureOther"))) errs.push(showErr("tenure"));
      if (!checked("attendedBefore").length) errs.push(showErr("attendedBefore"));
      const ex = checked("expectations");
      if (!ex.length || (ex.includes("Ý kiến khác") && !val("expectationsOther"))) errs.push(showErr("expectations"));
      if (!val("keywords")) errs.push(showErr("keywords"));
    }
    if (errs.length) errs[0].closest(".q").scrollIntoView({ behavior: "smooth", block: "center" });
    return !errs.length;
  };

  const collect = () => {
    const a = attending();
    const base = { 
      timestamp: new Date().toISOString(), 
      attending: a,
      fullName: guestName || 'Khách mời',
      invitationCode: invitationCode
    };
    if (a === "Không") return { ...base, reason: val("reason") };
    const tenure = checked("tenure")[0];
    const ex = checked("expectations");
    return {
      ...base,
      tenure: tenure === "Khác" ? `Khác: ${val("tenureOther")}` : tenure,
      attendedBefore: checked("attendedBefore")[0],
      expectations: ex.map((x) => (x === "Ý kiến khác" ? `Khác: ${val("expectationsOther")}` : x)).join(" | "),
      keywords: val("keywords"),
      message: val("message"),
    };
  };

  const send = async (data) => {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) {
      const all = JSON.parse(localStorage.getItem("wtt-rsvp") || "[]");
      all.push(data); localStorage.setItem("wtt-rsvp", JSON.stringify(all));
      console.warn("[RSVP] Chưa cấu hình Supabase — phản hồi chỉ lưu trên trình duyệt:", data);
      return;
    }

    // Chuẩn bị dữ liệu gửi đến Supabase
    const payload = {
      attending: data.attending,
      reason: data.reason || null,
      full_name: data.fullName || null,
      invitation_code: data.invitationCode || null,
      tenure: data.tenure || null,
      attended_before: data.attendedBefore || null,
      expectations: data.expectations || null,
      keywords: data.keywords || null,
      message: data.message || null,
      user_agent: navigator.userAgent
    };

    // Gửi đến Supabase
    console.log("[RSVP] Sending to Supabase:", config.url);
    console.log("[RSVP] Payload:", payload);
    
    const response = await fetch(`${config.url}/rest/v1/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": config.anonKey,
        "Authorization": `Bearer ${config.anonKey}`,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(payload)
    });

    console.log("[RSVP] Response status:", response.status);
    
    if (!response.ok) {
      const error = await response.text();
      console.error("[RSVP] Supabase error:", error);
      console.error("[RSVP] Response headers:", [...response.headers.entries()]);
      throw new Error("Không thể gửi phản hồi");
    }
    
    console.log("[RSVP] Success!");
  
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.hidden = true;
    if (!validate()) return;
    const data = collect();
    submitBtn.disabled = true; submitBtn.textContent = "Đang gửi…";
    try {
      await send(data);
      
      // Mark invitation as responded (if code exists)
      if (invitationCode && window.SUPABASE_CONFIG) {
        try {
          await fetch(`${window.SUPABASE_CONFIG.url}/rest/v1/invitations?invitation_code=eq.${invitationCode}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'apikey': window.SUPABASE_CONFIG.anonKey,
              'Authorization': `Bearer ${window.SUPABASE_CONFIG.anonKey}`,
              'Prefer': 'return=minimal'
            },
            body: JSON.stringify({ responded: true })
          });
        } catch (err) {
          console.warn('Could not mark invitation as responded:', err);
        }
      }
      
      form.hidden = true;
      if (data.attending === "Có") {
        $$('[data-fill="name"]', doneYes).forEach((el) => (el.textContent = data.fullName));
        doneYes.hidden = false;
      } else {
        doneNo.hidden = false;
      }
      $(".rsvp__card").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      console.error(err);
      formError.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = attending() === "Có" ? "Gửi xác nhận tham dự" : "Gửi phản hồi";
    }
  });

  $$(".js-reset").forEach((b) => b.addEventListener("click", () => {
    doneYes.hidden = doneNo.hidden = true;
    form.hidden = false;
    $(".rsvp__card").scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  /* ---------- Background music ---------- */
  const music = $("#bgMusic");
  const musicBtn = $("#musicBtn");
  const iconPlay = $(".music-icon--play", musicBtn);
  const iconPause = $(".music-icon--pause", musicBtn);

  const setPlaying = (playing) => {
    musicBtn.classList.toggle("is-playing", playing);
    iconPlay.hidden = playing;
    iconPause.hidden = !playing;
    musicBtn.setAttribute("aria-label", playing ? "Dừng nhạc nền" : "Phát nhạc nền");
  };

  if (music && musicBtn) {
    music.volume = 0.35;

    // Autoplay on first user interaction
    const tryAutoplay = () => {
      music.play().then(() => {
        setPlaying(true);
      }).catch(() => {});
      document.removeEventListener("click", tryAutoplay);
      document.removeEventListener("scroll", tryAutoplay);
      document.removeEventListener("keydown", tryAutoplay);
    };
    document.addEventListener("click", tryAutoplay);
    document.addEventListener("scroll", tryAutoplay);
    document.addEventListener("keydown", tryAutoplay);

    musicBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (music.paused) {
        music.play().then(() => setPlaying(true)).catch(() => {});
      } else {
        music.pause();
        setPlaying(false);
      }
    });
  }
})();
