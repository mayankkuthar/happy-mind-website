import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, Image as ImageIcon, Search } from "lucide-react";
import { DashboardShell, TopHeaderBar } from "@/v2/components/dashboard-shell";
import { Button } from "@/v2/components/ui/button";
import { Input } from "@/v2/components/ui/input";
import { V2Link } from "@/v2/lib/router";
import { fetchBlogPosts, type BlogCard } from "@/v2/lib/website-api";

const PAGE_SIZE = 24;

export function formatBlogDate(d: string | null) {
  if (!d) return "";
  const date = new Date(`${d}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function BlogCardView({ post }: { post: BlogCard }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
      <Link to={`/blog/${post.slug}`} className="absolute inset-0 z-10" aria-label={post.title} />
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-mint">
        {post.image ? (
          <img
            src={post.image}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center">
            <ImageIcon className="h-8 w-8 text-primary/40" strokeWidth={1.5} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {post.read_minutes} min read
          </span>
          {post.published_at && <span>· {formatBlogDate(post.published_at)}</span>}
        </div>
        <h3 className="mt-3 text-base font-bold leading-snug tracking-tight transition-colors group-hover:text-primary">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
        )}
      </div>
    </article>
  );
}

export default function BlogIndexPage() {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  const { data: posts = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["blog", "list"],
    queryFn: fetchBlogPosts,
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    document.title = "Blog: Mental Health & Emotional Well-being Articles | HappiMynd";
  }, []);

  useEffect(() => setShown(PAGE_SIZE), [query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q));
  }, [posts, query]);

  const featured = !query.trim() ? filtered[0] : undefined;
  const rest = featured ? filtered.slice(1) : filtered;

  return (
    <DashboardShell
      header={
        <TopHeaderBar
          title="HappiMynd Blog 📖"
          emoji=""
          subtitle="Ideas and practical tips for everyday emotional well-being."
        />
      }
    >
      <div className="space-y-6">
        <header className="rounded-3xl bg-gradient-to-br from-lavender/60 via-white to-aqua/40 p-6 shadow-soft sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Growth Library</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">The HappiMynd Blog</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            {posts.length ? `${posts.length} articles` : "Articles"} on emotions, relationships, work and
            personal growth, written by the HappiMynd team.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles"
                aria-label="Search articles"
                className="h-11 rounded-2xl border-0 bg-white/90 pl-10 shadow-soft"
              />
            </div>
            <V2Link
              to="/articles"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              New: Articles &amp; Insights <ArrowRight className="h-4 w-4" />
            </V2Link>
          </div>
        </header>

        {isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-white/70 shadow-soft" />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-3xl bg-white/95 p-8 text-center shadow-soft">
            <p className="text-sm text-muted-foreground">The articles couldn't be loaded.</p>
            <Button onClick={() => refetch()} className="mt-4 rounded-full bg-gradient-brand text-white">
              Try again
            </Button>
          </div>
        )}

        {!isLoading && !isError && filtered.length === 0 && (
          <div className="rounded-3xl bg-white/95 p-8 text-center text-sm text-muted-foreground shadow-soft">
            No articles match “{query}”.
          </div>
        )}

        {featured && (
          <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-soft transition-all duration-300 hover:shadow-glow md:flex-row">
            <Link to={`/blog/${featured.slug}`} className="absolute inset-0 z-10" aria-label={featured.title} />
            <div className="relative aspect-[16/9] overflow-hidden bg-gradient-mint md:aspect-auto md:w-1/2 md:shrink-0">
              {featured.image ? (
                <img
                  src={featured.image}
                  alt={featured.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="grid h-full min-h-48 w-full place-items-center">
                  <ImageIcon className="h-10 w-10 text-primary/40" strokeWidth={1.5} />
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-center p-6 md:p-8">
              <span className="w-fit rounded-full bg-lavender/60 px-3 py-1 text-xs font-semibold text-primary">
                Featured
              </span>
              <h2 className="mt-3 text-xl font-bold leading-snug tracking-tight group-hover:text-primary sm:text-2xl">
                {featured.title}
              </h2>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{featured.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Read article <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.slice(0, shown).map((p) => (
              <BlogCardView key={p.id} post={p} />
            ))}
          </section>
        )}

        {rest.length > shown && (
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => setShown((n) => n + PAGE_SIZE)}
              className="rounded-full border-primary/20 bg-white/80 px-6 text-primary hover:bg-white"
            >
              Show more articles ({rest.length - shown} left)
            </Button>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
