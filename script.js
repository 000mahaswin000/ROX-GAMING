/* ==========================================================================
   ROX GAMING HUB - INTERACTIVITY & STATE LOGIC
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. GAME LIBRARY DATABASE
// --------------------------------------------------------------------------
const GAMES_DATABASE = [
  {
    title: "EA Sports FC 26",
    genre: "Sports / Football",
    platforms: ["ps5"],
    image: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?q=80&w=400&auto=format&fit=crop",
    rating: "4.8",
    status: "popular"
  },
  {
    title: "GTA San Andreas",
    genre: "Action / Open World",
    platforms: ["ps2"],
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400&auto=format&fit=crop",
    rating: "4.9",
    status: "retro classic"
  },
  {
    title: "God of War II",
    genre: "Action-Adventure",
    platforms: ["ps2"],
    image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=400&auto=format&fit=crop",
    rating: "4.9",
    status: "exclusive"
  },
  {
    title: "Tekken 5",
    genre: "Fighting / Arcade",
    platforms: ["ps2"],
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=400&auto=format&fit=crop",
    rating: "4.8",
    status: "popular"
  },
  {
    title: "Need for Speed: Most Wanted",
    genre: "Racing / Arcade",
    platforms: ["ps2"],
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=400&auto=format&fit=crop",
    rating: "4.9",
    status: "nostalgic"
  },
  {
    title: "Black Myth: Wukong",
    genre: "Action RPG / Souls-like",
    platforms: ["ps5", "pc"],
    image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=400&auto=format&fit=crop",
    rating: "4.9",
    status: "new release"
  },
  {
    title: "God of War Ragnarök",
    genre: "Action-Adventure",
    platforms: ["ps5"],
    image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=400&auto=format&fit=crop",
    rating: "5.0",
    status: "exclusive"
  },
  {
    title: "GTA V",
    genre: "Action / Open World",
    platforms: ["ps5", "pc"],
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400&auto=format&fit=crop",
    rating: "4.7",
    status: "active lobby"
  },
  {
    title: "Spider-Man 2",
    genre: "Action / Hero",
    platforms: ["ps5"],
    image: "https://images.unsplash.com/photo-1608889175123-8ee362201f81?q=80&w=400&auto=format&fit=crop",
    rating: "4.9",
    status: "exclusive"
  },
  {
    title: "Beat Saber",
    genre: "Rhythm / VR",
    platforms: ["vr"],
    image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=400&auto=format&fit=crop",
    rating: "4.9",
    status: "trending"
  },
  {
    title: "Tekken 8",
    genre: "Fighting / Arcade",
    platforms: ["ps5", "pc"],
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=400&auto=format&fit=crop",
    rating: "4.7",
    status: "weekly event"
  },
  {
    title: "Mortal Kombat 1",
    genre: "Fighting / Gore",
    platforms: ["ps5", "pc"],
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=400&auto=format&fit=crop",
    rating: "4.6",
    status: "hot"
  },
  {
    title: "Superhot VR",
    genre: "Action / Strategy / VR",
    platforms: ["vr"],
    image: "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?q=80&w=400&auto=format&fit=crop",
    rating: "4.8",
    status: "recommended"
  }
];

// Current filters state
let activeGameFilter = "all";

// --------------------------------------------------------------------------
// 2. PRICING CALCULATOR CONFIG
// --------------------------------------------------------------------------
const ROX_OFFICIAL_PRICES = {
  1:   { 1: 90,  2: 150, 3: 220, 4: 290 },
  1.5: { 1: 130, 2: 250, 3: 350, 4: 450 },
  2:   { 1: 170, 2: 300, 3: 430, 4: 560 },
  2.5: { 1: 210, 2: 380, 3: 550, 4: 710 },
  3:   { 1: 250, 2: 450, 3: 650, 4: 840 }
};

let calcState = {
  console: "ps5",
  controllers: 2,
  hours: 2
};

// --------------------------------------------------------------------------
// 3. INITIALIZATION & EVEN LISTENERS
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  renderGames();
  updatePricingCalculation();
  initScrollSpy();
  initMobileMenu();
});

// --------------------------------------------------------------------------
// 5. MOBILE OVERLAY MENU
// --------------------------------------------------------------------------
function initMobileMenu() {
  const menuBtn = document.getElementById("menu-btn");
  const navMenu = document.getElementById("nav-menu");
  if (!menuBtn || !navMenu) return;

  menuBtn.addEventListener("click", () => {
    navMenu.classList.toggle("active");
    menuBtn.classList.toggle("open");
  });

  // Close when a link is clicked
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("active");
      menuBtn.classList.remove("open");
    });
  });
}

// --------------------------------------------------------------------------
// 6. SCROLL SPY & NAVIGATION DOTS
// --------------------------------------------------------------------------
function initScrollSpy() {
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-link");
  const navDots = document.querySelectorAll(".dot-nav__dot");
  const header = document.getElementById("app-header");

  window.addEventListener("scroll", () => {
    let current = "";
    const scrollY = window.pageYOffset;

    // Header scroll background threshold
    if (header) {
      if (scrollY > 50) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.clientHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute("id");
      }
    });

    // Update floating header links
    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href").slice(1) === current) {
        link.classList.add("active");
      }
    });

    // Update dot nav indicators
    navDots.forEach(dot => {
      dot.classList.remove("active");
      if (dot.getAttribute("data-section") === current) {
        dot.classList.add("active");
      }
    });
  });

  // Smooth click scroll to dot sections
  navDots.forEach(dot => {
    dot.addEventListener("click", () => {
      const targetId = dot.getAttribute("data-section");
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 90,
          behavior: "smooth"
        });
      }
    });
  });
}

// --------------------------------------------------------------------------
// 7. GAMES FILTER AND RENDERING
// --------------------------------------------------------------------------
function renderGames() {
  const grid = document.getElementById("games-grid");
  if (!grid) return;

  grid.innerHTML = "";

  const query = document.getElementById("game-search").value.toLowerCase();

  const filtered = GAMES_DATABASE.filter(game => {
    const matchesSearch = game.title.toLowerCase().includes(query) || game.genre.toLowerCase().includes(query);
    const matchesTab = activeGameFilter === "all" || game.platforms.includes(activeGameFilter);
    return matchesSearch && matchesTab;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="no-records" style="grid-column: 1/-1;">
        <i class="fa-solid fa-gamepad" style="font-size: 3rem; margin-bottom: 1rem; color: var(--color-hot-pink);"></i>
        <p>No games found matching your filters.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(game => {
    const firstPlatform = game.platforms[0];
    const card = document.createElement("div");
    card.className = "game-card";
    card.innerHTML = `
      <div class="game-img-wrapper">
        <span class="game-platform-tag tag-${firstPlatform}">${firstPlatform.toUpperCase()}</span>
        <img class="game-img" src="${game.image}" alt="${game.title}" onerror="this.src='https://placehold.co/300x400/0d0d0d/e63970?text=${encodeURIComponent(game.title)}';">
      </div>
      <div class="game-info">
        <div>
          <h3 class="game-title">${game.title}</h3>
          <p class="game-genre">${game.genre}</p>
        </div>
        <div class="game-meta">
          <span class="game-rating"><i class="fa-solid fa-star"></i> ${game.rating}</span>
          <span class="game-status">${game.status}</span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function setGameFilter(filterName) {
  activeGameFilter = filterName;

  // Toggle tab classes
  const tabs = document.querySelectorAll(".filter-tab");
  tabs.forEach(tab => {
    tab.classList.remove("active");
    if (tab.getAttribute("data-filter") === filterName) {
      tab.classList.add("active");
    }
  });

  renderGames();
}

function filterGames() {
  renderGames();
}

// Redirect and filter games from console action triggers
function filterPlatform(platform) {
  setGameFilter(platform);
  const targetElement = document.getElementById("games");
  if (targetElement) {
    window.scrollTo({
      top: targetElement.offsetTop - 90,
      behavior: "smooth"
    });
  }
}

// --------------------------------------------------------------------------
// 8. DYNAMIC RATE CALCULATOR ACTIONS
// --------------------------------------------------------------------------
function setCalcConsole(consoleType) {
  calcState.console = consoleType;

  // Update tabs active state
  document.getElementById("calc-ps5-btn").classList.remove("active");
  document.getElementById("calc-ps2-btn").classList.remove("active");
  if (consoleType === "ps5") {
    document.getElementById("calc-ps5-btn").classList.add("active");
  } else {
    document.getElementById("calc-ps2-btn").classList.add("active");
  }

  updatePricingCalculation();
}

function setCalcControllers(controllerCount) {
  calcState.controllers = controllerCount;

  // Update button active state
  const buttons = document.querySelectorAll(".controller-btn");
  buttons.forEach(btn => {
    btn.classList.remove("active");
    if (parseInt(btn.getAttribute("data-value")) === controllerCount) {
      btn.classList.add("active");
    }
  });

  updatePricingCalculation();
}

function calculateRoxPrice(hours, controllers) {
  // If exact match in matrix, return it
  if (ROX_OFFICIAL_PRICES[hours]) {
    return ROX_OFFICIAL_PRICES[hours][controllers] || 0;
  }

  // Otherwise, scale it by splitting into combinations of 3 hours + remainder
  let total = 0;
  let remainingHours = hours;

  while (remainingHours > 3) {
    total += ROX_OFFICIAL_PRICES[3][controllers];
    remainingHours -= 3;
  }

  // Add the remainder price if it is > 0
  if (remainingHours > 0) {
    // Round to nearest 0.5 to prevent lookup errors
    const roundedRemainder = Math.round(remainingHours * 2) / 2;
    if (ROX_OFFICIAL_PRICES[roundedRemainder]) {
      total += ROX_OFFICIAL_PRICES[roundedRemainder][controllers];
    } else {
      // Fallback: scale linearly using 1 hour rate
      total += (ROX_OFFICIAL_PRICES[1][controllers] * remainingHours);
    }
  }

  return total;
}

function updatePricingCalculation() {
  const slider = document.getElementById("session-hours");
  if (!slider) return;

  const hours = parseFloat(slider.value);
  calcState.hours = hours;

  // Format display label
  let displayLabel = "";
  if (hours === 1) {
    displayLabel = "1 Hour";
  } else if (hours === 1.5) {
    displayLabel = "1 ½ Hours";
  } else if (hours === 2) {
    displayLabel = "2 Hours";
  } else if (hours === 2.5) {
    displayLabel = "2 ½ Hours";
  } else {
    displayLabel = `${hours} Hours`;
  }

  // Update hours label
  document.getElementById("duration-val").innerText = displayLabel;

  // Calculate pricing using official matrix
  const total = calculateRoxPrice(hours, calcState.controllers);

  // Render prices in widgets
  document.getElementById("calc-total-price").innerText = `₹${total}`;
  
  // Display dynamic hourly rate equivalent or session rate
  let currentRateLabel = "";
  if (ROX_OFFICIAL_PRICES[hours]) {
    currentRateLabel = `Session Rate: ₹${total}`;
  } else {
    currentRateLabel = `Scaled Session Rate`;
  }
  document.getElementById("calc-current-rate").innerText = currentRateLabel;
}

// --------------------------------------------------------------------------
// 9. PLAYER RATINGS SLIDER TRIGGERS
// --------------------------------------------------------------------------
let activeTestimonialIndex = 0;

function shiftTestimonial(direction) {
  const slides = document.querySelectorAll(".testimonial-slide");
  if (slides.length === 0) return;

  slides[activeTestimonialIndex].classList.remove("active");

  activeTestimonialIndex += direction;
  if (activeTestimonialIndex >= slides.length) {
    activeTestimonialIndex = 0;
  } else if (activeTestimonialIndex < 0) {
    activeTestimonialIndex = slides.length - 1;
  }

  slides[activeTestimonialIndex].classList.add("active");
}
