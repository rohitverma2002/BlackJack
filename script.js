const dealerCardsEl = document.getElementById("dealer-cards");
const playerCardsEl = document.getElementById("player-cards");
const dealerScoreEl = document.getElementById("dealer-score");
const playerScoreEl = document.getElementById("player-score");
const messageEl = document.getElementById("message");

const btnNew = document.getElementById("btn-new");
const btnHit = document.getElementById("btn-hit");
const btnStand = document.getElementById("btn-stand");

let deck = [];
let dealerHand = [];
let playerHand = [];
let gameOver = true;

const suits = ["♠", "♥", "♦", "♣"];
const values = [
  { label: "A", value: 11 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5", value: 5 },
  { label: "6", value: 6 },
  { label: "7", value: 7 },
  { label: "8", value: 8 },
  { label: "9", value: 9 },
  { label: "10", value: 10 },
  { label: "J", value: 10 },
  { label: "Q", value: 10 },
  { label: "K", value: 10 }
];

function buildDeck() {
  const newDeck = [];
  for (const suit of suits) {
    for (const val of values) {
      newDeck.push({ suit, label: val.label, value: val.value });
    }
  }
  return shuffle(newDeck);
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function dealCard(hand) {
  const card = deck.pop();
  hand.push(card);
}

function handValue(hand) {
  let total = hand.reduce((sum, c) => sum + c.value, 0);
  let aces = hand.filter(c => c.label === "A").length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

function renderHand(el, hand, hideFirst = false) {
  el.innerHTML = "";
  hand.forEach((card, index) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card";
    if (card.suit === "♥" || card.suit === "♦") cardEl.classList.add("red");

    if (hideFirst && index === 0) {
      cardEl.textContent = "🂠";
      cardEl.classList.remove("red");
    } else {
      cardEl.textContent = `${card.label}${card.suit}`;
    }

    el.appendChild(cardEl);
  });
}

function updateScores(showDealer = false) {
  const playerScore = handValue(playerHand);
  const dealerScore = showDealer ? handValue(dealerHand) : handValue([dealerHand[1]]);
  playerScoreEl.textContent = playerScore;
  dealerScoreEl.textContent = dealerScore;
}

function resetUI() {
  dealerCardsEl.innerHTML = "";
  playerCardsEl.innerHTML = "";
  dealerScoreEl.textContent = "0";
  playerScoreEl.textContent = "0";
  messageEl.textContent = "";
}

function startGame() {
  deck = buildDeck();
  dealerHand = [];
  playerHand = [];
  gameOver = false;

  dealCard(playerHand);
  dealCard(dealerHand);
  dealCard(playerHand);
  dealCard(dealerHand);

  renderHand(dealerCardsEl, dealerHand, true);
  renderHand(playerCardsEl, playerHand);
  updateScores(false);

  btnHit.disabled = false;
  btnStand.disabled = false;

  const playerScore = handValue(playerHand);
  if (playerScore === 21) {
    renderHand(dealerCardsEl, dealerHand, false);
    updateScores(true);
    endGame("blackjack");
  }
}

function endGame(result) {
  gameOver = true;
  btnHit.disabled = true;
  btnStand.disabled = true;

  if (result === "win") {
    messageEl.textContent = "You Win!";
  } else if (result === "lose") {
    messageEl.textContent = "You Lose!";
  } else if (result === "blackjack") {
    messageEl.textContent = "Blackjack! You Win!";
  } else {
    messageEl.textContent = "";
  }
}

function checkPlayer() {
  const score = handValue(playerHand);
  if (score > 21) {
    renderHand(dealerCardsEl, dealerHand, false);
    updateScores(true);
    endGame("lose");
  } else if (score === 21) {
    stand();
  }
}

function dealerPlay() {
  while (handValue(dealerHand) < 17) {
    dealCard(dealerHand);
  }
}

function stand() {
  if (gameOver) return;

  dealerPlay();
  renderHand(dealerCardsEl, dealerHand, false);
  updateScores(true);

  const playerScore = handValue(playerHand);
  const dealerScore = handValue(dealerHand);

  if (dealerScore > 21 || playerScore > dealerScore) {
    endGame("win");
  } else if (playerScore < dealerScore) {
    endGame("lose");
  } else {
    endGame("push");
  }
}

btnNew.addEventListener("click", () => {
  resetUI();
  startGame();
});

btnHit.addEventListener("click", () => {
  if (gameOver) return;
  dealCard(playerHand);
  renderHand(playerCardsEl, playerHand);
  updateScores(false);
  checkPlayer();
});

btnStand.addEventListener("click", stand);