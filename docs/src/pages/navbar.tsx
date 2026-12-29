import { BottomNav, Button, Footer, FooterColumn, FooterLink, IconBook, IconHome, IconSearch, IconUser, NavBrand, NavDropdown, NavDropdownLink, NavLink, Navbar, Text, ThemeToggle } from "@logosid/ui";
import { definePage } from "../lib/page";

export function Header() {
  return (
    <Navbar
      sticky={false}
      label="Example site"
      brand={
        <NavBrand href="?p=navbar">
          <img src="./logos.svg" width={55} height={24} alt="" />
          Archive
        </NavBrand>
      }
      end={
        <>
          <ThemeToggle />
          <Button size="sm">Donate</Button>
        </>
      }
    >
      <NavLink href="?p=navbar" active>
        Library
      </NavLink>
      <NavLink href="?p=navbar">Classes</NavLink>
      <NavDropdown label="Projects">
        <NavDropdownLink href="?p=navbar" icon={<IconBook size={18} />} description="Rare books, read online">
          Langka
        </NavDropdownLink>
        <NavDropdownLink href="?p=navbar" icon={<IconSearch size={18} />} description="An encyclopedia of the women's movement">
          Gerwani
        </NavDropdownLink>
      </NavDropdown>
      <NavLink href="?p=navbar">About</NavLink>
    </Navbar>
  );
}

export function SiteFooter() {
  return (
    <Footer
      brand={
        <>
          <Text weight="semibold" tone="default">
            Logos ID
          </Text>
          <Text size="sm" tone="muted">
            An open library and archive.
          </Text>
        </>
      }
      bottom="Text is sample content for this demo."
    >
      <FooterColumn title="Explore">
        <FooterLink href="?p=navbar">Library</FooterLink>
        <FooterLink href="?p=navbar">Classes</FooterLink>
        <FooterLink href="?p=navbar">Encyclopedia</FooterLink>
      </FooterColumn>
      <FooterColumn title="Organisation">
        <FooterLink href="?p=navbar">About</FooterLink>
        <FooterLink href="?p=navbar">Contact</FooterLink>
      </FooterColumn>
      <FooterColumn title="Legal">
        <FooterLink href="?p=navbar">Privacy</FooterLink>
        <FooterLink href="?p=navbar">Terms</FooterLink>
      </FooterColumn>
    </Footer>
  );
}

export function Bottom() {
  return (
    // The transform makes this frame the reference for the bar's fixed position, as a phone screen would be.
    <div className="demo-phone" style={{ height: 220, position: "relative", transform: "translateZ(0)", background: "var(--lg-bg-alt)" }}>
      <Text style={{ padding: 16 }} size="sm">
        On phones the bar sits at the bottom edge, inside the safe area.
      </Text>
      <BottomNav
        alwaysVisible
        label="Sections"
        items={[
          { label: "Home", icon: <IconHome />, href: "?p=navbar", active: true },
          { label: "Search", icon: <IconSearch />, href: "?p=navbar" },
          { label: "Library", icon: <IconBook />, href: "?p=navbar", badge: 3 },
          { label: "Account", icon: <IconUser />, href: "?p=navbar" },
        ]}
      />
    </div>
  );
}

export default definePage({
  title: "Navbar and footer",
  summary: "The frame of a site: a header that collapses to a menu on small screens, a footer of link columns, and a bottom bar for app-like phone layouts.",
  imports: ["Navbar", "NavBrand", "NavLink", "NavDropdown", "NavDropdownLink", "Footer", "FooterColumn", "FooterLink", "BottomNav"],
  components: ["Navbar", "NavLink", "NavDropdown", "NavDropdownLink", "Footer", "FooterColumn", "BottomNav"],
  demos: [
    { id: "Header", title: "Navbar", description: "Narrow the window: below 1024 pixels the links move behind a menu button. collapseAt can lower that to 768.", render: Header, frame: "plain" },
    { id: "SiteFooter", title: "Footer", render: SiteFooter, frame: "plain" },
    { id: "Bottom", title: "Bottom navigation", description: "Three to five top-level destinations, each with an icon and a label. Shown on phones only unless always is set.", render: Bottom },
  ],
  usage: ["Keep the header to five or six links; the rest belongs in the footer or a dropdown.", "Mark the current section with active. It adds an underline, not just colour.", "Leave room for the bottom bar: pad the page by var(--lg-bottom-nav-height)."],
  a11y: [
    "The header's links are in a <nav> landmark with a name; give each navigation on the page a different label.",
    "The menu button reports its state with aria-expanded, and Escape closes the menu and returns focus to the button.",
    "Dropdowns are disclosure buttons that reveal plain links, not ARIA menus, which is what screen-reader users expect from site navigation.",
    "The current page is marked with aria-current.",
  ],
  keyboard: [
    ["Enter / Space", "Opens a dropdown or the mobile menu"],
    ["Escape", "Closes it and returns focus to its button"],
  ],
});
