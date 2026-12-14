const STORAGE_KEY = "fnaf_favourite_characters";

const filterButtons = document.querySelectorAll(".filter-button");
const characterCards = document.querySelectorAll(".character-card");
const favButtons = document.querySelectorAll(".button-favorite");
const searchInput = document.getElementById("character-search-input");
const favCountEl = document.getElementById("fav-count");
const charactersGrid = document.querySelector(".characters-grid");

let currentFilter = "all";
let searchQuery = "";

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

let emptyMessage = document.getElementById("empty-characters-msg");
if (!emptyMessage && charactersGrid) {
    emptyMessage = document.createElement("p");
    emptyMessage.id = "empty-characters-msg";
    emptyMessage.textContent = "No matching characters found.";
    emptyMessage.style.display = "none";
    emptyMessage.style.marginTop = "24px";
    charactersGrid.after(emptyMessage);
}

function applyFilters() {
    let visibleCount = 0;

    characterCards.forEach((card) => {
        const gameId = card.dataset.game;
        const characterId = card.dataset.character;
        const characterName = (card.dataset.name || "").toLowerCase();

        let matchesFilter = false;
        if (currentFilter === "all") {
            matchesFilter = true;
        } else if (currentFilter === "favorites") {
            matchesFilter = favorites.includes(characterId);
        } else {
            matchesFilter = gameId === currentFilter;
        }

        const matchesSearch = !searchQuery || characterName.includes(searchQuery);
        const shouldShow = matchesFilter && matchesSearch;

        card.style.display = shouldShow ? "" : "none";
        if (shouldShow) visibleCount++;
    });

    if (emptyMessage) {
        emptyMessage.style.display = visibleCount === 0 ? "block" : "none";
    }
}

function renderFavoritesUI() {
    favButtons.forEach((btn) => {
        const characterId = btn.dataset.character;
        const isFav = favorites.includes(characterId);
        btn.classList.toggle("active", isFav);
        btn.textContent = isFav ? "♥ Favourited" : "♡ Favourite";
    });

    if (favCountEl) {
        favCountEl.textContent = favorites.length;
    }

    applyFilters();
}

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;

        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        applyFilters();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        applyFilters();
    });
}

favButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const characterId = btn.dataset.character;
        if (!characterId) return;

        if (favorites.includes(characterId)) {
            favorites = favorites.filter((id) => id !== characterId);
        } else {
            favorites.push(characterId);
        }

        saveFavorites(favorites);
        renderFavoritesUI();
    });
});

renderFavoritesUI();