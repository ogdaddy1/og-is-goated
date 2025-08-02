let workSeconds = parseInt(localStorage.getItem('workSeconds')) || 0;
let rewardSeconds = parseInt(localStorage.getItem('rewardSeconds')) || 0;
let earnedSeconds = parseInt(localStorage.getItem('earnedSeconds')) || 0;

let workTimer = null;
let rewardTimer = null;
let workRunning = false;
let rewardRunning = false;

const COST_PER_SECOND = 1 / 3600; // $1 per 3600 seconds earned

// Format seconds to H:MM:SS
function formatTime(totalSec) {
  let hrs = Math.floor(totalSec / 3600);
  let mins = Math.floor((totalSec % 3600) / 60);
  let secs = totalSec % 60;
  return `${hrs}:${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`;
}

// Format seconds to MM:SS
function formatMMSS(totalSec) {
  let mins = Math.floor(totalSec / 60);
  let secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2,'0')}`;
}

function updateUI() {
  document.getElementById('workTimeDisplay').innerText = formatTime(workSeconds);
  document.getElementById('rewardTimeLeft').innerText = formatMMSS(rewardSeconds);

  // Earn 1 reward minute per 5 work minutes
  let earnedMinutes = Math.floor(workSeconds / 300);
  earnedSeconds = earnedMinutes * 60;

  document.getElementById('earnedMinutes').innerText = earnedMinutes;
  document.getElementById('earnedHours').innerText = earnedMinutes;  // minutes shown instead of hours
  document.getElementById('ebayDollars').innerText = earnedMinutes;  // minutes again
  document.getElementById('snackCount').innerText = Math.floor(earnedMinutes / 2);  // 1 snack per 2 earned minutes

  localStorage.setItem('workSeconds', workSeconds);
  localStorage.setItem('rewardSeconds', rewardSeconds);
  localStorage.setItem('earnedSeconds', earnedSeconds);

  updateSpendSlider();
}

// Start or pause the work timer
function toggleWorkTimer() {
  if (workRunning) {
    clearInterval(workTimer);
    workRunning = false;
    document.getElementById('workBtn').innerText = "Start Work";
  } else {
    workTimer = setInterval(() => {
      workSeconds++;
      updateUI();
    }, 1000);
    workRunning = true;
    document.getElementById('workBtn').innerText = "Pause Work";
  }
}

// Start or pause the reward timer
function toggleRewardTimer() {
  if (rewardRunning) {
    clearInterval(rewardTimer);
    rewardRunning = false;
    document.getElementById('rewardBtn').innerText = "Start Reward";
  } else {
    if (rewardSeconds <= 0) {
      alert("No reward time available. Earn some work time first!");
      return;
    }
    rewardTimer = setInterval(() => {
      if (rewardSeconds > 0) {
        rewardSeconds--;
        updateUI();
      } else {
        clearInterval(rewardTimer);
        rewardRunning = false;
        document.getElementById('rewardBtn').innerText = "Start Reward";
      }
    }, 1000);
    rewardRunning = true;
    document.getElementById('rewardBtn').innerText = "Pause Reward";
  }
}

// Spend slider update
function updateSpendSlider() {
  const slider = document.getElementById('spendSlider');
  const spendDisplay = document.getElementById('spendSecondsDisplay');
  const spendCost = document.getElementById('spendCost');

  slider.max = rewardSeconds;
  if (parseInt(slider.value) > slider.max) slider.value = slider.max;

  spendDisplay.innerText = slider.value;
  spendCost.innerText = (slider.value * COST_PER_SECOND).toFixed(2);
}

// Slider input event
document.getElementById('spendSlider').addEventListener('input', updateSpendSlider);

// Spend the selected reward time
function spendReward() {
  const slider = document.getElementById('spendSlider');
  let toSpend = parseInt(slider.value);
  if (toSpend <= 0) {
    alert("Select a positive amount of time to spend.");
    return;
  }
  if (toSpend > rewardSeconds) {
    alert("Cannot spend more time than available.");
    return;
  }
  rewardSeconds -= toSpend;
  earnedSeconds -= toSpend;
  workSeconds = Math.floor(earnedSeconds / 60) * 300;
  updateUI();
  updateSpendSlider();
}

// Initialize UI on load
window.onload = () => {
  updateUI();
};
