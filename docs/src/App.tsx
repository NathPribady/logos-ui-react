import * as React from "react";
import { BackToTop, Button, CommandDialog, IconSearch, Kbd, NavBrand, Navbar, SidebarGroup, SidebarItem, SidebarLayout, SidebarTrigger, SkipLink, Spinner, ThemeToggle, useModKey } from "@logosid/ui";
import { allPages, nav } from "./nav";
import { DocPage, type PageDef } from "./lib/page";
import { href, navigate, useLinkInterception, useRoute } from "./lib/router";

const modules = import.meta.glob<{ default: PageDef }>("./pages/*.tsx");
const sources = import.meta.glob<string>("./pages/*.tsx", { query: "?raw", import: "default" });
const REPO = "https://github.com/NathPribady/logos-ui-react";

type Loaded = { slug: string; page: PageDef | null; source: string };

/** Loads a page's module and its own source text (shown as example code) on demand. */
function usePage(slug: string): Loaded | null {
  const [loaded, setLoaded] = React.useState<Loaded | null>(null);
  React.useEffect(() => {
    let live = true;
    const key = `./pages/${slug || "home"}.tsx`;
    const load = modules[key];
    if (!load) return setLoaded({ slug, page: null, source: "" });
    Promise.all([load(), sources[key]!()]).then(
      ([mod, source]) => live && setLoaded({ slug, page: mod.default, source }),
      () => live && setLoaded({ slug, page: null, source: "" }),
    );
    return () => {
      live = false;
    };
  }, [slug]);
  return loaded;
}

export function App() {
  const mod = useModKey();
  useLinkInterception();
  const slug = useRoute();
  const loaded = usePage(slug);
  const [search, setSearch] = React.useState(false);
  const main = React.useRef<HTMLElement>(null);
  const first = React.useRef(true);
  const current = allPages.find((p) => p.slug === slug);

  // After a route change: new title, back to the top, and focus on the content for keyboard and screen-reader users.
  React.useEffect(() => {
    document.title = slug && current ? `${current.title} · Logos UI` : "Logos UI: React components for Logos ID";
    if (first.current) return void (first.current = false);
    if (!window.location.hash) window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [slug, current]);

  // A link such as ?p=button#props lands on its section once the page has loaded.
  React.useEffect(() => {
    if (loaded?.slug !== slug || !window.location.hash) return;
    document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
  }, [loaded, slug]);

  const commands = React.useMemo(() => allPages.map((p) => ({ id: p.slug || "home", label: p.title, group: p.group, keywords: p.keywords?.split(" "), onSelect: () => navigate(p.slug) })), []);

  const sidebar = nav.map((group) => (
    <SidebarGroup key={group.label} label={group.label}>
      {group.pages.map((p) => (
        <SidebarItem key={p.slug} href={href(p.slug)} active={p.slug === slug}>
          {p.title}
        </SidebarItem>
      ))}
    </SidebarGroup>
  ));

  const page = loaded?.page;
  return (
    <div className="lg-app docs-shell">
      <SkipLink href="#main">Skip to content</SkipLink>
      <SidebarLayout sidebar={sidebar} label="Documentation" width={256}>
        <Navbar
          label="Site"
          brand={
            <>
              <SidebarTrigger />
              <NavBrand href={href("")}>
                <img className="docs-logo" src="./logos.svg" width={55} height={24} alt="Logos UI" />
              </NavBrand>
            </>
          }
          end={
            <>
              <Button variant="outline" size="sm" className="docs-search" onClick={() => setSearch(true)} aria-keyshortcuts="Control+K Meta+K">
                <IconSearch size={16} />
                <span className="docs-search__text">Search</span>
                <Kbd className="docs-search__kbd" aria-hidden="true">
                  {mod} K
                </Kbd>
              </Button>
              <a className="lg-btn docs-github" data-variant="ghost" data-size="sm" href={REPO}>
                GitHub
              </a>
              <ThemeToggle />
            </>
          }
        />
        <main id="main" ref={main} tabIndex={-1} className="docs-main">
          {!loaded ? (
            <div className="docs-loading">
              <Spinner label="Loading page" />
            </div>
          ) : !page ? (
            <div className="docs-page">
              <div className="docs-article">
                <h1>Page not found</h1>
                <p>
                  There is no page at this address. <a className="lg-link" href={href("")}>Go to the overview</a>.
                </p>
              </div>
            </div>
          ) : page.layout === "full" && page.Body ? (
            <page.Body />
          ) : (
            <DocPage key={loaded.slug} page={page} source={loaded.source} />
          )}
        </main>
        <footer className="docs-footer">
          <p>
            Logos UI is open source under the MIT licence. Used for Logos ID websites. <a className="lg-link" href={REPO}>Source on GitHub</a>.
          </p>
          <p>Demo content is sample data. Map tiles © OpenStreetMap contributors; country shapes from Natural Earth; icons adapted from Lucide (ISC).</p>
        </footer>
      </SidebarLayout>
      <CommandDialog open={search} onOpenChange={setSearch} label="Search the documentation" placeholder="Search components and guides" items={commands} />
      <BackToTop focusId="main" />
    </div>
  );
}
