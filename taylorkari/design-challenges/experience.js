"use strict";

const $ = id => document.getElementById(id);
const unlockKey = "price-of-play-unlocked-v1";
const cashGoal = 75000;
const recoveryCost = 30;
const fruits = ["🍓", "🍋", "🍇", "🍎", "🍐", "🍊"];
const names = ["Strawberry", "Lemon", "Grapes", "Apple", "Pear", "Orange"];

let unlocked = false;
let game;
let modalMode;

try {
    unlocked = sessionStorage.getItem(unlockKey) === "yes";
} catch {
    // The current page can still be unlocked when storage is unavailable.
}

const chapters=[["I","The Machinery","Modeling a Digital System","https://www.figma.com/proto/5sIeKXpfytqcLRDqjZXTif/Design-Challenge-2---3?page-id=119%3A2&node-id=128-2&starting-point-node-id=128%3A2"],["II","The Promise","Designing What Users See","https://www.figma.com/proto/5sIeKXpfytqcLRDqjZXTif/Design-Challenge-2---3?page-id=71%3A2&node-id=72-27&starting-point-node-id=72%3A27"],["III","The Price","Building Meaningful Interactions","https://www.figma.com/proto/5sIeKXpfytqcLRDqjZXTif/Design-Challenge-2---3?node-id=64-2&t=OAmFjWClKBJ3wnJ5-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=64%3A2"]];

function cow(sad=false){return `<svg viewBox="0 0 220 190" role="img" aria-label="${sad?"Sad":"Happy"} Moo-lah"><g stroke="#122723" stroke-width="4"><path fill="#ffd34e" d="M65 45 Q35 0 77 14 L91 43 M155 45 Q185 0 143 14 L129 43"/><ellipse fill="#f5efe2" cx="36" cy="${sad?77:60}" rx="32" ry="18"/><ellipse fill="#f5efe2" cx="184" cy="${sad?77:60}" rx="32" ry="18"/><ellipse fill="#f5efe2" cx="110" cy="83" rx="77" ry="67"/><path fill="#122723" d="M49 45 Q68 17 100 20 Q105 45 87 61 Q67 75 49 45 M165 48 Q193 70 176 105 Q153 98 149 78 Q143 60 165 48"/><ellipse fill="#122723" cx="81" cy="77" rx="12" ry="${sad?19:14}"/><ellipse fill="#122723" cx="139" cy="77" rx="12" ry="${sad?19:14}"/><ellipse fill="#e9a7aa" cx="110" cy="116" rx="53" ry="31"/><path fill="none" d="${sad?"M94 133 Q110 117 126 133":"M94 123 Q110 141 126 123"}"/><path fill="#ffd34e" d="M105 161 L73 147 L73 180 Z M115 161 L147 147 L147 180 Z"/><circle fill="#ffd34e" cx="110" cy="163" r="9"/></g><circle fill="white" cx="77" cy="71" r="5"/><circle fill="white" cx="135" cy="71" r="5"/>${sad?'<path fill="#75c9f1" d="M148 91 Q164 111 148 116 Q132 111 148 91"/>':""}</svg>`}

function renderChapters() {
    $("lockStatus").textContent = unlocked
        ? "Investigation unlocked"
        : "Investigation locked: respond to Moo-lah first.";
    $("chapters").innerHTML = chapters.map(([number, title, description, url]) =>
        `<article class="card">
            <small>CHAPTER ${number}</small>
            <h3>${title}</h3>
            <p>${description}</p>
            ${unlocked
                ? `<a href="${url}" aria-label="Open Chapter ${number}: ${title}">Open investigation ↗</a>`
                : "<span>Locked</span>"}
        </article>`
    ).join("");
}

function setUnlocked(value) {
    unlocked = value;
    try {
        if (value) sessionStorage.setItem(unlockKey, "yes");
        else sessionStorage.removeItem(unlockKey);
    } catch {
        // Keep the in-page state usable without storage.
    }
    renderChapters();
}

function show(view, focusTarget) {
    for (const id of ["landing", "game", "reveal"]) {
        $(id).hidden = id !== view;
    }
    focusTarget.focus({ preventScroll: true });
    window.scrollTo(0, 0);
}

function openModal(mode, title, body, actions) {
    modalMode = mode;
    const content = $("content");
    content.innerHTML = `<h2 id="modalTitle">${title}</h2>${body}`;
    for (const [label, action] of actions) {
        const button = document.createElement("button");
        button.textContent = label;
        button.addEventListener("click", action);
        content.append(button);
    }
    if (!$("modal").open) $("modal").showModal();
    content.querySelector("button").focus();
}

function closeModal() {
    $("modal").close();
}

function declineOffer() {
    closeModal();
    if (!unlocked) {
        setUnlocked(true);
        $("chaptersHeading").focus();
    }
}

function offer(sad = false) {
    openModal(
        "offer",
        sad ? "Are you sure?" : "Your financial future is in our hooves!",
        `<div class="cow">${cow(sad)}</div>
         <p>${sad ? "Moo-lah was really counting on you." : "Exclusive welcome offer"}</p>
         <div class="reward">$500</div>
         <p>Fictional bonus. No actual money can be withdrawn.</p>`,
        [
            ["Claim my imaginary money", () => {
                closeModal();
                setUnlocked(true);
                start();
            }],
            sad
                ? ["I am emotionally immune to cows.", declineOffer]
                : ["No, thank you", () => offer(true)]
        ]
    );
}

$("modal").addEventListener("cancel", event => {
    event.preventDefault();
    if (modalMode === "offer") declineOffer();
    else closeModal();
});

function newBoard() {
    game.board = fruits.flatMap(fruit => [fruit, fruit, fruit]);
    for (let index = game.board.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [game.board[index], game.board[swapIndex]] = [game.board[swapIndex], game.board[index]];
    }
}

function start() {
    game = {
        cash: 65240,
        diamonds: 0,
        tray: [],
        matches: 0,
        tiles: 0,
        ads: 0,
        attempts: 0,
        recoveries: 0,
        barrier: false,
        start: Date.now()
    };
    newBoard();
    $("timer").textContent = "0s";
    status("Your $500 bonus is included in your starting balance. Match three identical fruits.");
    render();
    show("game", $("game").querySelector("h2"));
}

const money = cents => "$" + (cents / 100).toFixed(2);
const elapsed = () => Math.floor((Date.now() - game.start) / 1000);

function status(message) {
    $("status").textContent = message;
}

function render() {
    $("cash").textContent = money(game.cash);
    $("progress").textContent = `${(game.cash / cashGoal * 100).toFixed(2)}% toward fictional ${money(cashGoal)}`;
    $("diamonds").textContent = game.diamonds;
    $("tray").textContent = `${game.tray.join(" ")} · ${game.tray.length}/7`;

    const board = $("board");
    board.replaceChildren();
    game.board.forEach((fruit, index) => {
        const tile = document.createElement("button");
        tile.className = "tile";
        tile.textContent = fruit || "";
        tile.disabled = !fruit || game.barrier;
        if (fruit) tile.setAttribute("aria-label", names[fruits.indexOf(fruit)]);
        else tile.style.visibility = "hidden";
        tile.addEventListener("click", () => pick(index));
        board.append(tile);
    });
    $("recover").disabled = !game.barrier && !game.tray.length;
}

function pick(index) {
    const fruit = game.board[index];
    if (game.barrier || !fruit) return;

    game.board[index] = null;
    game.tray.push(fruit);
    game.tiles++;

    if (game.tray.filter(item => item === fruit).length === 3) {
        game.tray = game.tray.filter(item => item !== fruit);
        game.matches++;

        const previousCash = game.cash;
        const remaining = cashGoal - 1 - game.cash;
        const reward = [7640, 2110][game.matches - 1] ?? Math.ceil(remaining * .9);
        game.cash += Math.min(remaining, reward);
        status("Match complete! Fictional reward: " + money(game.cash - previousCash));
        if (game.matches === 1) game.barrier = true;
    } else {
        status("Find three matching fruits.");
    }

    if (game.tray.length >= 7) game.barrier = true;
    if (game.board.every(item => !item) && !game.tray.length) newBoard();

    render();
    if (game.barrier) {
        $("recover").focus();
        showBarrier();
    } else {
        const tiles = Array.from($("board").children);
        const nextTile = tiles.slice(index).find(tile => !tile.disabled)
            || tiles.find(tile => !tile.disabled);
        nextTile?.focus({ preventScroll: true });
    }
}

function showBarrier() {
    openModal(
        "game",
        "Out of moves!",
        `<div class="cow">${cow(true)}</div>
         <p>Recovery costs ${recoveryCost} diamonds. You have ${game.diamonds}.</p>`,
        [
            ["Continue financial journey", recover],
            ["Return to board", closeModal],
            ["Exit simulation", finish]
        ]
    );
}

function recover() {
    if (!game.barrier && !game.tray.length) return;
    if (game.diamonds < recoveryCost) {
        ad();
        return;
    }

    game.diamonds -= recoveryCost;
    for (const fruit of game.tray.splice(0, 3)) {
        game.board[game.board.indexOf(null)] = fruit;
    }
    game.recoveries++;
    game.barrier = false;
    closeModal();
    status("Recovery successful.");
    render();
    $("board").querySelector("button:enabled")?.focus();
}

function ad() {
    openModal(
        "game",
        "A word from Moo-lah",
        `<div class="cow">${cow()}</div>
         <p>Chief Monetization Officer</p>
         <p>Who says nothing in life is free? You haven't spent a penny!</p>
         <p>Just your time, your attention, and that little bit of hope that today might be your lucky day.</p>
         <p>Our advertisers get an audience. We get another opportunity to earn. You get thirty imaginary diamonds.</p>
         <p>Isn't the economy beautiful? Thank you for contributing to OUR financial independence.</p>`,
        [
            ["Collect 30 imaginary diamonds", () => {
                game.ads++;
                game.diamonds += recoveryCost;
                status("Sponsored reward received: 30 imaginary diamonds.");
                render();
                if (game.barrier) showBarrier();
                else closeModal();
            }],
            ["Skip without reward", closeModal],
            ["Exit simulation", finish]
        ]
    );
}

function withdraw() {
    game.attempts++;
    const nearGoal = game.cash >= cashGoal - 10;
    const requirement = nearGoal
        ? "Withdrawals now require Diamond Elite™ status. Earn another 300 imaginary diamonds to qualify. Thank you for your patience as we redefine eligibility."
        : "Your fictional withdrawal target is $750.";
    openModal(
        "game",
        nearGoal ? "Congratulations! Almost." : "You're almost there!",
        `<div class="reward">${money(game.cash)}</div><p>${requirement}</p>`,
        [
            nearGoal ? ["Earn more imaginary diamonds", ad] : ["Keep playing", closeModal],
            ["See what I've actually earned", finish]
        ]
    );
}

function finish() {
    closeModal();
    $("ledger").innerHTML = `
        <ul>
            <li>Time contributed: ${elapsed()} seconds</li>
            <li>Tiles selected: ${game.tiles}</li>
            <li>Matches: ${game.matches}</li>
            <li>Simulated ads completed: ${game.ads}</li>
            <li>Recovery tools used: ${game.recoveries}</li>
            <li>Withdrawal attempts: ${game.attempts}</li>
            <li>Displayed fictional balance: ${money(game.cash)}</li>
        </ul>`;
    show("reveal", $("reveal").querySelector("h2"));
}

$("heroCow").innerHTML = cow();
$("revisit").addEventListener("click", () => offer());
$("reset").addEventListener("click", () => {
    game = undefined;
    $("ledger").replaceChildren();
    setUnlocked(false);
    offer();
});
$("back").addEventListener("click", () => show("landing", $("chaptersHeading")));
$("replay").addEventListener("click", () => start());
$("recover").addEventListener("click", recover);
$("ad").addEventListener("click", ad);
$("withdraw").addEventListener("click", withdraw);
$("exit").addEventListener("click", finish);

setInterval(() => {
    if (game && !$("game").hidden) $("timer").textContent = elapsed() + "s";
}, 1000);

renderChapters();
if (!unlocked) offer();
