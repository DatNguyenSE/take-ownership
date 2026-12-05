import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { ArrowIcon, PhotoCard, RankBadge } from '../components/PhotoBits';
import { Reveal } from '../components/Reveal';
import { CATEGORIES, votesLabel } from '../lib/labels';
import { useMe } from '../lib/session';
import type { Photo } from '../types';

const POPULAR = ['Pho', 'Ha Long', 'Office', 'Lotus', 'Clock'];

function scrollToGallery() {
  document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Hero({ all, q, setQ, category, setCategory }: { all: Photo[]; q: string; setQ: (v: string) => void; category: string; setCategory: (v: string) => void }) {
  const backdrop = all.find((p) => p.title === 'Ha Long Bay') ?? all[0];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    scrollToGallery();
  };

  return (
    <section className="full-bleed relative -mt-8 flex min-h-[36rem] items-center overflow-hidden bg-deep">
      {backdrop && <img src={backdrop.image_url} alt="" className="absolute inset-0 size-full object-cover" />}
      <div className="absolute inset-0 bg-deep/60" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-5xl px-4 py-20 text-center md:px-6">
        <span className="eyebrow-tag bg-white/15 text-white">Share · Vote · Climb the leaderboard</span>
        <h1 className="mt-5 text-4xl leading-tight font-semibold text-white md:text-6xl">
          Share your shots. Vote with <span className="font-serif font-normal text-sea italic">ShareCoin</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-mist">
          Post your best photos, spend ShareCoin to vote for the ones you love, and watch the top shots rise. New accounts get 100 ShareCoin.
        </p>

        <form onSubmit={submit} className="mx-auto mt-10 flex max-w-3xl items-center gap-2 rounded-full bg-white p-2 shadow-lift" role="search">
          <label className="sr-only" htmlFor="hero-category">
            Category
          </label>
          <select id="hero-category" className="select hidden min-h-12 rounded-full bg-sunk sm:block" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="hero-search">
            Search by title
          </label>
          <input
            id="hero-search"
            type="search"
            className="min-h-12 flex-1 bg-transparent px-4 text-base text-ink placeholder:text-ink-faint focus:outline-none"
            placeholder="Search photos, like pho, bay or office"
            data-testid="home-search-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className="btn btn-primary min-h-12 px-7">
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-mist">Popular:</span>
          {POPULAR.map((term) => (
            <button
              key={term}
              type="button"
              className="rounded-full bg-white/15 px-4 py-1.5 font-medium text-white transition-colors duration-500 ease-fluid hover:bg-white/30"
              onClick={() => {
                setQ(term);
                scrollToGallery();
              }}
            >
              {term}
            </button>
          ))}
        </div>
      </div>
      {backdrop && <p className="absolute right-4 bottom-3 text-xs text-mist/80">Background: {backdrop.title}</p>}
    </section>
  );
}

function HowItWorks() {
  const { data: me } = useMe();
  const steps = [
    ['1', 'Share', 'Upload your photo in My shots. It joins Explore and the leaderboard at once.'],
    ['2', 'Vote', 'Add the photos you love to your vote basket and cast your votes. Each vote costs 1 ShareCoin.'],
    ['3', 'Climb', 'Every vote goes to the photo’s owner as 1 ShareCoin. The most voted shots lead the leaderboard.'],
  ];
  return (
    <section className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-stretch">
      {steps.map(([n, title, text], i) => (
        <Reveal key={n} delay={i * 80} className="panel flex gap-4 p-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-midnight font-mono text-white">{n}</span>
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-ink-soft">{text}</p>
          </div>
        </Reveal>
      ))}
      <Reveal delay={260} className="flex items-center">
        <Link to={me ? '/my-shots' : '/sign-up'} className="btn btn-dark btn-lg w-full">
          {me ? 'Share a photo' : 'Get 100 ShareCoin'}
          <ArrowIcon />
        </Link>
      </Reveal>
    </section>
  );
}

function TopVoted() {
  const { data } = useQuery({ queryKey: ['leaderboard'], queryFn: api.leaderboard });
  const top = data?.photos.slice(0, 3) ?? [];
  if (top.length === 0) return null;
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold md:text-3xl">Top voted</h2>
          <p className="mt-1 text-sm text-ink-soft">The three most voted shots right now.</p>
        </div>
        <Link to="/leaderboard" className="btn btn-soft" data-testid="home-leaderboard-link">
          See the full leaderboard
          <ArrowIcon glyph="→" />
        </Link>
      </div>
      <ol className="mt-5 grid gap-4 md:grid-cols-3">
        {top.map((p, i) => (
          <li key={p.id}>
            <Reveal delay={i * 80}>
              <Link to={`/photo/${p.id}`} className="panel group flex items-center gap-4 p-3 transition-shadow duration-500 ease-fluid hover:shadow-lift">
                <RankBadge rank={p.rank} size="lg" />
                <img src={p.image_url} alt="" className="h-16 w-20 rounded-xl object-cover" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.title}</span>
                  <span className="text-sm text-ink-soft">{votesLabel(p.coins_earned)}</span>
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CategoryTiles({ all, onPick }: { all: Photo[]; onPick: (id: string) => void }) {
  return (
    <section>
      <h2 className="text-2xl font-semibold md:text-3xl">Browse by category</h2>
      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CATEGORIES.map((c, i) => {
          const photos = all.filter((p) => p.category === c.id);
          const cover = photos[0];
          return (
            <Reveal key={c.id} delay={i * 70}>
              <button type="button" onClick={() => onPick(c.id)} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-sunk text-left">
                {cover && (
                  <img
                    src={cover.image_url}
                    alt=""
                    className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-fluid group-hover:scale-[1.05]"
                  />
                )}
                <span className="absolute inset-0 bg-deep/35 transition-colors duration-500 ease-fluid group-hover:bg-deep/50" />
                <span className="absolute bottom-4 left-4 text-white">
                  <span className="block text-xl font-semibold">{c.label}</span>
                  <span className="text-sm text-mist">{photos.length === 1 ? '1 photo' : `${photos.length} photos`}</span>
                </span>
              </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function Home() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const { data: all = [] } = useQuery({ queryKey: ['photos', '', ''], queryFn: () => api.photos() });
  const { data, isPending, isError } = useQuery({
    queryKey: ['photos', q.trim(), category],
    queryFn: () => api.photos(q, category),
    placeholderData: keepPreviousData,
  });
  const label = CATEGORIES.find((c) => c.id === category)?.label;
  const heading = q.trim() ? `Results for "${q.trim()}"` : (label ?? 'All photos');

  return (
    <>
      <Hero all={all} q={q} setQ={setQ} category={category} setCategory={setCategory} />
      <HowItWorks />
      <TopVoted />
      <CategoryTiles
        all={all}
        onPick={(id) => {
          setCategory(id);
          scrollToGallery();
        }}
      />

      <section id="gallery" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold md:text-3xl">{heading}</h2>
            <p className="mt-1 text-sm text-ink-soft">{data ? (data.length === 1 ? '1 photo' : `${data.length} photos`) : 'Loading...'}</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button type="button" className="chip" aria-pressed={category === ''} onClick={() => setCategory('')}>
              All
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={category === c.id}
                data-testid={`home-category-${c.id}`}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {isPending ? (
            <p className="text-ink-soft">Loading photos...</p>
          ) : isError ? (
            <p className="panel p-6">Could not load photos. Please try again.</p>
          ) : data.length === 0 ? (
            <div className="panel p-10 text-center">
              <p className="text-lg font-semibold">No photos match your search.</p>
              <button
                type="button"
                className="btn btn-soft mt-4"
                onClick={() => {
                  setQ('');
                  setCategory('');
                }}
              >
                Show all photos
              </button>
            </div>
          ) : (
            <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
              {data.map((p, i) => (
                <li key={p.id} className="mb-4 break-inside-avoid">
                  <Reveal delay={Math.min(i, 7) * 50}>
                    <PhotoCard photo={p} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
