import { Callout, Code, CodeBlock, Table, TBody, TD, TH, THead } from "@logosid/ui";
import sizes from "../generated/sizes.json";
import { definePage } from "../lib/page";

const kb = (bytes: number) => (bytes ? `${(bytes / 1024).toFixed(1)} kB` : "run npm run size");

function Guide() {
  const imports = sizes.imports as Record<string, number>;
  return (
    <div className="docs-guide">
      <h2 id="install">Install</h2>
      <p>
        The package needs React 18 or 19 and nothing else. It has no runtime dependencies.
      </p>
      <CodeBlock language="bash" code={`npm install @logosid/ui`} />

      <h2 id="styles">Load the styles</h2>
      <p>
        Import the stylesheet once, at the root of your app. It contains the design tokens and every component's styles.
      </p>
      <CodeBlock language="tsx" code={`import "@logosid/ui/styles.css";`} />
      <p>
        To ship less CSS, load the tokens and base styles, then only the components you use. Each documentation page names the file it needs; the file is the page's component name in kebab-case.
      </p>
      <CodeBlock
        language="tsx"
        code={`import "@logosid/ui/tokens.css";
import "@logosid/ui/css/base.css";
import "@logosid/ui/css/button.css";
import "@logosid/ui/css/dialog.css";`}
      />

      <h2 id="root">Set up the root</h2>
      <p>
        Put the class <Code>lg-app</Code> on the element that wraps your app. It sets the font, text colour and background, and scopes the focus ring. The providers are optional: add <Code>ThemeProvider</Code> for a dark-mode switch, <Code>LocaleProvider</Code> for another language, and one <Code>Toaster</Code> if you use toasts.
      </p>
      <CodeBlock
        language="tsx"
        title="App.tsx"
        code={`import "@logosid/ui/styles.css";
import { Button, ThemeProvider, Toaster } from "@logosid/ui";

export function App() {
  return (
    <ThemeProvider>
      <div className="lg-app">
        <Button onClick={() => console.log("saved")}>Save changes</Button>
      </div>
      <Toaster />
    </ThemeProvider>
  );
}`}
      />
      <Callout tone="info" title="Fonts">
        The components use Inter when it is available and fall back to the system font. Load Inter yourself, from your own server or a font service, or set <Code>--lg-font-sans</Code> to the typeface you already use.
      </Callout>

      <h2 id="next">Next.js and server rendering</h2>
      <p>
        Every component file starts with <Code>"use client"</Code>, so you can import them straight into server components. Import the stylesheet in the root layout, and add <Code>ThemeScript</Code> to the head so the stored theme is applied before the first paint.
      </p>
      <CodeBlock
        language="tsx"
        title="app/layout.tsx"
        code={`import "@logosid/ui/styles.css";
import { ThemeProvider, ThemeScript } from "@logosid/ui";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="auto" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="lg-app">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}`}
      />
      <p>
        What the server sends is what the browser renders first, so React never has to throw the markup away. Dialogs, menus, popovers and toasts render nothing on the server. Things only a browser knows are read after hydration: the stored theme, today's date in the visitor's time zone, the name of the ⌘ or Ctrl key, and the screen size. If your own code shows today's date or a keyboard shortcut, use <Code>useToday</Code> and <Code>useModKey</Code> for the same reason.
      </p>

      <h2 id="size">What it costs</h2>
      <p>
        Each component is a separate module, so a bundler keeps only what you import. These are the sizes a project ships, minified and gzipped, with React left out. They are measured from the build by <Code>npm run size</Code>.
      </p>
      <Table caption="Bundle cost by import" captionHidden density="compact">
        <THead>
          <tr>
            <TH>You import</TH>
            <TH numeric>JavaScript, gzipped</TH>
          </tr>
        </THead>
        <TBody>
          {Object.entries(imports).map(([name, bytes]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <TD numeric>{kb(bytes)}</TD>
            </tr>
          ))}
          <tr>
            <th scope="row">styles.css, every component</th>
            <TD numeric>{kb(sizes.css)}</TD>
          </tr>
          <tr>
            <th scope="row">tokens.css alone</th>
            <TD numeric>{kb(sizes.tokens)}</TD>
          </tr>
        </TBody>
      </Table>
    </div>
  );
}

export default definePage({
  title: "Installation",
  summary: "Add the package, load one stylesheet, and put a class on your root element.",
  Body: Guide,
});
