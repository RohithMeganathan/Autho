import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { TASK_STATUSES } from '../types';

export function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<string>('Pending');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !id) return;

    const load = async () => {
      try {
        const { data } = await taskApi.getById(Number(id));
        setTitle(data.title);
        setDescription(data.description);
        setStatus(data.status);
      } catch {
        setError('Task not found or access denied.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = { title, description, status };

    try {
      if (isEdit && id) {
        await taskApi.update(Number(id), payload);
      } else {
        await taskApi.create(payload);
      }
      navigate('/tasks');
    } catch {
      setError('Failed to save task.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading task..." />;

  return (
    <div className="page">
      <header className="page-header">
        <h1>{isEdit ? 'Edit Task' : 'Create Task'}</h1>
        <Link to="/tasks" className="link-back">
          ← Back to tasks
        </Link>
      </header>

      <form className="card form-card" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={200}
            placeholder="Enter task title"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder="Describe the task"
          />
        </div>

        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Update Task' : 'Create Task'}
          </button>
          <Link to="/tasks" className="btn btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
