import { Skeleton } from '../../atoms';
import { EmptyState, ErrorState, TaskItem } from '../../molecules';
import './TaskList.css';

function TaskSkeletonCard() {
  return (
    <div className="org-task-list__skeleton-card" aria-hidden="true">
      <Skeleton variant="text" width="38%" height="16px" />
      <Skeleton variant="text" width="76%" height="22px" />
      <Skeleton variant="text" width="56%" height="16px" />
      <div className="org-task-list__skeleton-footer">
        <Skeleton variant="rect" width="120px" height="28px" />
        <Skeleton variant="rect" width="110px" height="44px" />
      </div>
    </div>
  );
}

export function TaskList({
  status = 'normal', // 'normal' | 'loading' | 'empty' | 'error'
  tasks = [],
  emptyTitle = 'Tidak ada tugas atau kuis',
  emptyDescription = 'Tidak ada tugas atau kuis yang menunggu saat ini.',
  emptyActionLabel = '',
  onEmptyAction,
  onRetry,
  onTaskAction,
}) {
  if (status === 'loading') {
    return (
      <div
        className="org-task-list__grid"
        aria-busy="true"
        aria-label="Memuat daftar tugas"
      >
        <TaskSkeletonCard />
        <TaskSkeletonCard />
        <TaskSkeletonCard />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <ErrorState
        title="Daftar Tugas Gagal Dimuat"
        description="Periksa koneksi internet Anda lalu coba beberapa saat lagi."
        actionLabel="Coba Lagi"
        onRetry={onRetry}
      />
    );
  }

  if (status === 'empty' || tasks.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div className="org-task-list__grid">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onAction={onTaskAction} />
      ))}
    </div>
  );
}
