import * as React from "react";
import { Rating, Text } from "@logosid/ui";
import { Col, Row, definePage } from "../lib/page";

export function Editable() {
  const [value, setValue] = React.useState(4);
  return (
    <Row>
      <Rating label="Rate this class" value={value} onValueChange={setValue} />
      <Text as="span" size="sm" tone="muted">
        {value ? `${value} of 5` : "Not rated"}
      </Text>
    </Row>
  );
}

export function ReadOnly() {
  return (
    <Col gap={8}>
      <Rating label="Average rating" value={4} readOnly size="sm" />
      <Rating label="Average rating" value={3} readOnly />
      <Rating label="Average rating" value={5} readOnly size="lg" />
    </Col>
  );
}

export default definePage({
  title: "Rating",
  summary: "Collects or shows a score in stars.",
  components: ["Rating"],
  demos: [
    { id: "Editable", title: "Editable", description: "Click the current star again to clear the rating.", render: Editable },
    { id: "ReadOnly", title: "Read only", render: ReadOnly },
  ],
  a11y: ["The editable rating is a group of radio buttons named “1 star” to “5 stars”, so arrow keys change it.", "The read-only rating is one image with a text alternative such as “Average rating: 4 out of 5”.", "Filled stars differ from empty ones by fill as well as colour."],
  keyboard: [["← / →", "Lowers or raises the rating"]],
});
