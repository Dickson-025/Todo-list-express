import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

const router = Router();

const tasksFile = path.join('data', 'taskData.json');
const usersFile = path.join('data', 'userData.json');

const readUsers = () => JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
const writeUsers = (data) => fs.writeFileSync(usersFile, JSON.stringify(data, null, 2));

const readTasks = () => JSON.parse(fs.readFileSync(tasksFile, 'utf-8'));
const writeTasks = (data) => fs.writeFileSync(tasksFile, JSON.stringify(data, null, 2));

// GET all tasks
router.get('/', (req, res) => {
    const tasks = readTasks();
    res.status(200).json({
        success: true,
        response: 'successfully fetch all tasks',
        data: tasks
    });
});

// POST new task
router.post('/new-task', (req, res) => {
    const tasks = readTasks();
    const { title, description, status, priority, due_date } = req.body;

    if (!title) {
        return res.status(400).json({ success: false, response: 'title is required' });
    }

    const newTask = {
        id: uuidv4(),
        title,
        description: description || '',
        status: status || 'pending',
        priority: priority || 'low',
        due_date: due_date || null
    };

    // Add new task
    tasks.tasks.push(newTask);

    // Save updated tasks back to JSON file
    writeTasks(tasks);

    res.status(201).json({ success: true, data: newTask });
});

// PUT edit task 
router.put('/update-task/:id', (req, res) => {
    const tasks = readTasks();
    const { id } = req.params;
    const { title, description, status, priority, due_date } = req.body;

    const taskInd = tasks.tasks.findIndex((r) => String(r.id) == String(id));
    if(taskInd === -1) {
        return res.status(404).json({
            success: false,
            response: 'task not found'
        })
    }

    const updatedTask = {
        ...tasks.tasks[taskInd],
        title: title || tasks.tasks[taskInd].title,
        description: description || tasks.tasks[taskInd].description,
        status: status || tasks.tasks[taskInd].status,
        priority: priority || tasks.tasks[taskInd].priority,
        due_date: due_date || tasks.tasks[taskInd].due_date,
    };

    tasks.tasks[taskInd] = updatedTask;

    writeTasks(tasks);
    res.status(200).json({success: true, data: updatedTask});
})

// DELETE any task
router.delete('/delete-task/:id', (req, res) => {
    const tasks = readTasks();
    const users = readUsers();

    const { id } = req.params;
    const taskInd = tasks.tasks.findIndex((r) => String(r.id) == String(id));

    if(taskInd === -1){
        return res.status(404).json({
            success: false,
            response: 'task not found'
        })
    }

    tasks.tasks.splice(taskInd, 1);
    users.users.forEach(u => {
        u.taskAssigned = u.taskAssigned.filter(tid => tid !== id);
    });

    writeTasks(tasks);
    writeUsers(users);

    res.status(200).json({success: true, response: 'task deleted successfully', data: tasks})
})

export default router;
