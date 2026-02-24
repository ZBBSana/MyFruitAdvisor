const { ipcRenderer } = require('electron');

let allFruits = [];
let myFruits = [];

const fruitImages = {
  Apple: "fruitimages/apple.webp", Banana: "fruitimages/banana.jpg",
  Mango: "fruitimages/mango.webp", Orange: "fruitimages/orange.jpg",
  Strawberry: "fruitimages/strawberry.jpg", Pineapple: "fruitimages/pineapple.webp",
  Grapes: "fruitimages/grapes.webp", Watermelon: "fruitimages/watermelon.webp",
  Papaya: "fruitimages/papaya.jpg", Kiwi: "fruitimages/kiwi.png",
  Pear: "fruitimages/pear.jpg", Cherry: "fruitimages/cherry.jpg",
  Blueberry: "fruitimages/blueberry.jpg", Guava: "fruitimages/guava.jpg",
  Dragonfruit: "fruitimages/dragonfruit.jpg"
};

// Fetch API Data
fetch("https://www.fruityvice.com/api/fruit/all")
  .then(response => response.json())
  .then(data => {
    allFruits = data;
    displayFruits(data); 
    loadMyFruits();      
  })
  .catch(error => console.error("Error fetching fruits:", error));

// READ: Display Explorer Cards (fruits.html)
function displayFruits(data) {
  const container = document.getElementById("fruit-container");
  if (!container) return; 
  
  container.innerHTML = "";
  data.forEach((fruit, index) => {
    const imagePath = fruitImages[fruit.name] || "fruitimages/default.jpg";
    container.innerHTML += `
      <div class="fruit-card">
        <h3>${fruit.name}</h3>
        <img src="${imagePath}" alt="${fruit.name}" width="120">
        <p>Calories: ${fruit.nutritions.calories}</p>
        <button onclick="addFruit(${index})">Add to Advisor</button>
      </div>
    `;
  });
}

// CREATE: Add fruit to list
async function addFruit(index) {
  let fruitToAdd = { ...allFruits[index], note: "" }; 
  myFruits.push(fruitToAdd);
  await saveMyFruits(); 
  alert(`${fruitToAdd.name} added!`);
  renderMyFruits();
}

// READ & UPDATE UI: Render the Advisor list (personalfruits.html)
// ONLY ONE version of this function should exist
function renderMyFruits() {
  const list = document.getElementById("my-fruits") || document.getElementById("myList");
  if (!list) return; 
  
  list.innerHTML = "";
  myFruits.forEach((fruit, i) => {
    const imagePath = fruitImages[fruit.name] || "fruitimages/default.jpg";
    list.innerHTML += `
      <div class="fruit-card">
        <img src="${imagePath}" alt="${fruit.name}" width="100">
        <h3>${fruit.name}</h3>
        <p><strong>Current Note:</strong> ${fruit.note || "<i>No note yet</i>"}</p>
        
        <input type="text" id="note-input-${i}" placeholder="Edit health goal...">
        <button onclick="updateNote(${i})">Save Note</button>
        
        <button onclick="deleteFruit(${i})" style="background-color: #e74c3c;">Delete</button>
      </div>
    `;
  });
}

// UPDATE: The logic to save the input text to the JSON file
async function updateNote(index) {
  const input = document.getElementById(`note-input-${index}`);
  if (input.value.trim() === "") {
      alert("Please enter a note before saving.");
      return;
  }

  // Update data
  myFruits[index].note = input.value;
  
  // Persist to file
  await saveMyFruits();
  
  // Feedback and Refresh
  alert(`Note updated for ${myFruits[index].name}!`);
  renderMyFruits();
}

// DELETE: Remove from list
async function deleteFruit(i) {
  const name = myFruits[i].name;
  myFruits.splice(i, 1);
  await saveMyFruits();
  renderMyFruits();
  alert(`${name} removed!`);
}

// IPC BRIDGE
async function saveMyFruits() {
  await ipcRenderer.invoke('save-fruits', myFruits);
}

async function loadMyFruits() {
  const saved = await ipcRenderer.invoke('load-fruits');
  myFruits = saved || [];
  renderMyFruits();
}

// CALCULATIONS
function showAverageCalories() {
  if (myFruits.length === 0) return alert("No fruits selected yet!");
  let avg = (myFruits.reduce((sum, f) => sum + f.nutritions.calories, 0) / myFruits.length).toFixed(2);
  alert(`Your Advisor Average Calories: ${avg} kcal`);
}

function showHighestSugar() {
  if (myFruits.length === 0) return alert("No fruits selected yet!");
  let max = myFruits.reduce((a, b) => a.nutritions.sugar > b.nutritions.sugar ? a : b);
  alert(`Highest Sugar Fruit: ${max.name} (${max.nutritions.sugar} g)`);
}