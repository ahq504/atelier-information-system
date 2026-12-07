import { errorMessage } from "../../common/api";

export function RequestState({ pending, error, retry, empty }: {
  pending?: boolean; error?: unknown; retry?: () => void; empty?: string;
}) {
  if (pending) return <p className="panel" role="status">Завантаження…</p>;
  if (error) return <div className="panel" role="alert">
    <p>{errorMessage(error)}</p>
    {retry && <button className="button secondary mt-3" onClick={retry}>Повторити</button>}
  </div>;
  return empty ? <p className="panel">{empty}</p> : null;
}
