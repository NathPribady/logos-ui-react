import { Button, Snippet } from "@logosid/ui";
import { Explorer } from "../lib/Explorer";
import { definePage } from "../lib/page";
import { href } from "../lib/router";
import { nav } from "../nav";

function Home() {
  return (
    <div className="home">
      <div className="home__hero">
        <h1>Logos UI</h1>
        <p>A lightweight and accessible React component library. Designed for Logos ID websites and mobile apps.</p>
        <div className="home__actions">
          <Button asChild size="lg">
            <a href={href("installation")}>Get started</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={href("button")}>Browse components</a>
          </Button>
        </div>
        <Snippet prefix="$">npm install @logosid/ui</Snippet>
      </div>

      <figure className="home__figure">
        <Explorer />
        <figcaption>A working example made only of library components: search, filters, a map and a year range that stay in step. The records are sample data.</figcaption>
      </figure>

      <h2 id="contents">Contents</h2>
      <nav aria-labelledby="contents" className="home__contents">
        {nav.slice(1).map((group) => (
          <section key={group.label}>
            <h3>{group.label}</h3>
            <ul>
              {group.pages.map((p) => (
                <li key={p.slug}>
                  <a href={href(p.slug)}>{p.title}</a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <h2>How it is built</h2>
      <div className="home__principles">
        <div>
          <h3>Light by construction</h3>
          <p>No runtime dependencies besides React. Each component is its own module, so importing a button ships about half a kilobyte, and the map, the charts and the date picker cost only what they contain. Styles are plain CSS, loadable whole or per component.</p>
        </div>
        <div>
          <h3>Accessible by default</h3>
          <p>Built to WCAG 2.2 AA: checked contrast in light and dark, visible focus, keyboard patterns from the WAI-ARIA Authoring Practices, 44 pixel targets on touch screens, reduced motion honoured, and every built-in label translatable.</p>
        </div>
        <div>
          <h3>One stylesheet for every stack</h3>
          <p>Components are styled through class names and data attributes rather than CSS-in-JS. The same stylesheet and tokens can style server-rendered HTML, which is how the Rust components will share this design.</p>
        </div>
      </div>
    </div>
  );
}

export default definePage({ title: "Overview", summary: "", layout: "full", Body: Home });
