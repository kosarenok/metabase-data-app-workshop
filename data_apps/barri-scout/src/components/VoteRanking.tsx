export function VoteRanking(props: {
  title: string;
  ranking: { id: number; name: string; votes: number }[];
  error: string | null;
  loading: boolean;
  onPick: (id: number) => void;
}) {
  const { title, ranking, error, loading, onPick } = props;
  const max = Math.max(1, ...ranking.map((r) => r.votes));
  return (
    <section className="bs-panel bs-ranking" aria-labelledby="bs-ranking-title">
      <h3 className="bs-h3" id="bs-ranking-title" style={{ fontSize: 17, marginBottom: 10 }}>
        {title}
      </h3>
      {error ? (
        <p className="bs-error-text" role="alert">{error}</p>
      ) : loading ? (
        <p className="bs-muted">Counting votes…</p>
      ) : ranking.length === 0 ? (
        <p className="bs-muted">No votes yet. Be the first.</p>
      ) : (
        <ol className="bs-ranking-list">
          {ranking.map((r, i) => (
            <li key={r.id} className="bs-rank">
              <span className="bs-rank-n" aria-hidden="true">{i + 1}</span>
              <button type="button" className="bs-rank-name" onClick={() => onPick(r.id)}>
                {r.name}
              </button>
              <span className="bs-rank-votes">
                {r.votes} vote{r.votes === 1 ? "" : "s"}
              </span>
              <span className="bs-rank-bar" aria-hidden="true">
                <span style={{ width: `${(r.votes / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
