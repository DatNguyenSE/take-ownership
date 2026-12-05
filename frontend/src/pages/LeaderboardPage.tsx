import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../api';
import { CategoryBadge, RankBadge } from '../components/PhotoBits';
import { Reveal } from '../components/Reveal';
import { votesLabel } from '../lib/labels';
import type { Leaderboard } from '../types';

function Podium({ board }: { board: Leaderboard }) {
  const top = board.photos.slice(0, 3);
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {top.map((p, i) => (
        <Reveal key={p.id} delay={i * 90}>
          <Link to={`/photo/${p.id}`} className="group relative block aspect-[4/3] overflow-hidden rounded-[2rem] bg-sunk">
            <img
              src={p.image_url}
              alt={p.title}
              className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-fluid group-hover:scale-[1.05]"
            />
            <span className="absolute inset-0 bg-deep/40" />
            <span className="absolute top-4 left-4">
              <RankBadge rank={p.rank} size="lg" />
            </span>
            <span className="absolute right-4 bottom-4 left-4 text-white">
              <span className="block truncate text-xl font-semibold">{p.title}</span>
              <span className="text-sm text-mist">
                {votesLabel(p.coins_earned)} · {p.seller}
              </span>
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export function LeaderboardPage() {
  const { data, isPending, isError } = useQuery({ queryKey: ['leaderboard'], queryFn: api.leaderboard });

  return (
    <>
      <section>
        <span className="eyebrow-tag">Leaderboard</span>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">The most voted shots</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Every vote costs 1 ShareCoin and goes to the photo's owner. Photos with the same number of votes are ranked by who shared first.
        </p>
      </section>

      {isPending ? (
        <p className="text-ink-soft">Loading the leaderboard...</p>
      ) : isError ? (
        <p className="panel p-6">Could not load the leaderboard.</p>
      ) : (
        <>
          <Podium board={data} />

          <div className="grid items-start gap-6 lg:grid-cols-12">
            <section className="panel p-6 lg:col-span-8">
              <h2 className="text-xl font-semibold">All photos</h2>
              <ol className="mt-4 grid gap-2" data-testid="leaderboard-photos">
                {data.photos.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/photo/${p.id}`}
                      className="flex items-center gap-4 rounded-2xl p-2 transition-colors duration-300 hover:bg-sunk"
                      data-testid={`leaderboard-row-${p.rank}`}
                    >
                      <RankBadge rank={p.rank} />
                      <img src={p.image_url} alt="" className="h-12 w-16 rounded-xl object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{p.title}</span>
                        <span className="block truncate text-xs text-ink-soft">{p.seller}</span>
                      </span>
                      <span className="hidden sm:block">
                        <CategoryBadge id={p.category} label={p.category_label} />
                      </span>
                      <span className="w-32 text-right text-sm font-semibold whitespace-nowrap">{votesLabel(p.coins_earned)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>

            <section className="panel p-6 lg:col-span-4">
              <h2 className="text-xl font-semibold">Top creators</h2>
              <p className="mt-1 text-sm text-ink-soft">By votes received on their shots.</p>
              <ol className="mt-4 grid gap-2" data-testid="leaderboard-creators">
                {data.creators.map((c) => (
                  <li key={c.email} className="flex items-center gap-3 rounded-2xl bg-sunk p-3">
                    <RankBadge rank={c.rank} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-sm">{c.email}</span>
                      <span className="text-xs text-ink-soft">{c.shots === 1 ? '1 shot' : `${c.shots} shots`}</span>
                    </span>
                    <span className="text-sm font-semibold whitespace-nowrap">{votesLabel(c.votes)}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </>
      )}
    </>
  );
}
