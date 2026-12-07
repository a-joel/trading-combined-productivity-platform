import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TodoList.css';
import { getCurrentUserId } from '../../../utils/userInstance';

// TODO: Replace with your actual backend URL
const API_URL = 'http://localhost:5000/api/todos'; 

const TodoList = () => {
    const [todos, setTodos] = useState([]);
    const [newTitle, setNewTitle] = useState('');
    const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
    const [loading, setLoading] = useState(true);
    
    // TODO: Replace with actual logged-in user's ID
    const currentUserId = getCurrentUserId(); 

    // 1. Fetch Todos
    const fetchTodos = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}?userId=${currentUserId}&filter=${filter}`);
            setTodos(res.data.data);
        } catch (error) {
            console.error("Error fetching todos:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTodos();
    }, [filter]); // Re-fetch when filter changes

    // 2. Add Todo
    const handleAddTodo = async (e) => {
        e.preventDefault();
        if (!newTitle.trim()) return;

        try {
            const res = await axios.post(API_URL, { userId: currentUserId, title: newTitle });
            setTodos([res.data.data, ...todos]); // Add to top of list
            setNewTitle(''); // Clear input
        } catch (error) {
            alert(error.response?.data?.error || "Failed to add task");
        }
    };

    // 3. Toggle Complete
    const handleToggle = async (id, currentStatus) => {
        try {
            const res = await axios.patch(`${API_URL}/${id}`, { isCompleted: !currentStatus });
            setTodos(todos.map(todo => 
                todo._id === id ? { ...todo, isCompleted: !currentStatus } : todo
            ));
        } catch (error) {
            console.error("Error toggling todo:", error);
        }
    };

    // 4. Delete Todo
    const handleDelete = async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);
            setTodos(todos.filter(todo => todo._id !== id)); // Remove from UI
        } catch (error) {
            console.error("Error deleting todo:", error);
        }
    };

    return (
        <div className="todo-container">
            <header className="todo-header">
                <h1>📝 My Tasks</h1>
                <div className="stats">
                    {todos.filter(t => !t.isCompleted).length} tasks left
                </div>
            </header>

            {/* Add Task Form */}
            <form className="todo-form" onSubmit={handleAddTodo}>
                <input 
                    type="text" 
                    className="todo-input"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="What needs to be done?"
                    autoFocus
                />
                <button type="submit" className="btn-add">Add</button>
            </form>

            {/* Filters */}
            <div className="filters">
                <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
                <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>Active</button>
                <button className={filter === 'completed' ? 'active' : ''} onClick={() => setFilter('completed')}>Completed</button>
            </div>

            {/* Todo List */}
            <ul className="todo-list">
                {loading ? (
                    <p className="loading-text">Loading tasks...</p>
                ) : todos.length === 0 ? (
                    <p className="empty-state">No tasks here. Enjoy your free time!</p>
                ) : (
                    todos.map((todo) => (
                        <li key={todo._id} className={`todo-item ${todo.isCompleted ? 'completed' : ''}`}>
                            <div className="todo-left" onClick={() => handleToggle(todo._id, todo.isCompleted)}>
                                <div className="checkbox">
                                    {todo.isCompleted && <span>✓</span>}
                                </div>
                                <span className="todo-title">{todo.title}</span>
                            </div>
                            <button className="btn-delete" onClick={() => handleDelete(todo._id)}>
                                🗑️
                            </button>
                        </li>
                    ))
                )}
            </ul>
        </div>
    );
};

export default TodoList;