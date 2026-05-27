import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import { userApi } from '../api/userApi';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useRoles } from '../hooks/useRoles';
import type { Task, User } from '../types';

export function DashboardPage() {
  const { isAdmin } = useRoles();
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        // Sync user first — avoids duplicate-user race when both APIs run together
        const userRes = await userApi.getMe();
        setUser(userRes.data);
        const tasksRes = await taskApi.getAll();
        setTasks(tasksRes.data);
      } catch {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const pending = tasks.filter((t) => t.status === 'Pending').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.name}!</p>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{tasks.length}</span>
          <span className="stat-label">Total Tasks</span>
        </div>
        <div className="stat-card pending">
          <span className="stat-value">{pending}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card progress">
          <span className="stat-value">{inProgress}</span>
          <span className="stat-label">In Progress</span>
        </div>
        <div className="stat-card completed">
          <span className="stat-value">{completed}</span>
          <span className="stat-label">Completed</span>
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <h2>Recent Tasks</h2>
          <Link to="/tasks" className="btn btn-outline btn-sm">
            View all
          </Link>
        </div>
        {tasks.length === 0 ? (
          <p className="empty-state">No tasks yet. Create your first task!</p>
        ) : (
          <ul className="task-list compact">
            {tasks.slice(0, 5).map((task) => (
              <li key={task.id}>
                <Link to={`/tasks/${task.id}/edit`}>{task.title}</Link>
                <span className={`badge badge-${task.status.toLowerCase().replace(' ', '-')}`}>
                  {task.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isAdmin && (
        <section className="card admin-banner">
          <h2>Admin Access</h2>
          <p>You have administrator privileges. Manage all users and tasks from the admin panel.</p>
          <Link to="/admin" className="btn btn-primary">
            Open Admin Panel
          </Link>
        </section>
      )}
    </div>
  );
}
