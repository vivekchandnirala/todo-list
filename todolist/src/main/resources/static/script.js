let currentUserId = localStorage.getItem('userId') || null;

window.onload = function() {
    const savedName = localStorage.getItem('userName');
    if(currentUserId && savedName) showDashboard(savedName);
}

async function auth(type) {
    const u = document.getElementById('username').value;
    const p = document.getElementById('password').value;
    if(!u || !p) return alert("Fill credentials");

    const res = await fetch(`http://localhost:8080/api/auth/${type}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: u, password: p})
    });
    const data = await res.text();
    if(!isNaN(data)) {
        currentUserId = data;
        localStorage.setItem('userId', data);
        localStorage.setItem('userName', u);
        showDashboard(u);
    } else alert(data);
}

function showDashboard(name) {
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('todo-container').style.display = 'block';
    document.getElementById('user-display').innerText = name;
    loadTasks();
}

async function addTask() {
    const task = {
        description: document.getElementById('taskDesc').value,
        priority: document.getElementById('taskPriority').value,
        status: document.getElementById('taskStatus').value,
        deadline: document.getElementById('taskDeadline').value,
        userId: currentUserId
    };
    await fetch('http://localhost:8080/api/tasks/add', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(task)
    });
    document.getElementById('taskDesc').value = '';
    loadTasks();
}

async function loadTasks(sortBy = '') {
    const prio = document.getElementById('filterPriority').value;
    const stat = document.getElementById('filterStatus').value;
    let url = `http://localhost:8080/api/tasks/user/${currentUserId}?sortBy=${sortBy}`;
    if(prio) url += `&priority=${prio}`;
    if(stat) url += `&status=${stat}`;

    const res = await fetch(url);
    const tasks = await res.json();
    const list = document.getElementById('taskList');
    list.innerHTML = '';
    tasks.forEach(t => {
        list.innerHTML += `
            <div class="task-card ${t.priority}">
                <h3 style="margin:0">${t.description}</h3>
                <small>Deadline: ${t.deadline}</small><br>
                <strong>${t.priority} | ${t.status}</strong>
                <button onclick="deleteTask(${t.id})" style="float:right; border:none; background:none; color:red; cursor:pointer"><i class="fas fa-trash"></i></button>
            </div>`;
    });
}

function logout() { localStorage.clear(); location.reload(); }
async function deleteTask(id) { await fetch(`http://localhost:8080/api/tasks/delete/${id}`, {method:'DELETE'}); loadTasks(); }