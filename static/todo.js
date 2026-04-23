const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "/login-page";
}

const todoForm = document.getElementById("todoForm");
const todoList = document.getElementById("todoList");
const todoMessage = document.getElementById("todoMessage");
const logoutBtn = document.getElementById("logoutBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");

const todoIdInput = document.getElementById("todoId");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const completedInput = document.getElementById("completed");

function authHeaders(json = true) {
    const headers = {
        "Authorization": `Bearer ${token}`
    };

    if (json) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

function resetForm() {
    todoIdInput.value = "";
    titleInput.value = "";
    descriptionInput.value = "";
    completedInput.checked = false;
    formTitle.textContent = "Create Todo";
    cancelEditBtn.classList.add("hidden");
}

function showMessage(text, success = false) {
    todoMessage.textContent = text;
    todoMessage.classList.toggle("success", success);
}

async function loadTodos() {
    try {
        const response = await fetch("/todos/", {
            method: "GET",
            headers: authHeaders(false)
        });

        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login-page";
            return;
        }

        const todos = await response.json();
        renderTodos(todos);
    } catch (error) {
        todoList.innerHTML = "<p>Failed to load todos</p>";
    }
}

function renderTodos(todos) {
    if (!todos.length) {
        todoList.innerHTML = "<p>No todos yet.</p>";
        return;
    }

    todoList.innerHTML = todos.map(todo => `
        <div class="todo-item">
            <div class="todo-header">
                <div>
                    <div class="todo-title">${escapeHtml(todo.title)}</div>
                    <div class="todo-description">${escapeHtml(todo.description || "")}</div>
                    <div class="todo-meta">
                        Status: <strong>${todo.completed ? "Completed" : "Pending"}</strong>
                    </div>
                </div>
            </div>

            <div class="todo-actions">
                <button onclick="editTodo(${todo.id}, '${escapeJs(todo.title)}', '${escapeJs(todo.description || "")}', ${todo.completed})">
                    Edit
                </button>
                <button class="danger-btn" onclick="deleteTodo(${todo.id})">
                    Delete
                </button>
            </div>
        </div>
    `).join("");
}

function escapeHtml(text) {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function escapeJs(text) {
    return text
        .replaceAll("\\", "\\\\")
        .replaceAll("'", "\\'")
        .replaceAll("\n", "\\n")
        .replaceAll("\r", "");
}

window.editTodo = function (id, title, description, completed) {
    todoIdInput.value = id;
    titleInput.value = title;
    descriptionInput.value = description;
    completedInput.checked = completed;
    formTitle.textContent = "Edit Todo";
    cancelEditBtn.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteTodo = async function (id) {
    const ok = confirm("Delete this todo?");
    if (!ok) return;

    try {
        const response = await fetch(`/todos/${id}`, {
            method: "DELETE",
            headers: authHeaders(false)
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.detail || "Delete failed");
            return;
        }

        showMessage("Todo deleted", true);
        loadTodos();
        resetForm();
    } catch (error) {
        showMessage("Something went wrong");
    }
};

todoForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    showMessage("");

    const id = todoIdInput.value.trim();
    const payload = {
        title: titleInput.value.trim(),
        description: descriptionInput.value.trim(),
        completed: completedInput.checked
    };

    try {
        let response;

        if (id) {
            response = await fetch(`/todos/${id}`, {
                method: "PUT",
                headers: authHeaders(true),
                body: JSON.stringify(payload)
            });
        } else {
            response = await fetch("/todos/", {
                method: "POST",
                headers: authHeaders(true),
                body: JSON.stringify(payload)
            });
        }

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.detail || "Save failed");
            return;
        }

        showMessage(id ? "Todo updated" : "Todo created", true);
        resetForm();
        loadTodos();
    } catch (error) {
        showMessage("Something went wrong");
    }
});

cancelEditBtn.addEventListener("click", () => {
    resetForm();
    showMessage("");
});

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "/login-page";
});

loadTodos();