import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import { userApi } from '../api/userApi';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useRoles } from '../hooks/useRoles';
import type { Task, User } from '../types';

export function AdminPanelPage() {
  const { isAdmin } = useRoles();
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;

    const load = async () => {
      try {
        const [usersRes, tasksRes] = await Promise.all([
          userApi.getAll(),
          taskApi.getAll(),
        ]);
        setUsers(usersRes.data);
        setTasks(tasksRes.data);
      } catch {
        setError('Failed to load admin data. Ensure you have the Admin role.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAdmin]);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (loading) return <LoadingSpinner message="Loading admin panel..." />;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Admin Panel</h1>
        <p>Manage all users and tasks across the organization.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="card">
        <h2>All Users ({users.length})</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Auth0 ID</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-role-${user.role.toLowerCase()}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="mono">{user.auth0UserId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>All Tasks ({tasks.length})</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Owner</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.id}</td>
                  <td>{task.title}</td>
                  <td>
                    <span className={`badge badge-${task.status.toLowerCase().replace(' ', '-')}`}>
                      {task.status}
                    </span>
                  </td>
                  <td>{task.userName || task.userEmail || task.userId}</td>
                  <td>{new Date(task.createdDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
