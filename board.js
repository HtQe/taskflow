const COLUMNS = ["todo", "doing", "done"];
// shortcut: tasks live in localStorage, not the API; upgrade when the backend is deployed.
let tasks = JSON.parse(localStorage.getItem("board") || "[]");
if (!tasks.length) {
  tasks = [
    { id: 1, title: "Plan sprint", priority: "high", status: "todo" },
    { id: 2, title: "Write tests", priority: "medium", status: "doing" },
    { id: 3, title: "Review PR", priority: "low", status: "done" },
  ];
}

function render() {
  localStorage.setItem("board", JSON.stringify(tasks));
  document.querySelectorAll(".column").forEach((col) => {
    const list = tasks.filter((t) => t.status === col.dataset.status);
    col.querySelector("h2 span").textContent = list.length;
    const cards = col.querySelector(".cards");
    cards.replaceChildren(...list.map(card));
  });
}

function card(task) {
  const el = document.createElement("div");
  el.className = "card";
  el.draggable = true;
  el.ondragstart = (e) => { e.dataTransfer.setData("text/plain", task.id); el.classList.add("dragging"); };
  el.ondragend = () => el.classList.remove("dragging");

  const title = document.createElement("span");
  title.textContent = task.title; // textContent: user text is never parsed as HTML

  const badge = document.createElement("span");
  badge.className = `badge ${task.priority}`;
  badge.textContent = task.priority;

  const del = document.createElement("button");
  del.textContent = "✕";
  del.title = "Delete";
  del.onclick = () => { tasks = tasks.filter((t) => t !== task); render(); };

  // Buttons let you move cards without dragging (touch screens, keyboard).
  const move = (step) => {
    const i = COLUMNS.indexOf(task.status) + step;
    if (i >= 0 && i < COLUMNS.length) { task.status = COLUMNS[i]; render(); }
  };
  const left = document.createElement("button");
  left.textContent = "←";
  left.onclick = () => move(-1);
  const right = document.createElement("button");
  right.textContent = "→";
  right.onclick = () => move(1);

  const top = document.createElement("div");
  top.className = "row";
  top.append(badge, del);
  const bottom = document.createElement("div");
  bottom.className = "row";
  bottom.append(left, right);
  el.append(title, top, bottom);
  return el;
}

document.querySelectorAll(".column").forEach((col) => {
  col.ondragover = (e) => { e.preventDefault(); col.classList.add("over"); };
  col.ondragleave = () => col.classList.remove("over");
  col.ondrop = (e) => {
    e.preventDefault();
    col.classList.remove("over");
    const task = tasks.find((t) => t.id === Number(e.dataTransfer.getData("text/plain")));
    if (task) { task.status = col.dataset.status; render(); }
  };
});

document.getElementById("form").onsubmit = (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  if (!title) return;
  const id = Math.max(0, ...tasks.map((t) => t.id)) + 1;
  tasks.push({ id, title, priority: document.getElementById("priority").value, status: "todo" });
  e.target.reset();
  render();
};

render();
