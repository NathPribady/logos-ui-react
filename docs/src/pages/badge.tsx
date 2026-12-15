import { Avatar, AvatarGroup, Badge } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Badges() {
  return (
    <Col>
      <Row gap={8}>
        <Badge>Primary</Badge>
        <Badge variant="solid">Solid</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="neutral">Neutral</Badge>
        <Badge variant="success">Open access</Badge>
        <Badge variant="warning">Fragile</Badge>
        <Badge variant="danger">Restricted</Badge>
        <Badge variant="info">New</Badge>
      </Row>
      <Row gap={8}>
        <Badge shape="tag" variant="neutral">
          PDF
        </Badge>
        <Badge shape="tag" variant="neutral" size="sm">
          1961
        </Badge>
        <Badge dot variant="success">
          Online
        </Badge>
        <Badge dot variant="neutral">
          Draft
        </Badge>
      </Row>
    </Col>
  );
}

export function Avatars() {
  return (
    <Col>
      <Row>
        <Avatar name="Siti Rahayu" size="sm" />
        <Avatar name="Budi Santoso" />
        <Avatar name="Maria Tan" size="lg" />
        <Avatar name="Logos ID" size="xl" shape="square" />
      </Row>
      <AvatarGroup>
        <Avatar name="Siti Rahayu" />
        <Avatar name="Budi Santoso" />
        <Avatar name="Maria Tan" />
        <Avatar name="Three more people" fallback="+3" />
      </AvatarGroup>
    </Col>
  );
}

export default definePage({
  title: "Badge and avatar",
  summary: "Small labels for status, format and counts, and a picture or initials for a person.",
  imports: ["Badge", "Avatar", "AvatarGroup"],
  components: ["Badge", "Avatar"],
  demos: [
    { id: "Badges", title: "Badge", description: "Pills for status, square tags for formats and years, a dot for live state.", render: Badges },
    { id: "Avatars", title: "Avatar", description: "Falls back to initials when there is no image or it fails to load.", render: Avatars },
  ],
  usage: ["A badge states a fact; it is not a button. For something clickable or removable, use Chip.", "Keep badge text to one or two words."],
  a11y: ["Status colours always come with a word, so the meaning survives without colour.", "Every badge colour pair meets 4.5 to 1.", "An avatar without an image is exposed as an image named after the person."],
});
