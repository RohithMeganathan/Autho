type Props = {
  message?: string;
};

export function LoadingSpinner({ message = 'Loading...' }: Props) {
  return (
    <div className="loading-container">
      <div className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
