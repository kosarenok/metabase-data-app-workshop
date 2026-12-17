import type { BarriPhoto } from "../barriPhotos";
import type { Barri, Explanation } from "../explain";
import { fmt } from "../lib/format";

export type BarriCardProps = {
  barri?: Barri;
  districtName?: string;
  story?: Explanation | null;
  photo?: BarriPhoto;
  photoSrc?: string; // data URL once fetched
  votes: number;
  onVote: (b: Barri) => void;
  isVoting: boolean;
  voted: string | null;
  voteError: string | null;
};

export function BarriCard(props: BarriCardProps) {
  const { barri, districtName, story, photo, photoSrc, votes, onVote, isVoting, voted, voteError } = props;

  const feedback = (
    <>
      {voted && !voteError ? (
        <p className="bs-note bs-note-ok" role="status">Thanks! Your vote for {voted} is in.</p>
      ) : null}
      {voteError ? <p className="bs-note bs-note-error" role="alert">{voteError}</p> : null}
    </>
  );

  if (!barri || !story) {
    return (
      <section className="bs-panel bs-card bs-empty-card" aria-label="Selected barri">
        <h2 className="bs-card-title">Pick a barri</h2>
        <p>Hover a barri on the map to see its numbers and what they mean.</p>
        <p className="bs-empty-keys">
          <span className="bs-key">Hover to preview</span>
          <span className="bs-key">Click to pin</span>
        </p>
        {voted || voteError ? <div style={{ marginTop: 16 }}>{feedback}</div> : null}
      </section>
    );
  }

  const title = (
    <>
      <h2 className="bs-card-title">{barri.name}</h2>
      <p className="bs-card-district">{districtName}</p>
    </>
  );

  return (
    <section className="bs-panel bs-card" aria-label={`Selected barri: ${barri.name}`} aria-live="polite">
      {photo ? (
        <figure className="bs-photo">
          <div
            className="bs-photo-frame"
            style={photoSrc ? { backgroundImage: `url("${photoSrc}")` } : undefined}
            role="img"
            aria-label={`Photo of ${barri.name}`}
          >
            <div className="bs-photo-title">{title}</div>
          </div>
          <figcaption>
            Photo: {photo.credit}, {photo.license}
          </figcaption>
        </figure>
      ) : (
        <div className="bs-card-head">{title}</div>
      )}

      <div className="bs-card-body">
        <dl className="bs-stats">
          <Stat k="Residents (2026)" v={fmt(barri.population)} />
          <Stat k="Income per person (2023)" v={`€${fmt(barri.income)}`} />
          <Stat k="Home value, €/m² (2026)" v={`€${fmt(barri.cadastral)}`} />
          <Stat k="Tourist flats per 1,000" v={fmt(barri.touristFlatsPer1000, 1)} />
          <Stat k="Airbnb listings per 1,000" v={fmt(barri.airbnbPer1000, 1)} />
          <Stat
            k="Airbnb, whole flat, €/night"
            v={barri.airbnbMedianPrice == null ? "–" : `€${fmt(barri.airbnbMedianPrice)}`}
          />
        </dl>

        <div>
          <h3 className="bs-h3">What the data says</h3>
          <ul className="bs-says">
            {story.data.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="bs-h3">What it means for your vote</h3>
          <p className="bs-means">{story.forVoters}</p>
        </div>

        <div className="bs-vote">
          <button type="button" className="bs-button" onClick={() => onVote(barri)} disabled={isVoting}>
            {isVoting ? "Voting…" : `I'd live in ${barri.name}`}
          </button>
          <p className="bs-vote-count">
            Votes: {fmt(votes)}
          </p>
          {feedback}
        </div>
      </div>
    </section>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="bs-stat">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
