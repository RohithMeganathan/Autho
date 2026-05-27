import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useRoles } from '../hooks/useRoles';
import type { Task } from '../types';

export function TaskListPage() {
  const { isAdmin } = useRoles();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const { data } = await taskApi.getAll();
      setTasks(data);
      setError(null);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    setDeletingId(id);
    try {
      await taskApi.delete(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      alert('Unable to delete this task. You may not have permission.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading tasks..." />;

  return (
    <div className="page">
      <header className="page-header row">
        <div>
          <h1>Tasks</h1>
          <p>{isAdmin ? 'All tasks in the system' : 'Your tasks'}</p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          + New Task
        </Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {tasks.length === 0 ? (
        <div className="card empty-card">
          <p>No tasks found.</p>
          <Link to="/tasks/new" className="btn btn-primary">
            Create Task
          </Link>
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
            <article key={task.id} className="task-card">
              <div className="task-card-header">
                <h3>{task.title}</h3>
                <span className={`badge badge-${task.status.toLowerCase().replace(' ', '-')}`}>
                  {task.status}
                </span>
              </div>
              <p className="task-description">{task.description}</p>
              <div className="task-meta">
                <span>Created: {new Date(task.createdDate).toLocaleDateString()}</span>
                {isAdmin && task.userName && (
                  <span>Owner: {task.userName}</span>
                )}
              </div>
              <div className="task-actions">
                <Link to={`/tasks/${task.id}/edit`} className="btn btn-outline btn-sm">
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={deletingId === task.id}
                  onClick={() => handleDelete(task.id)}
                >
                  {deletingId === task.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
