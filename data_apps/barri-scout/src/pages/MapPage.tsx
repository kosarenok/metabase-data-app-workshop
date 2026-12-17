import { useAction, useMetabaseQuery } from "@metabase/embedding-sdk-react/data-app";
import { useMemo, useState } from "react";

import { BARRI_PHOTOS } from "../barriPhotos";
import { BarriCard } from "../components/BarriCard";
import { KpiStrip } from "../components/KpiStrip";
import { MapView } from "../components/MapView";
import { DistrictSelect, ErrorScreen, LoadingScreen, Shell } from "../components/Shell";
import { VoteRanking } from "../components/VoteRanking";
import { type Barri, explain, toBarri, totals } from "../explain";
import { errorMessage, fmt } from "../lib/format";
import { castVote } from "../metabase.actions";
import { barriStats, cityKpis, districtKpis, districtList, votesByBarri } from "../metabase.queries";
import { useTiles } from "../useTiles";

// Page 1: the map of barris, the selected barri's card and the vote.
export function MapPage() {
  const stats = useMetabaseQuery(barriStats);
  const dists = useMetabaseQuery(districtList);
  const votes = useMetabaseQuery(votesByBarri);
  const cityKpi = useMetabaseQuery(cityKpis);
  const districtKpi = useMetabaseQuery(districtKpis);
  const vote = useAction(castVote);

  const [district, setDistrict] = useState<number | "all">("all");
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [voted, setVoted] = useState<string | null>(null);

  const barris: Barri[] = useMemo(() => (stats.data?.rows ?? []).map((r) => toBarri(r)), [stats.data]);
  const byId = useMemo(() => new Map(barris.map((b) => [b.id, b])), [barris]);
  const districtNames = useMemo(
    () => new Map((dists.data?.rows ?? []).map((r) => [Number(r.id), String(r.name)])),
    [dists.data],
  );
  const voteCounts = useMemo(
    () => new Map((votes.data?.rows ?? []).map((r) => [Number(r.barri_id), Number(r.votes)])),
    [votes.data],
  );

  const inScope = district === "all" ? barris : barris.filter((b) => b.districtId === district);
  const city = useMemo(() => totals(barris), [barris]);
  const scope = useMemo(() => totals(inScope), [inScope]);

  const activeId = hovered ?? pinned;
  const active = activeId != null ? byId.get(activeId) : undefined;
  const story = active ? explain(active, barris, city) : null;
  const photo = active ? BARRI_PHOTOS[active.id] : undefined;
  const photoImages = useTiles(photo ? [photo.url] : [], photo != null);
  const photoSrc = photo ? photoImages[photo.url] : undefined;

  const ranking = [...voteCounts.entries()]
    .filter(([id]) => district === "all" || byId.get(id)?.districtId === district)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, n]) => ({ id, name: byId.get(id)?.name ?? `Barri ${id}`, votes: n }));
  const totalVotes = [...voteCounts.values()].reduce((a, v) => a + v, 0);

  async function onVote(b: Barri) {
    try {
      await vote.execute({ barri_id: b.id });
      setVoted(b.name);
      await votes.refetch();
    } catch {
      // shown from vote.error
    }
  }

  // KPI numbers from the Library metrics; the typical-barri income is a median over barris, computed here.
  const kpi =
    district === "all"
      ? cityKpi.data?.rows[0]
      : districtKpi.data?.rows.find((r) => Number(r.district_id) === district);
  const metricValue = (v: number | null | undefined, digits = 0) => (v == null ? "…" : fmt(Number(v), digits));

  const error = stats.error ?? dists.error ?? cityKpi.error ?? districtKpi.error;
  if (error) return <ErrorScreen message={errorMessage(error)} />;
  if (!stats.data) return <LoadingScreen />;

  const districtName = district === "all" ? undefined : districtNames.get(district);

  return (
    <Shell
      controls={
        <DistrictSelect
          value={district}
          onChange={setDistrict}
          districts={[...districtNames.entries()].sort((a, b) => a[0] - b[0])}
        />
      }
    >
      <KpiStrip
        scopeName={districtName ?? "all of Barcelona"}
        items={[
          { label: "Residents (2026)", value: metricValue(kpi?.residents) },
          { label: "Tourist flats per 1,000 residents", value: metricValue(kpi?.tourist_flats_per_1000, 1) },
          { label: "Airbnb listings per 1,000 residents", value: metricValue(kpi?.airbnb_listings_per_1000, 1) },
          { label: "Income per person, typical barri (2023)", value: `€${fmt(scope.medianIncome)}` },
          { label: "Votes cast", value: fmt(totalVotes), accent: true },
        ]}
      />

      <div className="bs-layout">
        <MapView
          byId={byId}
          district={district}
          districtNames={districtNames}
          voteCounts={voteCounts}
          cityRate={city.touristFlatsPer1000}
          activeId={activeId}
          hovered={hovered}
          onHover={setHovered}
          onPin={setPinned}
        />

        <aside className="bs-side">
          <BarriCard
            barri={active}
            districtName={active ? districtNames.get(active.districtId) : undefined}
            story={story}
            photo={photo}
            photoSrc={photoSrc}
            votes={active ? (voteCounts.get(active.id) ?? 0) : 0}
            onVote={onVote}
            isVoting={vote.isExecuting}
            voted={voted}
            voteError={vote.error ? errorMessage(vote.error) : null}
          />
          <VoteRanking
            title={district === "all" ? "Most popular barris" : `Most popular in ${districtName}`}
            ranking={ranking}
            error={votes.error ? errorMessage(votes.error) : null}
            loading={!votes.data && !votes.error}
            onPick={setPinned}
          />
        </aside>
      </div>
    </Shell>
  );
}
