document.addEventListener('DOMContentLoaded', (event) => {
    // טען משימות שמורות כאשר הדף נטען
    loadTasks();
});

// פונקציות לשמירה וטעינה
function saveTasks() {
    const taskList = document.getElementById('taskList');
    // שומר את כל התוכן הפנימי של רשימת המשימות כטקסט
    localStorage.setItem('tasks', taskList.innerHTML);
}

function loadTasks() {
    const taskList = document.getElementById('taskList');
    const savedTasks = localStorage.getItem('tasks');

    if (savedTasks) {
        taskList.innerHTML = savedTasks;
        // חשוב: חיבור מחדש של אירועי ה-click ובדיקת תאריכים לכל המשימות שנטענו
        attachTaskEventsAndCheckDates(); 
    }
}

// פונקציות עזר לאירועים
function toggleCompleted() {
    this.classList.toggle('completed');
    // אם מסמנים כבוצע, נסיר את הסימון של 'פג תוקף' (Overdue)
    if (this.classList.contains('completed')) {
        this.classList.remove('overdue');
    } else {
         // אם ביטלו 'בוצע', נבדוק שוב את התאריך
        checkDueDate(this);
    }
    saveTasks(); 
}

function deleteTask(event) {
    event.stopPropagation(); // מונע מ-toggleCompleted לפעול יחד
    this.parentElement.remove();
    saveTasks(); 
}

// **פונקציה לבדיקת תאריך יעד**
function checkDueDate(li) {
    const dateSpan = li.querySelector('.due-date');
    if (dateSpan) {
        const dueDateStr = dateSpan.getAttribute('data-date');
        const dueDate = new Date(dueDateStr);
        const today = new Date();
        
        // משווים רק תאריכים (שנה/חודש/יום)
        dueDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        // אם התאריך של המשימה קטן מהיום, ורק אם המשימה אינה מסומנת כ'בוצעה'
        if (dueDate < today && !li.classList.contains('completed')) {
            li.classList.add('overdue'); 
        } else {
            li.classList.remove('overdue');
        }
    }
}

// **פונקציה לחבר אירועים ובדיקת תאריכים לכל המשימות הקיימות**
function attachTaskEventsAndCheckDates() {
    const tasks = document.querySelectorAll('#taskList li');
    tasks.forEach(li => {
        // חיבור מחדש של אירועי ה-click
        li.removeEventListener('click', toggleCompleted);
        li.addEventListener('click', toggleCompleted);

        // חיבור מחדש של אירוע המחיקה
        const deleteBtn = li.querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.removeEventListener('click', deleteTask);
            deleteBtn.addEventListener('click', deleteTask);
        }
        
        // בדיקת תאריך יעד לכל משימה
        checkDueDate(li);
    });
}

// **הפונקציה הראשית להוספת משימה חדשה**
function addTask() {
    const input = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    
    const taskText = input.value.trim();
    const dueDate = dateInput.value; 

    if (taskText === '') {
        alert('אנא הזן משימה.');
        return;
    }

    const taskList = document.getElementById('taskList');
    const li = document.createElement('li');
    li.innerText = taskText;

    // הוספת התאריך לפריט המשימה
    if (dueDate) {
        const dateSpan = document.createElement('span');
        dateSpan.innerText = ` (יעד: ${dueDate})`;
        dateSpan.className = 'due-date';
        // שמירת התאריך כ-data attribute
        dateSpan.setAttribute('data-date', dueDate); 
        li.appendChild(dateSpan);
    }
    
    li.addEventListener('click', toggleCompleted); 

    const deleteBtn = document.createElement('button');
    deleteBtn.innerText = '✖';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', deleteTask);

    li.appendChild(deleteBtn);
    taskList.appendChild(li);

    // בדיקת תאריך לאחר ההוספה
    checkDueDate(li);

    // שמירת המשימות ואיפוס שדות הקלט
    saveTasks(); 
    input.value = '';
    dateInput.value = ''; 
}