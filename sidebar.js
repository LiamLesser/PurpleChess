const manifestLink = document.createElement("link");
manifestLink.rel = "manifest";
manifestLink.href = new URL("./manifest.webmanifest", document.baseURI).href;
document.head.append(manifestLink);

const themeColor = document.createElement("meta");
themeColor.name = "theme-color";
themeColor.content = "#170022";
document.head.append(themeColor);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.error("Could not register the PurpleChess service worker:", error);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("siteSidebar");
  const toggle = document.getElementById("sidebarToggle");
  const overlay = document.getElementById("sidebarOverlay");

  if (sidebar) {
    const communityGroup = Array.from(sidebar.querySelectorAll(".sidebar-nav-group")).find((group) =>
      group.querySelector(".sidebar-group-title")?.textContent.trim() === "Community"
    );
    if (communityGroup && !communityGroup.querySelector('a[href="forums.html"]')) {
      const forumsLink = document.createElement("a");
      forumsLink.href = "forums.html";
      forumsLink.className = "sidebar-nav-link";
      forumsLink.innerHTML = '<span class="icon icon-chat"></span><span>Forums</span>';
      const discordLink = communityGroup.querySelector('a[href*="discord.gg"]');
      if (discordLink) {
        communityGroup.insertBefore(forumsLink, discordLink);
      } else {
        communityGroup.append(forumsLink);
      }
    }
  }

  if (!sidebar || !toggle) return;

  // The Apply page has a truncated horizontal stroke in the Improved icon.
  // Correct it on that page only, leaving the shared sidebar unchanged elsewhere.
  const pagePath = decodeURIComponent(window.location.pathname);
  if (pagePath.endsWith("/PurpleChess - Apply.html")) {
    const improvedIconStroke = sidebar.querySelector('a[href="Improved.html"] svg path:last-child');
    improvedIconStroke?.setAttribute("d", "M5 12h14");
  }

  const isDesktop = () => window.innerWidth > 900;
  const saveCollapsed = (collapsed) => {
    try {
      localStorage.setItem("sidebarCollapsed", String(collapsed));
    } catch (error) {
      console.warn("Could not save sidebar state.", error);
    }
  };
  const closeMobileSidebar = () => {
    sidebar.classList.remove("open");
    overlay?.classList.remove("active");
    document.body.style.overflow = "";
  };

  try {
    if (localStorage.getItem("sidebarCollapsed") === "true" && isDesktop()) {
      document.body.classList.add("sidebar-collapsed");
    }
  } catch (error) {
    console.warn("Could not restore sidebar state.", error);
  }

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();

    if (isDesktop()) {
      document.body.classList.toggle("sidebar-collapsed");
      saveCollapsed(document.body.classList.contains("sidebar-collapsed"));
      return;
    }

    sidebar.classList.toggle("open");
    overlay?.classList.toggle("active");
    document.body.style.overflow = sidebar.classList.contains("open") ? "hidden" : "";
  });

  overlay?.addEventListener("click", closeMobileSidebar);

  document.addEventListener("click", (event) => {
    if (!isDesktop() && !sidebar.contains(event.target) && !toggle.contains(event.target)) {
      closeMobileSidebar();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    if (!isDesktop() && sidebar.classList.contains("open")) {
      closeMobileSidebar();
    } else if (isDesktop()) {
      document.body.classList.add("sidebar-collapsed");
      saveCollapsed(true);
    }
  });

  window.addEventListener("resize", () => {
    if (isDesktop()) closeMobileSidebar();
  });

  const pathname = window.location.pathname;
  sidebar.querySelectorAll(".sidebar-nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;

    const target = href.replace("../", "/").replace("index.html", "");
    if (pathname.includes(target) || (pathname.endsWith("/") && target === "/")) {
      link.classList.add("active");
    }
  });
});
