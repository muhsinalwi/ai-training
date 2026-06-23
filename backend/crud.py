from bson import ObjectId
from datetime import datetime, timezone
from models import TodoCreate, TodoUpdate


def todo_helper(todo) -> dict:
    return {
        "id": str(todo["_id"]),
        "title": todo["title"],
        "description": todo.get("description"),
        "completed": todo["completed"],
        "created_at": todo["created_at"],
        "updated_at": todo["updated_at"],
    }


async def get_all_todos(db):
    todos = []
    async for todo in db["todos"].find().sort("created_at", -1):
        todos.append(todo_helper(todo))
    return todos


async def create_todo(db, data: TodoCreate):
    now = datetime.now(timezone.utc)
    todo = {
        "title": data.title,
        "description": data.description,
        "completed": False,
        "created_at": now,
        "updated_at": now,
    }
    result = await db["todos"].insert_one(todo)
    created = await db["todos"].find_one({"_id": result.inserted_id})
    return todo_helper(created)


async def get_todo(db, todo_id: str):
    if not ObjectId.is_valid(todo_id):
        return None
    todo = await db["todos"].find_one({"_id": ObjectId(todo_id)})
    return todo_helper(todo) if todo else None


async def update_todo(db, todo_id: str, data: TodoUpdate):
    if not ObjectId.is_valid(todo_id):
        return None
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        return await get_todo(db, todo_id)
    update_data["updated_at"] = datetime.now(timezone.utc)
    await db["todos"].update_one({"_id": ObjectId(todo_id)}, {"$set": update_data})
    return await get_todo(db, todo_id)


async def delete_todo(db, todo_id: str):
    if not ObjectId.is_valid(todo_id):
        return False
    result = await db["todos"].delete_one({"_id": ObjectId(todo_id)})
    return result.deleted_count == 1


async def toggle_todo(db, todo_id: str):
    todo = await get_todo(db, todo_id)
    if not todo:
        return None
    await db["todos"].update_one(
        {"_id": ObjectId(todo_id)},
        {"$set": {"completed": not todo["completed"], "updated_at": datetime.now(timezone.utc)}},
    )
    return await get_todo(db, todo_id)
