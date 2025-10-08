// Core variables
let markians = 0;
let rebirths = 0;
let clickPower = 1;
let rebirthBonus = 0;
let autoClickers = 0;
let rebirthCost = 100;

// DOM elements
const markiansDisplay = document.getElementById("markians");
const rebirthsDisplay = document.getElementById("rebirths");
const markian = document.getElementById("markian");
const upgradesDiv = document.getElementById("upgrades");
const rebirthBtn = document.getElementById("rebirthBtn");
const rebirthCostDisplay = document.getElementById("rebirthCost");
const clickSound = document.getElementById("clickSound");
const secretInput = document.getElementById("secretCodeInput");
const secretBtn = document.getElementById("secretCodeBtn");
const resetBtn = document.getElementById("resetBtn");
const bgMusic = document.getElementById("bgMusic");

// Generate 60 upgrades dynamically (fixed cost)
let upgrades = [];
const basePrice = 50;
for (let i = 1; i <= 60; i++) {
  upgrades.push({
    name: `Upgrade ${i}`,
    baseCost: basePrice * i,
    currentCost: basePrice * i,
    effect: i % 10 === 0 ? i * 2 : 1,
    amountOwned: 0,
    type: i % 3 === 0 ? "auto" : "click"
  });
}

// Render upgrades in shop
function renderUpgrades() {
  upgradesDiv.innerHTML = "";
  upgrades.forEach((u, i) => {
    const btn = document.createElement("button");
    btn.textContent = `${u.name} - Cost: ${u.currentCost} (Owned: ${u.amountOwned})`;
    btn.addEventListener("click", () => buyUpgrade(i));
    upgradesDiv.appendChild(btn);
  });
}
renderUpgrades();

// Click Markian image
markian.addEventListener("click", (e) => {
  const gain = clickPower + rebirthBonus;
  markians += gain;
  updateDisplay();

  // Play click sound
  if(clickSound) { clickSound.currentTime = 0; clickSound.play(); }

  // Floating numbers
  const pop = document.createElement("span");
  pop.textContent = `+${gain}`;
  pop.classList.add("floating");
  pop.style.left = e.pageX + "px";
  pop.style.top = e.pageY + "px";
  document.body.appendChild(pop);
  setTimeout(() => { pop.style.top = (e.pageY - 50) + "px"; pop.style.opacity = 0; }, 10);
  setTimeout(() => { document.body.removeChild(pop); }, 1000);

  // Sparkle particles
  for(let i=0;i<5;i++){
    const part = document.createElement("span");
    part.textContent = "✨";
    part.classList.add("floating");
    part.style.left = (e.pageX + Math.random()*50-25) + "px";
    part.style.top = (e.pageY + Math.random()*50-25) + "px";
    document.body.appendChild(part);
    setTimeout(()=>{ part.style.top = (parseInt(part.style.top)-30)+"px"; part.style.opacity=0; },10);
    setTimeout(()=>{ document.body.removeChild(part); },1000);
  }

  saveGame(); // auto-save
});

// Buy upgrade (fixed price)
function buyUpgrade(index) {
  const u = upgrades[index];
  if(markians >= u.currentCost) {
    markians -= u.currentCost;
    u.amountOwned += 1;
    if(u.type === "click") clickPower += u.effect;
    else if(u.type === "auto") autoClickers += u.effect;
    renderUpgrades();
    updateDisplay();
    saveGame(); // auto-save
  } else {
    alert("Not enough Markians!");
  }
}

// Auto-clicker loop
setInterval(() => {
  if(autoClickers > 0) {
    const gain = autoClickers + rebirthBonus;
    markians += gain;
    updateDisplay();
    saveGame(); // auto-save
  }
}, 1000);

// Rebirth
rebirthBtn.addEventListener("click", () => {
  if(markians >= rebirthCost) {
    markians = 0;
    clickPower = 1;
    autoClickers = 0;
    rebirthBonus += 1;
    rebirths += 1;
    upgrades.forEach(u => { u.amountOwned = 0; u.currentCost = u.baseCost; });
    rebirthCost = Math.floor(rebirthCost * 2);
    rebirthCostDisplay.textContent = rebirthCost;
    renderUpgrades();
    updateDisplay();
    saveGame();
    alert("You rebirthed! +1 permanent click bonus!");
  } else {
    alert("Not enough Markians to rebirth!");
  }
});

// Secret code
secretBtn.addEventListener("click", () => {
  const code = secretInput.value.trim();
  if(code === "Mark1an") {
    upgrades.forEach(u => { u.amountOwned = 999; });
    clickPower = 999;
    autoClickers = 999;
    markians = Infinity;
    rebirths = 999;
    updateDisplay();
    renderUpgrades();
    saveGame();
    alert("Cheat activated! Everything maxed out!");
  } else {
    alert("Wrong code!");
  }
});

// Reset progress
resetBtn.addEventListener("click", () => {
  if(confirm("Are you sure you want to reset all progress?")) {
    markians = 0;
    rebirths = 0;
    clickPower = 1;
    rebirthBonus = 0;
    autoClickers = 0;
    rebirthCost = 100;
    upgrades.forEach(u => { u.amountOwned = 0; u.currentCost = u.baseCost; });
    localStorage.removeItem("markianClickerSave");
    renderUpgrades();
    updateDisplay();
    alert("All progress has been reset!");
  }
});

// Auto-save system
function saveGame() {
  const save = {
    markians,
    rebirths,
    clickPower,
    rebirthBonus,
    autoClickers,
    rebirthCost,
    upgrades: upgrades.map(u => u.amountOwned)
  };
  localStorage.setItem("markianClickerSave", JSON.stringify(save));
}

// Load game
function loadGame() {
  const save = JSON.parse(localStorage.getItem("markianClickerSave"));
  if(save) {
    markians = save.markians;
    rebirths = save.rebirths;
    clickPower = save.clickPower;
    rebirthBonus = save.rebirthBonus;
    autoClickers = save.autoClickers;
    rebirthCost = save.rebirthCost;
    save.upgrades.forEach((amt, i) => { upgrades[i].amountOwned = amt; });
    renderUpgrades();
    updateDisplay();
  }
}

// Load on start
loadGame();

// Save every 10 seconds
setInterval(saveGame, 10000);

function updateDisplay() {
  markiansDisplay.textContent = markians === Infinity ? "∞" : markians;
  rebirthsDisplay.textContent = rebirths;
  rebirthCostDisplay.textContent = rebirthCost;
}
