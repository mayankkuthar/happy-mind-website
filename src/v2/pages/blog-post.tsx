import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock, Share2 } from "lucide-react";
import { DashboardShell, TopHeaderBar } from "@/v2/components/dashboard-shell";
import { Button } from "@/v2/components/ui/button";
import { fetchBlogPost } from "@/v2/lib/website-api";
import { BlogCardView, formatBlogDate } from "@/v2/pages/blog-index";

function BackToBlog() {
  return (
    <Button
      asChild
      variant="ghost"
      className="rounded-full text-sm font-semibold text-primary hover:bg-white/60 hover:text-primary"
    >
      <Link to="/blog" className="inline-flex items-center gap-1.5">
        <ArrowLeft className="h-4 w-4" /> All articles
      </Link>
    </Button>
  );
}

export default function BlogPostPage() {
  const { slug = "" } = useParams();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["blog", "post", slug],
    queryFn: () => fetchBlogPost(slug),
    staleTime: 10 * 60 * 1000,
    enabled: !!slug,
  });
  const article = data?.article;

  useEffect(() => {
    if (article) document.title = `${article.title} | HappiMynd Blog`;
  }, [article]);

  const header = (
    <TopHeaderBar title="HappiMynd Blog" emoji="" subtitle="A quiet space to read, reflect and return to yourself." />
  );

  if (isLoading) {
    return (
      <DashboardShell header={header}>
        <div className="mx-auto w-full max-w-3xl space-y-4">
          <div className="aspect-[16/9] animate-pulse rounded-[2rem] bg-white/70" />
          <div className="h-10 animate-pulse rounded-2xl bg-white/70" />
          <div className="h-64 animate-pulse rounded-[2rem] bg-white/70" />
        </div>
      </DashboardShell>
    );
  }

  if (isError || !article) {
    return (
      <DashboardShell header={header}>
        <section className="rounded-3xl border border-white/80 bg-white/95 p-10 text-center shadow-soft">
          <h1 className="text-2xl font-bold">{isError ? "This article couldn't be loaded" : "Article not found"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isError ? "Please check your connection and try again." : "It may have been moved or removed."}
          </p>
          <div className="mt-6 flex justify-center gap-2">
            {isError && (
              <Button onClick={() => refetch()} className="rounded-full bg-gradient-brand text-white shadow-glow">
                Try again
              </Button>
            )}
            <BackToBlog />
          </div>
        </section>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell header={header}>
      <div>
        <BackToBlog />
      </div>

      {article.image && (
        <div className="relative mx-auto aspect-[16/9] w-full max-w-3xl overflow-hidden rounded-[2rem] bg-gradient-lavender shadow-card">
          <img src={article.image} alt={article.title} className="h-full w-full object-cover object-center" />
        </div>
      )}

      <header className="mx-auto max-w-3xl text-center">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {article.read_minutes} min read
          </span>
          {article.published_at && <span>· {formatBlogDate(article.published_at)}</span>}
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-[2.6rem] md:leading-[1.15]">
          {article.title}
        </h1>
        <div className="mt-6 flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: article.title, url: window.location.href }).catch(() => {});
              } else if (navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href);
              }
            }}
            className="cursor-pointer rounded-full border-primary/20 bg-white/70 text-primary hover:bg-white"
          >
            <Share2 className="mr-1 h-4 w-4" /> Share
          </Button>
        </div>
      </header>

      {/* HTML is cleaned server-side (BlogPresenter::cleanHtml) */}
      <article
        className="prose prose-lg mx-auto max-w-3xl rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-soft prose-headings:tracking-tight prose-a:text-primary prose-img:rounded-2xl sm:p-12"
        dangerouslySetInnerHTML={{ __html: article.html }}
      />

      {data.related.length > 0 && (
        <section>
          <div className="mb-6">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Keep reading</h2>
            <p className="mt-1 text-sm text-muted-foreground">More from the HappiMynd blog.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.related.map((p) => (
              <BlogCardView key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </DashboardShell>
  );
}
