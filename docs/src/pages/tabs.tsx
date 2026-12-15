import { Tab, TabList, TabPanel, Tabs, Text } from "@logosid/ui";
import { Col, definePage } from "../lib/page";

export function Line() {
  return (
    <Tabs defaultValue="about">
      <TabList label="Record sections">
        <Tab value="about">About</Tab>
        <Tab value="transcript">Transcript</Tab>
        <Tab value="related">Related records</Tab>
        <Tab value="rights" disabled>
          Rights
        </Tab>
      </TabList>
      <TabPanel value="about">
        <Text>Recorded in Yogyakarta in March 1961 by the oral history team.</Text>
      </TabPanel>
      <TabPanel value="transcript">
        <Text>The transcript runs to twelve pages and is available to members.</Text>
      </TabPanel>
      <TabPanel value="related">
        <Text>Three interviews from the same workshop.</Text>
      </TabPanel>
    </Tabs>
  );
}

export function Pills() {
  return (
    <Tabs defaultValue="all" variant="pills">
      <TabList label="Result type">
        <Tab value="all">All</Tab>
        <Tab value="books">Books</Tab>
        <Tab value="photos">Photographs</Tab>
        <Tab value="audio">Recordings</Tab>
        <Tab value="papers">Newspapers</Tab>
        <Tab value="docs">Documents</Tab>
      </TabList>
      <TabPanel value="all">
        <Text>Everything. On a narrow screen the row of tabs scrolls sideways.</Text>
      </TabPanel>
      {["books", "photos", "audio", "papers", "docs"].map((v) => (
        <TabPanel key={v} value={v}>
          <Text>Only {v}.</Text>
        </TabPanel>
      ))}
    </Tabs>
  );
}

export function Vertical() {
  return (
    <Col max={560}>
      <Tabs defaultValue="profile" orientation="vertical">
        <TabList label="Settings">
          <Tab value="profile">Profile</Tab>
          <Tab value="notifications">Notifications</Tab>
          <Tab value="privacy">Privacy</Tab>
        </TabList>
        <TabPanel value="profile">
          <Text>Your name and photo.</Text>
        </TabPanel>
        <TabPanel value="notifications">
          <Text>What we email you about.</Text>
        </TabPanel>
        <TabPanel value="privacy">
          <Text>Who can see your reading lists.</Text>
        </TabPanel>
      </Tabs>
    </Col>
  );
}

export default definePage({
  title: "Tabs",
  summary: "Switches between views of the same thing without leaving the page.",
  components: ["Tabs", "TabList", "Tab", "TabPanel"],
  demos: [
    { id: "Line", title: "Line tabs", render: Line },
    { id: "Pills", title: "Pill tabs", render: Pills },
    { id: "Vertical", title: "Vertical", description: "Becomes a horizontal row on phones.", render: Vertical },
  ],
  usage: ["Tabs are for parallel views of one subject. To move between pages, use links (NavLink, SidebarItem).", "Keep labels to one or two words, and do not hide essential content in the last tab."],
  a11y: [
    "The WAI-ARIA tabs pattern with automatic activation: one tab stop, arrow keys switch tabs, and Tab moves into the panel.",
    "The current tab is marked with an underline or a fill as well as a colour.",
    "A tab row that is too wide scrolls sideways instead of wrapping.",
  ],
  keyboard: [
    ["← / →", "Selects the previous or next tab (↑ / ↓ when vertical)"],
    ["Home / End", "Selects the first or last tab"],
    ["Tab", "Moves from the tab into its panel"],
  ],
});
