document.addEventListener("DOMContentLoaded", () => {
  // ================================
  // Theme Switcher
  // ================================
  const themeToggle = document.getElementById("theme-toggle");
  const root = document.documentElement;

  function syncThemeControl() {
    const isLight = root.dataset.theme === "light";
    if (!themeToggle) return;
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    themeToggle.setAttribute("title", isLight ? "Switch to dark mode" : "Switch to light mode");
  }

  syncThemeControl();
  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = nextTheme;
    try { localStorage.setItem("portfolio-theme", nextTheme); } catch (_) {}
    syncThemeControl();
  });

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ================================
  // 1. Ambient Neural Particle Canvas
  // ================================
  const canvas = document.getElementById("neural-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const nodeCount = Math.min(55, Math.floor((width * height) / 26000));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8,
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function animateCanvas() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(34, 211, 238, 0.45)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 140) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animateCanvas);
    }
    animateCanvas();
  }

  // ================================
  // 2. Bento Card Radial Spotlight
  // ================================
  document.querySelectorAll(".bento-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
  });

  // ================================
  // 3. Toast Notification
  // ================================
  const toastEl = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied to clipboard: ${text}`);
      } catch {
        showToast(`Copy value: ${text}`);
      }
    });
  });

  // ================================
  // 4. Interactive Hero Terminal
  // ================================
  const termOutput = document.getElementById("terminal-output");
  const termForm = document.getElementById("terminal-form");
  const termInput = document.getElementById("terminal-input");

  const termCommands = {
    help: () =>
      `Available commands: <span class="key">whoami</span>, <span class="key">metrics</span>, <span class="key">stack</span>, <span class="key">experience</span>, <span class="key">projects</span>, <span class="key">contact</span>, <span class="key">clear</span>`,
    whoami: () =>
      `Akash Mishra — Machine Learning Engineer @ TCS (Noida, India). B.Tech CSE (Data Science), DCRUST. 500+ LeetCode problems solved.`,
    metrics: () =>
      `• 38% PR triage speedup (60 → 37 min) via XGBoost/LightGBM<br>• 16% HFT backtesting speedup @ Pranjali Growcap<br>• 30% RAG retrieval efficiency boost (SmartDoc)<br>• 83% U-Net segmentation accuracy over 400 epochs`,
    stack: () =>
      `Languages: Python, C++, SQL<br>ML/DL: PyTorch, TensorFlow, XGBoost, LightGBM, Scikit-learn, Hugging Face<br>LLMs/RAG: LangChain, LLaMA.cpp, OpenAI API, FAISS, ChromaDB, Pinecone<br>Cloud: AWS (S3, Lambda, EC2, Glue), GCP, Docker`,
    experience: () =>
      `1. TCS — Machine Learning Engineer (Mar 2026 – Present)<br>2. Pranjali Growcap Pvt. Ltd. (HFT) — Data Science Intern (Mar 2025 – Jun 2025)<br>3. Feynn Labs — Data Science Intern (May 2024 – Jul 2024)`,
    projects: () =>
      `• SmartDoc Assistant (RAG, Vector DB, Streamlit, LLM)<br>• U-Net Based Image Segmentation (PyTorch/CV, IoU & Dice)`,
    contact: () =>
      `Email: aakuakash091@gmail.com<br>LinkedIn: linkedin.com/in/akashmishra190 | GitHub: github.com/akash19-tech`,
  };

  function runTermCommand(rawCmd) {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd || !termOutput) return;

    if (cmd === "clear") {
      termOutput.innerHTML = `<div class="term-hint">Terminal cleared. Type <span class="cmd-chip" data-cmd="help">help</span> for commands.</div>`;
      bindTermChips();
      return;
    }

    const line = document.createElement("div");
    line.className = "term-line";
    line.innerHTML = `<span class="term-prompt">$</span> ${cmd.replace(/</g, "&lt;")}`;
    termOutput.appendChild(line);

    const res = document.createElement("div");
    res.className = "term-json";
    res.innerHTML = termCommands[cmd]
      ? termCommands[cmd]()
      : `<span style="color:#f87171">Command not found:</span> ${cmd}. Type <span class="cmd-chip" data-cmd="help">help</span>.`;
    termOutput.appendChild(res);
    termOutput.scrollTop = termOutput.scrollHeight;
    bindTermChips();
  }

  function bindTermChips() {
    document.querySelectorAll(".cmd-chip").forEach((chip) => {
      chip.onclick = () => runTermCommand(chip.dataset.cmd);
    });
  }
  bindTermChips();

  if (termForm) {
    termForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runTermCommand(termInput.value);
      termInput.value = "";
    });
  }

  // ================================
  // 5. Experience Data & Tabs
  // ================================
  const experiences = {
    tcs: {
      role: "Machine Learning Engineer",
      company: "TCS",
      period: "March 2026 – Current",
      location: "Noida, India",
      bullets: [
        "Developed ML-driven PR classification and prioritization workflows using <strong>XGBoost</strong> and <strong>LightGBM</strong>, reducing processing time from <strong>60 to 37 minutes (38% improvement)</strong> through intelligent workflow automation.",
        "Applied <strong>Scikit-learn</strong> and Python-based data processing techniques for classification and decision support, identifying routine requests for automated processing while flagging critical cases for human review.",
        "Leveraged <strong>AWS S3, Lambda, EC2, and Glue</strong> to support cloud-based data processing and automation workflows, contributing to scalable and efficient business operations.",
      ],
      tags: ["XGBoost", "LightGBM", "Scikit-learn", "Python", "AWS S3", "AWS Lambda", "EC2", "AWS Glue"],
    },
    hft: {
      role: "Data Science Intern",
      company: "Pranjali Growcap Pvt. Ltd. (HFT)",
      period: "March 2025 – June 2025",
      location: "New Delhi, India",
      bullets: [
        "Enhanced algorithmic trading strategies through quantitative analysis, statistical modelling, and alpha-decay analysis using <strong>Python, Pandas, NumPy, and Statsmodels</strong>, improving data-driven strategy evaluation.",
        "Optimized the firm’s Python-based backtesting framework, achieving a <strong>16% performance improvement</strong>; developed and deployed real-time dashboards using <strong>Streamlit</strong> and <strong>Plotly</strong> to monitor strategy performance and execution metrics.",
        "Backtested strategies on historical Tick and OHLCV data using <strong>TA-Lib</strong> indicators (<strong>RSI, MACD, SuperTrend</strong>), applying statistical and ML-based parameter optimization to improve trading signals.",
      ],
      tags: ["Python", "Pandas", "NumPy", "Statsmodels", "TA-Lib", "Streamlit", "Plotly", "Quant ML"],
    },
    feynn: {
      role: "Data Science Intern",
      company: "Feynn Labs",
      period: "May 2024 – July 2024",
      location: "Remote",
      bullets: [
        "Executed end-to-end data preprocessing, feature engineering, and exploratory data analysis using <strong>Python, Pandas, NumPy, and SciPy</strong>; created interactive visualizations with <strong>Plotly</strong> and <strong>Matplotlib</strong> to derive actionable business insights.",
        "Developed supervised and unsupervised ML models using <strong>Scikit-learn</strong>, including <strong>K-Means clustering</strong> for customer segmentation and business analysis; applied model evaluation techniques to support data-driven recommendations.",
      ],
      tags: ["Python", "Scikit-learn", "K-Means", "Pandas", "SciPy", "Plotly", "Matplotlib"],
    },
  };

  const expPanel = document.getElementById("exp-panel");
  const expTabs = document.querySelectorAll(".exp-tab");

  function renderExp(key) {
    const data = experiences[key];
    if (!data || !expPanel) return;
    expPanel.innerHTML = `
      <div class="exp-panel-header">
        <div>
          <h3 class="exp-panel-role">${data.role} <span class="exp-panel-company">@ ${data.company}</span></h3>
          <div class="exp-panel-meta mono">${data.period} · ${data.location}</div>
        </div>
      </div>
      <ul class="exp-bullets">
        ${data.bullets.map((b) => `<li>${b}</li>`).join("")}
      </ul>
      <div class="tag-row">
        ${data.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
      </div>
    `;
  }

  renderExp("tcs");
  expTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      expTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      renderExp(tab.dataset.exp);
    });
  });

  // ================================
  // 6. Skills Filter
  // ================================
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;

      skillCards.forEach((card) => {
        if (filter === "all" || card.dataset.cat === filter) {
          card.style.display = "";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // ================================
  // 7. Scroll Reveal & Metric Counters
  // ================================
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => entry.target.classList.add("visible"), Number(delay));
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.target);
        const duration = 1100;
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * target);
          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = target;
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll(".counter").forEach((c) => counterObserver.observe(c));

  // ================================
  // 8. Scroll Progress & Section Navigation
  // ================================
  const scrollProgress = document.getElementById("scroll-progress");
  const sectionDots = [...document.querySelectorAll(".section-dot")];
  const trackedSections = [...document.querySelectorAll("#hero, #experience, #projects, #skills, #credentials, #contact")];

  function updateScrollFeatures() {
    const scrollMax = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollMax > 0 ? (window.scrollY / scrollMax) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
  }

  trackedSections.forEach((section) => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            sectionDots.forEach((dot) => dot.classList.toggle("active", dot.dataset.section === entry.target.id));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    observer.observe(section);
  });
  window.addEventListener("scroll", updateScrollFeatures, { passive: true });
  updateScrollFeatures();

  // ================================
  // 9. Core Proficiency Animation
  // ================================
  document.querySelectorAll(".proficiency-item").forEach((item) => {
    item.style.setProperty("--level", `${item.dataset.level}%`);
  });

  // ================================
  // 10. Certification Carousel
  // ================================
  const certCarousel = document.getElementById("cert-carousel");
  document.querySelectorAll(".cert-btn").forEach((button) => {
    button.addEventListener("click", () => {
      if (!certCarousel) return;
      const direction = Number(button.dataset.certDirection);
      certCarousel.scrollBy({ left: direction * Math.min(270, certCarousel.clientWidth * 0.75), behavior: "smooth" });
    });
  });

  // ================================
  // 11. Project Case Study Dialog
  // ================================
  const projectModal = document.getElementById("project-modal");
  const projectModalTitle = document.getElementById("project-modal-title");
  const projectModalTag = document.getElementById("project-modal-tag");
  const projectModalContent = document.getElementById("project-modal-content");

  const projectCases = {
    smartdoc: {
      title: "SmartDoc Assistant",
      tag: "RAG_SYSTEM // CASE_STUDY",
      content: `
        <div class="arch-flow mono" aria-label="Case study architecture">
          <span class="arch-node">Multi-format input</span><span class="arch-arrow">→</span>
          <span class="arch-node">Chunking</span><span class="arch-arrow">→</span>
          <span class="arch-node">Embeddings</span><span class="arch-arrow">→</span>
          <span class="arch-node">Vector search</span><span class="arch-arrow">→</span>
          <span class="arch-node accent">Grounded answer</span>
        </div>
        <div class="case-study-grid" style="margin-top:14px">
          <div class="case-study-block"><h3>Problem</h3><p>Teams need accurate answers across PDFs, DOCX, and text files without manually searching large document sets.</p></div>
          <div class="case-study-block"><h3>Approach</h3><p>Built a modular ingestion pipeline, transformer embeddings, vector retrieval, and LLM response generation with a Streamlit interface.</p></div>
          <div class="case-study-block"><h3>Outcome</h3><p>Improved retrieval efficiency by 30% while supporting multi-hop reasoning and multiple document formats.</p></div>
          <div class="case-study-block"><h3>Lifecycle</h3><p>Data collection → text preprocessing → embedding/model selection → vector deployment → retrieval and answer evaluation.</p></div>
        </div>`
    },
    unet: {
      title: "U-Net Image Segmentation",
      tag: "COMPUTER_VISION // CASE_STUDY",
      content: `
        <div class="arch-flow mono" aria-label="Case study architecture">
          <span class="arch-node">Input image</span><span class="arch-arrow">→</span>
          <span class="arch-node">Encoder</span><span class="arch-arrow">→</span>
          <span class="arch-node">Skip connections</span><span class="arch-arrow">→</span>
          <span class="arch-node emerald">Segmentation mask</span>
        </div>
        <div class="case-study-grid" style="margin-top:14px">
          <div class="case-study-block"><h3>Problem</h3><p>Precise pixel-level segmentation was required for identifying target regions while preserving fine spatial detail.</p></div>
          <div class="case-study-block"><h3>Approach</h3><p>Implemented a U-Net encoder-decoder architecture and trained it for 400 epochs with visual mask diagnostics.</p></div>
          <div class="case-study-block"><h3>Outcome</h3><p>Reached 83% accuracy with a robust qualitative and quantitative validation workflow.</p></div>
          <div class="case-study-block"><h3>Lifecycle</h3><p>Image preparation → augmentation → U-Net training → mask inference → IoU and Dice evaluation.</p></div>
        </div>`
    }
  };

  function openProjectModal(key) {
    const project = projectCases[key];
    if (!project || !projectModal) return;
    projectModalTitle.textContent = project.title;
    projectModalTag.textContent = project.tag;
    projectModalContent.innerHTML = project.content;
    projectModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".project-details-btn").forEach((button) => {
    button.addEventListener("click", () => openProjectModal(button.dataset.project));
  });
  document.querySelectorAll("[data-close-project]").forEach((element) => {
    element.addEventListener("click", closeProjectModal);
  });

  // ================================
  // 8. Command Palette (Ctrl+K / Cmd+K)
  // ================================
  const cmdModal = document.getElementById("cmd-modal");
  const cmdTrigger = document.getElementById("cmd-trigger");
  const cmdBackdrop = document.getElementById("cmd-backdrop");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");

  const paletteActions = [
    { label: "Jump to Experience", hint: "#experience", action: () => (location.hash = "#experience") },
    { label: "Jump to Featured Projects", hint: "#projects", action: () => (location.hash = "#projects") },
    { label: "Jump to Technical Skills", hint: "#skills", action: () => (location.hash = "#skills") },
    { label: "Jump to Education & Awards", hint: "#credentials", action: () => (location.hash = "#credentials") },
    { label: "Jump to Contact", hint: "#contact", action: () => (location.hash = "#contact") },
    {
      label: "Copy Email Address",
      hint: "aakuakash091@gmail.com",
      action: async () => {
        await navigator.clipboard.writeText("aakuakash091@gmail.com").catch(() => {});
        showToast("Copied: aakuakash091@gmail.com");
      },
    },
    {
      label: "Download Resume (PDF)",
      hint: "Akash_Mishra_Resume.pdf",
      action: () => document.getElementById("download-resume-btn")?.click(),
    },
    {
      label: "Open GitHub Profile",
      hint: "akash19-tech",
      action: () => window.open("https://github.com/akash19-tech", "_blank", "noopener"),
    },
    {
      label: "Open LinkedIn Profile",
      hint: "akashmishra190",
      action: () => window.open("https://linkedin.com/in/akashmishra190", "_blank", "noopener"),
    },
    {
      label: "Open LeetCode Profile",
      hint: "Akash-190",
      action: () => window.open("https://leetcode.com/u/Akash-190", "_blank", "noopener"),
    },
  ];

  function renderPalette(query = "") {
    if (!cmdList) return;
    const q = query.toLowerCase();
    const filtered = paletteActions.filter(
      (item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
    );
    cmdList.innerHTML = filtered
      .map(
        (item, idx) => `
        <button class="cmd-item" data-idx="${idx}" type="button">
          <span>${item.label}</span>
          <span>${item.hint}</span>
        </button>`
      )
      .join("");

    cmdList.querySelectorAll(".cmd-item").forEach((btn, i) => {
      btn.addEventListener("click", () => {
        filtered[i].action();
        closePalette();
      });
    });
  }

  function openPalette() {
    if (!cmdModal) return;
    cmdModal.classList.remove("hidden");
    renderPalette("");
    if (cmdInput) {
      cmdInput.value = "";
      cmdInput.focus();
    }
  }

  function closePalette() {
    if (!cmdModal) return;
    cmdModal.classList.add("hidden");
  }

  if (cmdTrigger) cmdTrigger.addEventListener("click", openPalette);
  if (cmdBackdrop) cmdBackdrop.addEventListener("click", closePalette);
  if (cmdInput) cmdInput.addEventListener("input", (e) => renderPalette(e.target.value));

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal.classList.contains("hidden")) openPalette();
      else closePalette();
    } else if (e.key === "Escape") {
      closePalette();
      closeProjectModal();
    }
  });

  // ================================
  // 9. Mobile Menu & Contact Form
  // ================================
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener("click", () => mobileNav.classList.toggle("hidden"));
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => mobileNav.classList.add("hidden"))
    );
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("c-name").value.trim();
      const email = document.getElementById("c-email").value.trim();
      const msg = document.getElementById("c-msg").value.trim();
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`);
      window.location.href = `mailto:aakuakash091@gmail.com?subject=${subject}&body=${body}`;
      showToast("Opening your email client...");
      contactForm.reset();
    });
  }

  // Resume download check
  const resumeBtn = document.getElementById("download-resume-btn");
  if (resumeBtn) {
    resumeBtn.addEventListener("click", async (e) => {
      try {
        const res = await fetch(resumeBtn.getAttribute("href"), { method: "HEAD" });
        if (!res.ok) {
          e.preventDefault();
          showToast("Add Akash_Mishra_Resume.pdf to your portfolio folder to enable download.");
        }
      } catch {
        // Allow default download behavior on file://
      }
    });
  }
});
