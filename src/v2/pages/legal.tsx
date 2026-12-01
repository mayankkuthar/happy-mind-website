import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { DashboardShell, TopHeaderBar } from "@/v2/components/dashboard-shell";
import { Button } from "@/v2/components/ui/button";
import { Input } from "@/v2/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/v2/components/ui/accordion";
import { V2Link } from "@/v2/lib/router";
import { fetchFaq, fetchLegalDocument, type FaqItem } from "@/v2/lib/website-api";
import { formatBlogDate } from "@/v2/pages/blog-index";

// Content HTML is cleaned server-side (BlogPresenter::cleanHtml / LegalContent).

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-3xl bg-white/95 p-8 text-center shadow-soft">
      <p className="text-sm text-muted-foreground">This page couldn't be loaded.</p>
      <Button onClick={onRetry} className="mt-4 rounded-full bg-gradient-brand text-white">
        Try again
      </Button>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4">
      <div className="h-32 animate-pulse rounded-3xl bg-white/70" />
      <div className="h-96 animate-pulse rounded-3xl bg-white/70" />
    </div>
  );
}

/* ------------------------------------------------------ Privacy / Terms */

function LegalDocumentPage({ page }: { page: "privacy" | "terms" }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["legal", page],
    queryFn: () => fetchLegalDocument(page),
    staleTime: 30 * 60 * 1000,
  });
  const label = page === "privacy" ? "Privacy Policy" : "Terms of Service";

  useEffect(() => {
    document.title = `${label} | HappiMynd`;
  }, [label]);

  // Jump to #section once the content is in the page
  useEffect(() => {
    if (!data || !window.location.hash) return;
    const el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    el?.scrollIntoView();
  }, [data]);

  return (
    <DashboardShell header={<TopHeaderBar title={label} emoji="" subtitle="HappiMynd policies" />}>
      {isLoading && <Skeleton />}
      {isError && <LoadError onRetry={() => refetch()} />}
      {data && (
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <header className="rounded-3xl bg-gradient-to-br from-lavender/60 via-white to-aqua/40 p-6 shadow-soft sm:p-8 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Legal</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{data.title}</h1>
            {data.updated_at && (
              <p className="mt-2 text-sm text-muted-foreground">Last updated {formatBlogDate(data.updated_at)}</p>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              See also:{" "}
              {page === "privacy" ? (
                <a href="/terms" className="font-semibold text-primary hover:underline">Terms of Service</a>
              ) : (
                <a href="/privacy" className="font-semibold text-primary hover:underline">Privacy Policy</a>
              )}
              {" · "}
              <a href="/faq" className="font-semibold text-primary hover:underline">FAQ</a>
            </p>
          </header>

          <nav aria-label="Sections" className="hidden lg:block">
            <ol className="sticky top-6 space-y-1 rounded-3xl bg-white/90 p-4 text-sm shadow-soft">
              {data.sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.anchor}`}
                    className="block rounded-xl px-3 py-1.5 text-muted-foreground transition hover:bg-lavender/40 hover:text-primary"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="prose max-w-none rounded-3xl border border-white/80 bg-white/95 p-6 shadow-soft prose-headings:tracking-tight prose-a:text-primary sm:p-10">
            {data.sections.map((s, i) => (
              <section key={s.id} id={s.anchor} className="scroll-mt-6">
                <h2>
                  {i + 1}. {s.title}
                </h2>
                <div dangerouslySetInnerHTML={{ __html: s.html }} />
              </section>
            ))}
          </article>
        </div>
      )}
    </DashboardShell>
  );
}

export function PrivacyPage() {
  return <LegalDocumentPage page="privacy" />;
}

export function TermsPage() {
  return <LegalDocumentPage page="terms" />;
}

/* ------------------------------------------------------------------ FAQ */

function FaqGroup({ title, items }: { title: string; items: FaqItem[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold tracking-tight sm:text-xl">{title}</h2>
      <Accordion type="multiple" className="space-y-3">
        {items.map((f) => (
          <AccordionItem
            key={f.id}
            value={String(f.id)}
            className="rounded-2xl border border-white/80 bg-white/95 px-5 shadow-soft"
          >
            <AccordionTrigger className="text-left text-sm font-semibold sm:text-base">{f.question}</AccordionTrigger>
            <AccordionContent>
              <div
                className="prose prose-sm max-w-none prose-a:text-primary"
                dangerouslySetInnerHTML={{ __html: f.answer_html }}
              />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export function FaqPage() {
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["legal", "faq"],
    queryFn: fetchFaq,
    staleTime: 30 * 60 * 1000,
  });

  useEffect(() => {
    document.title = "Frequently Asked Questions | HappiMynd";
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (f: FaqItem) =>
      !q || f.question.toLowerCase().includes(q) || f.answer_html.replace(/<[^>]+>/g, " ").toLowerCase().includes(q);
    return {
      general: (data?.general ?? []).filter(match),
      organization: (data?.organization ?? []).filter(match),
    };
  }, [data, query]);

  const nothing = data && !filtered.general.length && !filtered.organization.length;

  return (
    <DashboardShell header={<TopHeaderBar title="FAQ" emoji="" subtitle="Answers to common questions" />}>
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="rounded-3xl bg-gradient-to-br from-lavender/60 via-white to-aqua/40 p-6 shadow-soft sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Help</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Frequently Asked Questions</h1>
          <div className="relative mt-5 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions"
              aria-label="Search questions"
              className="h-11 rounded-2xl border-0 bg-white/90 pl-10 shadow-soft"
            />
          </div>
        </header>

        {isLoading && <Skeleton />}
        {isError && <LoadError onRetry={() => refetch()} />}
        {data && (
          <>
            <FaqGroup title="General" items={filtered.general} />
            <FaqGroup title="For organisations" items={filtered.organization} />
            {nothing && (
              <div className="rounded-3xl bg-white/95 p-8 text-center text-sm text-muted-foreground shadow-soft">
                No questions match “{query}”.
              </div>
            )}
            <div className="rounded-3xl bg-white/95 p-6 text-center shadow-soft">
              <p className="text-sm text-muted-foreground">Didn't find your answer?</p>
              <Button asChild className="mt-3 rounded-full bg-gradient-brand text-white shadow-glow">
                <V2Link to="/support">Contact support</V2Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
