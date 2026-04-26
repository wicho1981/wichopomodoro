let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks() {
    const taskList = document.getElementById('task-list');
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.index = index;
        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="flex-grow">${task.text}</span>
            <button class="delete-task-btn">✖</button>
        `;
        taskList.appendChild(li);
    });
}

function initTodoList() {
    const todoListWindow = document.getElementById('todo-list-window');
    const closeBtn = document.getElementById('todo-close-btn');
    const form = document.getElementById('add-task-form');
    const input = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');

    closeBtn.addEventListener('click', () => todoListWindow.classList.add('hidden'));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (text) {
            tasks.push({ text, completed: false });
            input.value = '';
            saveTasks();
            renderTasks();
        }
    });

    taskList.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (!li) return;
        const index = li.dataset.index;
        if (e.target.type === 'checkbox') {
            tasks[index].completed = e.target.checked;
        }
        if (e.target.classList.contains('delete-task-btn')) {
            tasks.splice(index, 1);
        }
        saveTasks();
        renderTasks();
    });

    renderTasks();
}

export { initTodoList };