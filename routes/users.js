import { response, Router } from 'express';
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

// GET all users
router.get('/', (req, res) => {
    const users = readUsers();
    const safeusers = users.users.map(({password, ...rest}) => rest);

    res.status(200).json({
        success: true,
        response: 'successfully fetch all users',
        data: safeusers
    });
});

// GET specific user
router.get('/:id', (req, res) => {
    const users = readUsers();

    const { id } = req.params;
    const safeusers = users.users.map(({password, ...rest}) => rest);
    const specificuser = safeusers.find((s)=> s.id == id)

    if(!specificuser){
        return res.status(404).json({
            success: false,
            response: 'user not found.'
        })
    }

    res.status(200).json({
        success: true,
        response: 'successfully fetch user',
        data: [specificuser]
    });
});

// POST new user
router.post('/new-user', (req, res) => {
    const users = readUsers();

    const { name, email, password, taskAssigned } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, response: "name, email & password are required fields" });
    }

    const exist = users.users.filter((s)=> s.name == name || s.email == email);
    if(exist.length > 0) {
        return res
        .status(400)
        .json({ success: false, response: "User already exist." });
    }

    const newUser = {
      id: uuidv4(),
      name: name,
      email: email,
      password: btoa(password),
      taskAssigned: taskAssigned || [],
    };

    // Add new task
    users.users.push(newUser);

    // Save updated tasks back to JSON file
    writeUsers(users)

    res.status(201).json({ success: true, response: "User Added Successfully" });
});

// PUT edit user details
router.put('/update-user/:id', (req, res) => {
    const users = readUsers();

    const { id } = req.params;
    const { name, email, password, taskAssigned } = req.body;

    const userInd = users.users.findIndex((s) => String(s.id) === String(id));

    if(userInd === -1){
        return res.status(404).json({
            success: false,
            response: 'user not found.'
        })
    }

    const updatedUser = {
      ...users.users[userInd],
      name: name || users.users[userInd].name,
      email: email || users.users[userInd].email,
      password: btoa(password) || users.users[userInd].password,
      taskAssigned: taskAssigned || users.users[userInd].taskAssigned,
    };

    users.users[userInd] = updatedUser;

    writeUsers(users)

    res.status(200).json({ success: true, response: "User Details Updated Successfully" });

});

// DELETE user
router.delete('/delete-user/:id', (req, res) => {
    const users = readUsers();

    const { id } = req.params;

    const userInd = users.users.findIndex((r) => String(r.id) == String(id));

    if(userInd === -1){
        return res.status(404).json({
            success: false,
            response: 'user not found'
        })
    }

    users.users.splice(userInd, 1);

    writeUsers(users)

    const safeusers = users.users.map(({password, ...rest}) => rest);

    res.status(200).json({success: true, response: 'task deleted successfully', data: safeusers})
});

// User creates new task 
router.post('/:id/create-task', (req, res) => {
    const users = readUsers();
    const tasks = readTasks();

    const { id } = req.params;
    const { title, description, status, priority, due_date } = req.body;

    const userInd = users.users.findIndex((s) => String(s.id) === String(id));

    if(userInd === -1){
        return res.status(404).json({
            success: false,
            response: 'user not found.'
        })
    }

    if (!title) {
        return res.status(400).json({ success: false, response: 'title is required' });
    }

    const newTask = {
      id: uuidv4(),
      title,
      description: description || "",
      status: status || "pending",
      priority: priority || "low",
      due_date: due_date || null,
    };

    const updatedUser = {
      ...users.users[userInd],
      taskAssigned: [...users.users[userInd].taskAssigned, newTask.id],
    };

    tasks.tasks.push(newTask);
    users.users[userInd] = updatedUser;

    const safeusers = users.users.map(({password, ...rest}) => rest);

    // Save updated tasks/user back to JSON file
    writeTasks(tasks)
    writeUsers(users)

    res.status(201).json({ 
        success: true, 
        data:  {
            users: safeusers,
            tasks: newTask
        }
    });
});

export default router