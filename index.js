import express from 'express';
import cors from 'cors';
import taskRouter from './routes/tasks.js';
import userRouter from './routes/users.js';

const app = express();
const PORT = 3000                                             // Define Your PORT here

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Welcome to todo-list');
});

// API routes fetch here
app.use('/tasks', taskRouter)
app.use('/users', userRouter)

app.all('*', (req, res) => {
    res.status(404).json({
        success: false,
        response: 'API not built'
    });
});

app.listen(PORT, ()=> console.log(`Server is deployed on: http://localhost:${PORT}`));