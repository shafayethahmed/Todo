import React, { useState, useEffect } from "react";
import axios from "axios";
 
import "../css/ToDo.css";
// Laravel Backend URL
axios.defaults.baseURL = 'http://127.0.0.1:8000';
axios.defaults.withCredentials = false;

function TaskToDo() {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState("");

  // Fetch data if page insert or refresh
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get('/api/todos');
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  // Task add moment
  const addTask = async () => {
    if (!inputValue.trim()) return;

    try {
      const response = await axios.post('/api/todos', {
        value: inputValue
      });
      //mnual input also for very first display
      setTasks([...tasks, response.data]);
      setInputValue(""); 
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

   //deleting the task
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await axios.delete(`/api/todos/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

 //status update part
  const toggleComplete = async (task) => {
    try {
      const response = await axios.patch(`/api/todos/${task.id}`, {
        complete: !task.complete
      });
      
      const updated = tasks.map((t) => (t.id === task.id ? response.data : t));
      setTasks(updated);
      if (editId === task.id) cancelEdit();
    } catch (error) {
      console.error("Error toggling status:", error);
    }
  };

   //Task edit start from here
  const saveEdit = async () => {
    if (!editValue.trim()) return;
    try {
      const response = await axios.patch(`/api/todos/${editId}`, {
        value: editValue
      });
      
      const updated = tasks.map((t) => (t.id === editId ? response.data : t));
      setTasks(updated);
      cancelEdit();
    } catch (error) {
      console.error("Error saving edit:", error);
    }
  };

  const startEdit = (task) => {
    if (task.complete) return;
    setEditId(task.id);
    setEditValue(task.value);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditValue("");
  };

  return (
    <div className="todo-container">
      <h3>Task Manager (Total: {tasks.length})</h3>
      <p>Pending: {tasks.filter((task) => !task.complete).length} | Completed: {tasks.filter((task) => task.complete).length}</p>

      {/* Input Section */}
      <div className="input-section">
        <input
          type="text"
          placeholder="Enter task..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
        />
        <button onClick={addTask}>Add</button>
      </div>

      {/* Task Table */}
      <table className="task-table">
        <thead>
          <tr>
            <th></th>
            <th>Task</th>
            <th>Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {tasks.length === 0 ? (
            <tr><td colSpan="5" className="no-data">No tasks found</td></tr>
          ) : (
            tasks.map((task) => (
              <tr key={task.id} className={task.complete ? "row-complete" : ""}>
                <td>
                  <input
                    type="checkbox"
                    checked={task.complete}
                    onChange={() => toggleComplete(task)}
                  />
                </td>
                <td>
                  {editId === task.id ? (
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                      autoFocus
                    />
                  ) : (
                    <span className={task.complete ? "strike" : ""}>
                      {task.value}
                    </span>
                  )}
                </td>
                <td>{new Date(task.created_at).toLocaleDateString()}</td>
                <td>
                  <span className={task.complete ? "status complete" : "status pending"}>
                    {task.complete ? "Complete" : "Pending"}
                  </span>
                </td>
                <td className="action-btns">
                  {editId === task.id ? (
                    <>
                      <button onClick={saveEdit}>Save</button>
                      <button onClick={cancelEdit}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button 
                        className="edit-btn" 
                        disabled={task.complete} 
                        onClick={() => startEdit(task)}
                      >
                        Edit
                      </button>
                      <button className="delete-btn" onClick={() => deleteTask(task.id)}>
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TaskToDo;