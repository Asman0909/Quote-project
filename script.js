// API links
const quotesAPI = "https://dummyjson.com/quotes?limit=0";
const jokesAPI = "https://v2.jokeapi.dev/joke/Any?type=single&safe-mode";

// Get HTML elements
const quote = document.getElementById("quote");
const author = document.getElementById("author");
const generateBtn = document.getElementById("generateBtn");
const message = document.getElementById("message");

let quotes = [];
let currentQuote = null;
let mode = "quote";
let category = "all";

// Get saved favorites
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];


// Load quotes from API
async function loadQuotes() {
    try {
        const response = await fetch(quotesAPI);
        const data = await response.json();

        quotes = data.quotes;

        showDailyQuote();
        generateQuote();
        showFavorites();

    } catch (error) {
        quote.textContent = "Error loading quotes.";
    }
}


// Show quote of the day
function showDailyQuote() {
    if (quotes.length === 0) return;

    let day = Math.floor(Date.now() / 86400000);
    let index = day % quotes.length;

    document.getElementById("dailyQuote").textContent =
        quotes[index].quote;

    document.getElementById("dailyAuthor").textContent =
        "- " + quotes[index].author;
}


// Check quote category
function checkCategory(text) {
    text = text.toLowerCase();

    if (category === "all") return true;

    if (category === "motivation") {
        return text.includes("dream") ||
            text.includes("success") ||
            text.includes("believe") ||
            text.includes("work");
    }

    if (category === "love") {
        return text.includes("love") ||
            text.includes("heart") ||
            text.includes("friend");
    }

    if (category === "life") {
        return text.includes("life") ||
            text.includes("time") ||
            text.includes("world");
    }

    if (category === "success") {
        return text.includes("success") ||
            text.includes("work") ||
            text.includes("goal");
    }

    if (category === "philosophy") {
        return text.includes("truth") ||
            text.includes("wisdom") ||
            text.includes("think");
    }

    return false;
}


// Generate random quote
function generateQuote() {
    let filteredQuotes = [];

    for (let i = 0; i < quotes.length; i++) {
        if (checkCategory(quotes[i].quote)) {
            filteredQuotes.push(quotes[i]);
        }
    }

    if (filteredQuotes.length === 0) {
        quote.textContent = "No quotes in this category.";
        author.textContent = "";
        currentQuote = null;
        return;
    }

    let random = Math.floor(Math.random() * filteredQuotes.length);
    let selected = filteredQuotes[random];

    currentQuote = selected;

    quote.textContent = selected.quote;
    author.textContent = "- " + selected.author;

    message.textContent = "";
}


// Generate random joke
async function generateJoke() {
    try {
        quote.textContent = "Loading joke...";
        author.textContent = "";

        const response = await fetch(jokesAPI);
        const data = await response.json();

        currentQuote = null;

        quote.textContent = data.joke;
        author.textContent = "- JokeAPI";

    } catch (error) {
        quote.textContent = "Error loading joke.";
    }
}


// Choose quote or joke
generateBtn.addEventListener("click", function() {
    if (mode === "quote") {
        generateQuote();
    } else {
        generateJoke();
    }
});


// Quote button
document.getElementById("quoteBtn").addEventListener("click", function() {
    mode = "quote";
    generateQuote();
});


// Joke button
document.getElementById("jokeBtn").addEventListener("click", function() {
    mode = "joke";
    generateJoke();
});


// Choose category
let categoryButtons = document.querySelectorAll(".category");

categoryButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        category = button.dataset.category;
        mode = "quote";
        generateQuote();
    });
});


// Add quote to favorites
document.getElementById("favoriteBtn").addEventListener("click", function() {
    if (currentQuote === null) {
        message.textContent = "Generate a quote first.";
        return;
    }

    let exists = false;

    for (let i = 0; i < favorites.length; i++) {
        if (favorites[i].id === currentQuote.id) {
            exists = true;
        }
    }

    if (!exists) {
        favorites.push(currentQuote);

        localStorage.setItem("favorites", JSON.stringify(favorites));

        showFavorites();
        message.textContent = "Added to favorites!";
    } else {
        message.textContent = "Already in favorites!";
    }
});


// Show favorite quotes
function showFavorites() {
    let favoritesBox = document.getElementById("favorites");

    favoritesBox.innerHTML = "";

    if (favorites.length === 0) {
        favoritesBox.textContent = "No favorite quotes yet.";
    }

    for (let i = 0; i < favorites.length; i++) {
        let div = document.createElement("div");
        div.className = "favorite";

        let text = document.createElement("p");
        text.textContent = favorites[i].quote;

        let author = document.createElement("p");
        author.textContent = "- " + favorites[i].author;

        let button = document.createElement("button");
        button.textContent = "Remove";

        button.addEventListener("click", function() {
            favorites.splice(i, 1);

            localStorage.setItem("favorites", JSON.stringify(favorites));

            showFavorites();
        });

        div.appendChild(text);
        div.appendChild(author);
        div.appendChild(button);

        favoritesBox.appendChild(div);
    }
}


// Search quotes
document.getElementById("searchBtn").addEventListener("click", function() {
    let search = document.getElementById("searchInput").value.toLowerCase();

    let results = document.getElementById("searchResults");
    results.innerHTML = "";

    if (search === "") {
        results.textContent = "Enter a word or author.";
        return;
    }

    let found = false;

    for (let i = 0; i < quotes.length; i++) {
        let text = quotes[i].quote.toLowerCase();
        let name = quotes[i].author.toLowerCase();

        if (text.includes(search) || name.includes(search)) {
            found = true;

            let div = document.createElement("div");
            div.className = "result";

            let p = document.createElement("p");
            p.textContent = quotes[i].quote + " - " + quotes[i].author;

            div.appendChild(p);
            results.appendChild(div);
        }
    }

    if (!found) {
        results.textContent = "No quotes found.";
    }
});


// Copy quote
document.getElementById("copyBtn").addEventListener("click", function() {
    if (currentQuote === null) return;

    let text = currentQuote.quote + " - " + currentQuote.author;

    navigator.clipboard.writeText(text)
        .then(function() {
            message.textContent = "Quote copied!";
        })
        .catch(function() {
            message.textContent = "Copy is not available.";
        });
});


// Share quote
document.getElementById("shareBtn").addEventListener("click", function() {
    if (currentQuote === null) return;

    let text = currentQuote.quote + " - " + currentQuote.author;

    if (navigator.share) {
        navigator.share({
            title: "My Quote",
            text: text
        });
    } else {
        window.open(
            "https://wa.me/?text=" + encodeURIComponent(text)
        );
    }
});


// Start website
loadQuotes();
showFavorites();