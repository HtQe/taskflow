# ============================================================
# TaskFlow API — Day 7 exercise: "Your first three endpoints"
# ============================================================

from typing import Literal            # Literal = allow only specific values

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

# The app object. Every @app.get / @app.post below attaches to it.
app = FastAPI(title="TaskFlow API")


# ------------------------------------------------------------
# Pydantic models: they describe the JSON shape we accept/return
# ------------------------------------------------------------
class TaskCreate(BaseModel):
    """What the client sends when creating a task."""
    # title: text, 1 to 100 characters (empty title -> 422)
    title: str = Field(min_length=1, max_length=100)
    # priority: only low / medium / high, default is "medium"
    priority: Literal["low", "medium", "high"] = "medium"


class Task(TaskCreate):
    """What we send back: everything in TaskCreate + id + status."""
    id: int
    status: Literal["todo", "doing", "done"]


# ------------------------------------------------------------
# "Database" for today: a plain Python list of dicts (3 seed tasks)
# Restart the server and it resets. Tomorrow: PostgreSQL.
# ------------------------------------------------------------
TASKS = [
    {"id": 1, "title": "Plan sprint",  "priority": "high",   "status": "todo"},
    {"id": 2, "title": "Write tests",  "priority": "medium", "status": "done"},
    {"id": 3, "title": "Review PR",    "priority": "low",    "status": "doing"},
]


def next_id() -> int:
    """Next free id = biggest existing id + 1 (1 if the list is empty)."""
    return max((t["id"] for t in TASKS), default=0) + 1


# ------------------------------------------------------------
# Endpoint 1: GET /tasks  (with ?status= and ?limit=)
# ------------------------------------------------------------
@app.get("/tasks", response_model=list[Task])
def list_tasks(status: Literal["todo", "doing", "done"] | None = None,
               limit: int = 20):
    # Keep a task if no status filter was given, or if its status matches.
    result = [t for t in TASKS if status is None or t["status"] == status]
    return result[:limit]          # [:limit] = only the first `limit` items


# ------------------------------------------------------------
# Endpoint 2: GET /tasks/{task_id}
# ------------------------------------------------------------
@app.get("/tasks/{task_id}", response_model=Task)
def get_task(task_id: int):        # "abc" instead of a number -> 422
    for task in TASKS:
        if task["id"] == task_id:
            return task
    # Unknown id -> 404 JSON error instead of a crash (500)
    raise HTTPException(status_code=404, detail="Task not found")


# ------------------------------------------------------------
# Endpoint 3: POST /tasks  -> 201 Created
# ------------------------------------------------------------
@app.post("/tasks", status_code=201, response_model=Task)
def create_task(data: TaskCreate):
    task = data.model_dump()                       # model -> dict
    task |= {"id": next_id(), "status": "todo"}    # add the server-side fields
    TASKS.append(task)
    return task
