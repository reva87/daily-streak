
const $ = id => document.getElementById(id);

const KEY = "dailyStreak_v2";

let data = JSON.parse(localStorage.getItem(KEY) || "null") || {
  tasks: [],
  days: {},
  wallpaper: null
};

let selectedTask = null;

function today() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    render();
  } catch (e) {
    alert("Storage is full. Export a backup and remove large images.");
  }
}

$("today").textContent = new Date().toDateString();

function showAddTask() {
  $("taskModal").classList.remove("hidden");
}

function closeTask() {
  $("taskModal").classList.add("hidden");
}

function saveTask() {
  const name = $("taskName").value.trim();

  if (!name) {
    alert("Enter a task name.");
    return;
  }

  data.tasks.push({
    id: Date.now().toString(),
    name,
    proof: $("proofType").value,
    target: $("targetTime").value,
    created: today()
  });

  $("taskName").value = "";
  closeTask();
  save();
}

function isComplete(id) {
  return !!data.days[today()]?.tasks?.[id];
}

function openProof(id) {
  selectedTask = data.tasks.find(t => t.id === id);

  if (!selectedTask || isComplete(id)) return;

  $("proofTaskName").textContent = selectedTask.name;
  $("proofMethod").value =
    selectedTask.proof === "any" ? "photo" : selectedTask.proof;

  $("targetDisplay").textContent = selectedTask.target || "06:00";

  $("photoInput").value = "";
  $("timeInput").value = "";
  $("writtenProof").value = "";
  $("photoPreview").src = "";

  changeProofMethod();
  clearPaper();

  $("proofModal").classList.remove("hidden");
}

function closeProof() {
  $("proofModal").classList.add("hidden");
}

function changeProofMethod() {
  const method = $("proofMethod").value;

  ["photo", "writing", "text", "time"].forEach(type => {
    $(type + "Area").classList.toggle(
      "hidden",
      type !== method
    );
  });
}

$("photoInput").addEventListener("change", e => {
  const file = e.target.files[0];
  if (file) {
    $("photoPreview").src = URL.createObjectURL(file);
  }
});

const canvas = $("paper");
const ctx = canvas.getContext("2d");

function clearPaper() {
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#555";
  ctx.font = "20px Arial";
  ctx.fillText(selectedTask?.name || "Practice", 15, 28);
  ctx.fillText(today(), 15, 55);
}

let drawing = false;
let erase = false;

function point(e) {
  const r = canvas.getBoundingClientRect();

  return {
    x: (e.clientX - r.left) * canvas.width / r.width,
    y: (e.clientY - r.top) * canvas.height / r.height
  };
}

canvas.addEventListener("pointerdown", e => {
  drawing = true;
  canvas.setPointerCapture(e.pointerId);

  const p = point(e);
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
});

canvas.addEventListener("pointermove", e => {
  if (!drawing) return;

  const p = point(e);

  ctx.strokeStyle = erase ? "white" : $("penColor").value;
  ctx.lineWidth = erase ? 25 : Number($("penSize").value) * 2;
  ctx.lineCap = "round";

  ctx.lineTo(p.x, p.y);
  ctx.stroke();
});

canvas.addEventListener("pointerup", () => drawing = false);
canvas.addEventListener("pointercancel", () => drawing = false);

async function submitProof() {
  if (!selectedTask) return;

  const method = $("proofMethod").value;
  let proof = {
    method,
    date: today(),
    submittedAt: new Date().toISOString()
  };

  if (method === "photo" || method === "time") {
    const file = method === "photo"
      ? $("photoInput").files[0]
      : $("timeInput").files[0];

    if (!file) {
      alert("Please select a photo.");
      return;
    }

    proof.image = await imageToData(file);

    if (method === "time") {
      const [h, m] = (selectedTask.target || "06:00")
        .split(":").map(Number);

      const now = new Date();
      const current = now.getHours() * 60 + now.getMinutes();

      if (current > h * 60 + m) {
        alert("The current submission time is later than your target.");
        return;
      }
    }
  }

  if (method === "writing") {
    proof.image = canvas.toDataURL("image/jpeg", 0.75);
  }

  if (method === "text") {
    proof.text = $("writtenProof").value.trim();

    if (!proof.text) {
      alert("Write something before submitting.");
      return;
    }
  }

  const day = today();

  data.days[day] ||= { tasks: {}, proofs: {} };

  data.days[day].tasks[selectedTask.id] = true;
  data.days[day].proofs[selectedTask.id] = proof;

  closeProof();
  save();

  if (allComplete()) {
    alert("🎉 All tasks completed! Your daily bookshelf is ready.");
  }
}

function imageToData(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const max = 1000;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");

      c.width = img.width * scale;
      c.height = img.height * scale;

      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);

      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.7));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image could not be loaded."));
    };

    img.src = url;
  });
}

function allComplete() {
  const tasks = data.tasks;

  return tasks.length > 0 &&
    tasks.every(t => isComplete(t.id));
}

function getBooks() {
  return data.tasks.filter(t => isComplete(t.id));
}

function renderBooks() {
  const shelf = $("bookshelf");
  shelf.innerHTML = "";

  const colors = [
    "#b66b52", "#6487a8", "#72936f",
    "#8c70aa", "#c08a45", "#577f80"
  ];

  getBooks().forEach((task, i) => {
    const book = document.createElement("div");

    book.className = "book";
    book.style.background = colors[i % colors.length];
    book.textContent = task.name;

    shelf.appendChild(book);
  });

  if (!getBooks().length) {
    shelf.textContent = "Complete a task to earn your first book 📚";
  }
}

function getStreak() {
  let count = 0;
  const d = new Date();

  if (!allComplete()) d.setDate(d.getDate() - 1);

  while (true) {
    const key = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");

    const tasks = data.tasks;

    if (!tasks.length ||
        !tasks.every(t => data.days[key]?.tasks?.[t.id])) break;

    count++;
    d.setDate(d.getDate() - 1);
  }

  return count;
}

function renderTasks() {
  const list = $("taskList");
  list.innerHTML = "";

  data.tasks.forEach(task => {
    const row = document.createElement("div");
    row.className = "task";

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;

    const actions = document.createElement("div");

    const button = document.createElement("button");
    button.textContent = isComplete(task.id) ? "✓ Done" : "＋ Proof";
    button.disabled = isComplete(task.id);
    button.onclick = () => openProof(task.id);

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => {
      const updated = prompt("Edit task name", task.name);
      if (updated?.trim()) {
        task.name = updated.trim();
        save();
      }
    };

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = () => {
      if (confirm("Delete this task?")) {
        data.tasks = data.tasks.filter(t => t.id !== task.id);
        save();
      }
    };

    actions.append(button, edit, del);
    row.append(name, actions);
    list.appendChild(row);
  });
}

function render() {
  $("streak").textContent = getStreak();

  $("progress").textContent =
    `${getBooks().length} of ${data.tasks.length} tasks completed`;

  renderTasks();
  renderBooks();
  renderCalendar();
}

function renderCalendar() {
  const el = $("calendar");
  if (!el) return;

  el.textContent = "Attendance is recorded from your daily task history.";
}

function showBookshelf() {
  document.querySelector("#bookshelf")
    .scrollIntoView({ behavior: "smooth" });
}

function showCalendar() {
  document.querySelector("#calendar")
    .scrollIntoView({ behavior: "smooth" });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function removeWallpaper() {
  data.wallpaper = null;
  document.body.style.backgroundImage = "";
  save();
}

$("wallpaperInput").onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;

  data.wallpaper = await imageToData(file);

  document.body.style.backgroundImage =
    `url("${data.wallpaper}")`;

  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundAttachment = "fixed";

  save();
};

function exportData() {
  const blob = new Blob(
    [JSON.stringify(data)],
    { type: "application/json" }
  );

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "daily-streak-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

$("importInput").onchange = async e => {
  try {
    const file = e.target.files[0];
    if (!file) return;

    const imported = JSON.parse(await file.text());

    if (!Array.isArray(imported.tasks) || !imported.days) {
      throw new Error("Invalid backup");
    }

    data = imported;
    save();

    alert("Backup imported successfully.");
  } catch {
    alert("Invalid backup file.");
  }
};

render();
