// countOpen(tasks) -> how many tasks are not done.
function countOpen(tasks) {
  const open = tasks.filter((task) => !task.done); // new list of the not-done tasks
  return open.length;
}

// Works in Node (require) and in the browser (<script src>).
if (typeof module !== "undefined") module.exports = { countOpen };
