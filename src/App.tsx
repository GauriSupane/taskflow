
import { useState, useEffect } from 'react'
import './App.css'

interface Task {
  id: string
  title: string
  completed: boolean
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('taskflow-tasks') || '[]')
    } catch {
      return []
    }
  })

  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks))
  }, [tasks])

  const addTask = () => {
    if (!input.trim()) return

    if (editingId !== null) {
      setTasks(tasks.map(task =>
        task.id === editingId
          ? { ...task, title: input.trim() }
          : task
      ))
      setEditingId(null)
    } else {
      setTasks([...tasks, {
        id: crypto.randomUUID(),
        title: input.trim(),
        completed: false
      }])
    }

    setInput('')
  }

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ))
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id))

    if (editingId === id) {
      setEditingId(null)
      setInput('')
    }
  }

  const editTask = (task: Task) => {
    setInput(task.title)
    setEditingId(task.id)
  }

  const completed = tasks.filter(task => task.completed).length
  const pending = tasks.length - completed

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed
    if (filter === 'pending') return !task.completed
    return true
  })

  return (
    <main className="container">
      <header>
        <span className="tag">YOUR PRODUCTIVITY PARTNER</span>
        <h1>Task<span>Flow</span></h1>
        <p>Organize your day. Achieve your goals.</p>
      </header>

      <section className="stats">
        <div className="stat-card">
          <p>Total Tasks</p>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card completed">
          <p>Completed</p>
          <h2>{completed}</h2>
        </div>

        <div className="stat-card pending">
          <p>Pending</p>
          <h2>{pending}</h2>
        </div>
      </section>

      <section className="progress-section">
        <div className="progress-label">
          <span>Your Progress</span>
          <strong>{progress}%</strong>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      <form
        className="input-section"
        onSubmit={e => {
          e.preventDefault()
          addTask()
        }}
      >
        <input
          aria-label="Task name"
          type="text"
          placeholder="What do you need to do?"
          value={input}
          onChange={e => setInput(e.target.value)}
        />

        <button className="add-btn" type="submit">
          {editingId !== null ? 'Save Task' : '+ Add Task'}
        </button>
      </form>

      {editingId !== null && (
        <button
          className="cancel-btn"
          onClick={() => {
            setEditingId(null)
            setInput('')
          }}
        >
          Cancel editing
        </button>
      )}

      <div className="filters">
        {['all', 'pending', 'completed'].map(item => (
          <button
            key={item}
            className={filter === item ? 'active' : ''}
            onClick={() => setFilter(item)}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>

      <section className="task-list">
        {filteredTasks.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No tasks found</h3>
            <p>Add a task or choose another filter.</p>
          </div>
        )}

        {filteredTasks.map(task => (
          <div className="task" key={task.id}>
            <input
              type="checkbox"
              aria-label={`Complete ${task.title}`}
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
            />

            <span className={task.completed ? 'done' : ''}>
              {task.title}
            </span>

            <button
              className="edit-btn"
              onClick={() => editTask(task)}
            >
              Edit
            </button>

            <button
              className="delete-btn"
              onClick={() => deleteTask(task.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </section>

      <footer>
        TaskFlow © {new Date().getFullYear()} | Built with React & TypeScript
      </footer>
    </main>
  )
}

export default App
