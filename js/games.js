const STORAGE_KEY = "fnaf_favourite_games";

const filterButtons = document.querySelectorAll(".filter-button");
const gameCards = document.querySelectorAll(".game-card");
const favButtons = document.querySelectorAll(".button-favorite");
const detailButtons = document.querySelectorAll(".button-details");
const favCountEl = document.getElementById("fav-count");
const gamesGrid = document.querySelector(".games-grid");

let currentFilter = "all";

const gameDetailsData = {
    fnaf1: {
        title: "Five Nights at Freddy's 1 (2014)",
        location: "Freddy Fazbear's Pizza",
        mechanics: "Monitor the security cameras, conserve limited power, and close the office doors before animatronics get inside.",
        tips: "Avoid keeping the doors closed unnecessarily — power drains quickly, and reaching 0% cuts all lights and doors."
    },
    fnaf2: {
        title: "Five Nights at Freddy's 2 (2014)",
        location: "A Newer Pizzeria Location (No Doors)",
        mechanics: "Use your flashlight in the hallway and vents, put on the Freddy mask quickly, and keep the Puppet's music box wound.",
        tips: "The Freddy mask fools most classic and toy animatronics, but it will not stop Foxy or the Puppet."
    },
    fnaf3: {
        title: "Five Nights at Freddy's 3 (2015)",
        location: "Fazbear's Fright: The Horror Attraction",
        mechanics: "Track Springtrap across the building, lure him away with audio cues, and reboot failing camera, audio, and ventilation systems.",
        tips: "Close or switch the camera monitor as soon as you spot a Phantom animatronic to prevent ventilation errors."
    },
    fnaf4: {
        title: "Five Nights at Freddy's 4 (2015)",
        location: "A Child's Bedroom",
        mechanics: "No cameras are available: listen closely for breathing at the doors, check the closet and bed, and use the flashlight carefully.",
        tips: "If you hear breathing at a door, hold it shut and wait; if you hear footsteps running away, flash the hall."
    }
};

function loadFavorites() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveFavorites(favs) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favs));
    } catch {
    }
}

let favorites = loadFavorites();

let emptyMessage = document.getElementById("empty-favorites-msg");
if (!emptyMessage && gamesGrid) {
    emptyMessage = document.createElement("p");
    emptyMessage.id = "empty-favorites-msg";
    emptyMessage.textContent = "No favourite games yet. Click '♡ Favourite' on any card to add it here.";
    emptyMessage.style.display = "none";
    gamesGrid.after(emptyMessage);
}

function applyFilter() {
    let visibleCount = 0;

    gameCards.forEach((card) => {
        const gameId = card.dataset.game;
        let shouldShow = false;

        if (currentFilter === "all") {
            shouldShow = true;
        } else if (currentFilter === "favorites") {
            shouldShow = favorites.includes(gameId);
        } else {
            shouldShow = gameId === currentFilter;
        }

        card.style.display = shouldShow ? "" : "none";
        if (shouldShow) visibleCount++;
    });

    if (emptyMessage) {
        emptyMessage.style.display = currentFilter === "favorites" && visibleCount === 0 ? "block" : "none";
    }
}

function renderFavoritesUI() {
    favButtons.forEach((btn) => {
        const gameId = btn.dataset.game;
        const isFav = favorites.includes(gameId);
        btn.classList.toggle("active", isFav);
        btn.textContent = isFav ? "♥ Favourited" : "♡ Favourite";
    });

    if (favCountEl) {
        favCountEl.textContent = favorites.length;
    }

    applyFilter();
}

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;

        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        applyFilter();
    });
});

favButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const gameId = btn.dataset.game;
        if (!gameId) return;

        if (favorites.includes(gameId)) {
            favorites = favorites.filter((id) => id !== gameId);
        } else {
            favorites.push(gameId);
        }

        saveFavorites(favorites);
        renderFavoritesUI();
    });
});

function openDetailsModal(gameId) {
    const info = gameDetailsData[gameId];
    if (!info) return;

    let backdrop = document.getElementById("game-details-modal");
    if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "game-details-modal";
        backdrop.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.75);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            z-index: 100;
        `;

        backdrop.innerHTML = `
            <div style="
                background: #151515;
                color: #ffffff;
                border: 1px solid #333333;
                border-radius: 10px;
                max-width: 520px;
                width: 100%;
                padding: 24px;
                position: relative;
            ">
                <h3 id="modal-game-title" style="margin: 0 0 8px; font-family: 'Oswald', sans-serif; font-size: 26px;"></h3>
                <p id="modal-game-location" style="margin: 0 0 16px; color: #c00000; font-weight: bold;"></p>
                <p id="modal-game-mechanics" style="margin: 0 0 12px; color: #e0e0e0; line-height: 1.5;"></p>
                <p id="modal-game-tips" style="margin: 0 0 20px; color: #a0a0a0; font-size: 14px; line-height: 1.5;"></p>
                <button type="button" id="modal-close-btn" class="button-details" style="cursor: pointer;">Close</button>
            </div>
        `;

        document.body.appendChild(backdrop);

        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop || e.target.id === "modal-close-btn") {
                backdrop.style.display = "none";
            }
        });
    }

    backdrop.querySelector("#modal-game-title").textContent = info.title;
    backdrop.querySelector("#modal-game-location").textContent = info.location;
    backdrop.querySelector("#modal-game-mechanics").textContent = info.mechanics;
    backdrop.querySelector("#modal-game-tips").textContent = info.tips;
    backdrop.style.display = "flex";
}

detailButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        openDetailsModal(btn.dataset.game);
    });
});

renderFavoritesUI();