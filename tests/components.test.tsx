import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import {
  Accordion, AccordionItem, AlertDialog, Attachment, BarChart, Bubble, Button, Calendar, Checkbox, CodeBlock, Combobox, CopyButton, DataTable, DatePicker, DateRangePicker, Dialog, FacetList, Field, FileUpload, Form, GeoMap,
  Highlight, Input, InputAddon, InputGroup, InputOTP, Lightbox, LocaleProvider, Map, MapAreas, MapBubbles, MapMarker, Marker, Menu, MenuItem, Message, MessageList, MultiSelect, NativeSelect, NavBrand, Navbar, NumberInput, Pagination, PasswordInput,
  MessageInput, Questionnaire, Radio, RadioGroup, Rating, SearchInput, Select, Stepper, Tab, TabList, TabPanel, Tabs, Textarea, Toaster, Trace, TraceStep, Tree, messagesId, toast, type Question,
} from "../src";

const user = () => userEvent.setup();

describe("Button", () => {
  it("clicks, and blocks clicks while loading", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await user().click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Button loading onClick={onClick}>Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    await user().click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it("styles a link with asChild instead of nesting a button", () => {
    render(<Button asChild><a href="/x">Go</a></Button>);
    const link = screen.getByRole("link", { name: "Go" });
    expect(link).toHaveClass("lg-btn");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Field and Form", () => {
  it("connects label, hint and error to the control", () => {
    render(<Field label="Email" hint="We never share it." error="Enter an email address"><Input type="email" /></Field>);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter an email address We never share it.");
  });
  it("labels the input inside an InputGroup, not the group", () => {
    render(<Field label="Website" hint="Without the protocol."><InputGroup><InputAddon>https://</InputAddon><Input /></InputGroup></Field>);
    const input = screen.getByLabelText("Website");
    expect(input.tagName).toBe("INPUT");
    expect(input).toHaveAccessibleDescription("Without the protocol.");
  });
  it("shows native validation messages inline, in the chosen language, and focuses the first problem", async () => {
    const onSubmit = vi.fn();
    render(
      <LocaleProvider locale="id-ID" messages={messagesId}>
        <Form onSubmit={onSubmit}>
          <Field label="Nama" required><Input name="name" /></Field>
          <Button type="submit">Kirim</Button>
        </Form>
      </LocaleProvider>,
    );
    await user().click(screen.getByRole("button", { name: "Kirim" }));
    expect(onSubmit).not.toHaveBeenCalled();
    const input = screen.getByRole("textbox");
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription(messagesId.validation.valueMissing);
    await user().type(input, "Siti");
    await user().click(screen.getByRole("button", { name: "Kirim" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect((onSubmit.mock.calls[0]![0] as FormData).get("name")).toBe("Siti");
  });
});

describe("navigation bar", () => {
  it("wraps the site name so it can be cut short, without changing what the link is called", () => {
    render(
      <Navbar label="Main" brand={<NavBrand href="/"><img src="logo.png" alt="" width={28} height={28} />Logos ID</NavBrand>} />,
    );
    const brand = screen.getByRole("link", { name: "Logos ID" });
    // Only the text gives way when the bar runs out of room; the logo is a direct child and keeps its size.
    expect(brand.querySelector(".lg-navbar__brand-text")).toHaveTextContent("Logos ID");
    expect(brand.querySelector("img")!.parentElement).toBe(brand);
    expect(brand.querySelectorAll(".lg-navbar__brand-text")).toHaveLength(1);
  });
});

describe("the invalid prop", () => {
  const options = [{ value: "a", label: "A" }];
  const fields: Record<string, React.ReactElement<Record<string, unknown>>> = {
    Input: <Input aria-label="Field" />,
    Textarea: <Textarea aria-label="Field" />,
    NativeSelect: <NativeSelect aria-label="Field" options={options} />,
    SearchInput: <SearchInput aria-label="Field" />,
    PasswordInput: <PasswordInput aria-label="Field" />,
    NumberInput: <NumberInput aria-label="Field" />,
    InputOTP: <InputOTP aria-label="Field" />,
    FileUpload: <FileUpload aria-label="Field" />,
    Select: <Select aria-label="Field" options={options} />,
    Combobox: <Combobox aria-label="Field" options={options} />,
    MultiSelect: <MultiSelect aria-label="Field" options={options} />,
    DatePicker: <DatePicker aria-label="Field" />,
    DateRangePicker: <DateRangePicker aria-label="Field" />,
    Checkbox: <Checkbox label="Field" />,
    Radio: <Radio label="Field" />,
  };

  // A red border alone tells a screen reader nothing: the control itself must carry aria-invalid.
  it.each(Object.keys(fields))("%s tells assistive technology, alone and inside a Field that has no error of its own", (name) => {
    const plain = fields[name]!;
    const bad = React.cloneElement(plain, { invalid: true });
    const find = (c: HTMLElement) => c.querySelector('input:not([type="hidden"])[aria-invalid="true"], textarea[aria-invalid="true"], select[aria-invalid="true"], button[aria-invalid="true"]');
    for (const wrap of [(el: React.ReactElement<Record<string, unknown>>) => el, (el: React.ReactElement<Record<string, unknown>>) => <Field label="Label">{el}</Field>]) {
      const off = render(wrap(plain));
      expect(find(off.container)).toBeNull();
      off.unmount();
      const on = render(wrap(bad));
      expect(find(on.container)).not.toBeNull();
      on.unmount();
    }
  });
});

describe("choice controls", () => {
  it("RadioGroup is a named group that reports its value", async () => {
    const onChange = vi.fn();
    render(<RadioGroup label="Delivery" name="d" onValueChange={onChange} options={[{ value: "post", label: "By post" }, { value: "pickup", label: "Collect" }]} />);
    expect(screen.getByRole("group", { name: "Delivery" })).toBeInTheDocument();
    await user().click(screen.getByLabelText("Collect"));
    expect(onChange).toHaveBeenCalledWith("pickup");
  });
  it("Checkbox exposes the mixed state", () => {
    render(<Checkbox label="All" indeterminate />);
    expect((screen.getByLabelText("All") as HTMLInputElement).indeterminate).toBe(true);
  });
  it("Rating is a radio group, and an image when read-only", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Rating label="Rate this class" onValueChange={onChange} />);
    await user().click(screen.getByLabelText("4 stars"));
    expect(onChange).toHaveBeenCalledWith(4);
    rerender(<Rating label="Average" value={3} readOnly />);
    expect(screen.getByRole("img", { name: "Average: 3 out of 5" })).toBeInTheDocument();
  });
});

describe("Select and Combobox", () => {
  const options = [{ value: "jkt", label: "Jakarta" }, { value: "sby", label: "Surabaya" }, { value: "mks", label: "Makassar" }];
  it("Select opens with the keyboard, jumps by typing and posts its value", async () => {
    const onChange = vi.fn();
    const u = user();
    const { container } = render(<Select options={options} placeholder="City" name="city" onValueChange={onChange} aria-label="City" />);
    const trigger = screen.getByRole("combobox");
    trigger.focus();
    await u.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option")).toHaveLength(3);
    await act(() => new Promise((r) => setTimeout(r, 30)));
    await u.keyboard("s");
    await u.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("sby");
    expect(trigger).toHaveTextContent("Surabaya");
    expect(container.querySelector('input[name="city"]')).toHaveValue("sby");
    expect(trigger).toHaveFocus();
  });
  it("Combobox filters as you type, ignoring accents, and Escape closes", async () => {
    const onChange = vi.fn();
    const u = user();
    render(<Combobox options={options} onValueChange={onChange} aria-label="City" />);
    const input = screen.getByRole("combobox");
    await u.type(input, "MÁK");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Makassar"]);
    await u.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("mks");
    expect(input).toHaveValue("Makassar");
    await u.clear(input);
    await u.type(input, "zzz");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    await u.keyboard("{Escape}");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});

describe("dates", () => {
  it("DatePicker accepts a typed date, posts ISO, and reports an impossible one", async () => {
    const onChange = vi.fn();
    const u = user();
    const { container } = render(
      <LocaleProvider locale="en-GB">
        <Field label="Visit"><DatePicker name="visit" onValueChange={onChange} /></Field>
      </LocaleProvider>,
    );
    const input = screen.getByLabelText("Visit");
    expect(input).toHaveAttribute("placeholder", "DD/MM/YYYY");
    await u.type(input, "17/08/2031");
    await u.tab();
    expect(onChange).toHaveBeenLastCalledWith(new Date(2031, 7, 17));
    expect(container.querySelector('input[name="visit"]')).toHaveValue("2031-08-17");
    await u.clear(input);
    await u.type(input, "31/02/2031");
    await u.tab();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect((input as HTMLInputElement).validationMessage).toBe("Enter a valid date");
  });
  it("Calendar moves by keyboard and names each day in full", async () => {
    const onChange = vi.fn();
    const u = user();
    render(<LocaleProvider locale="en-GB"><Calendar defaultValue={new Date(2031, 2, 10)} onValueChange={onChange} /></LocaleProvider>);
    const day = screen.getByRole("button", { name: /Monday, 10 March 2031/ });
    expect(day).toHaveAttribute("tabindex", "0");
    day.focus();
    await u.keyboard("{ArrowRight}{ArrowDown}");
    expect(document.activeElement).toHaveAttribute("data-date", "2031-03-18");
    await u.keyboard("{PageDown}");
    expect(document.activeElement).toHaveAttribute("data-date", "2031-04-18");
    await u.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2031, 3, 18));
  });
  it("Calendar keeps unavailable days out of reach of selection", async () => {
    const onChange = vi.fn();
    render(<LocaleProvider locale="en-GB"><Calendar defaultMonth={new Date(2031, 2, 1)} min={new Date(2031, 2, 10)} onValueChange={onChange} /></LocaleProvider>);
    const blocked = screen.getByRole("button", { name: /Sunday, 9 March 2031/ });
    expect(blocked).toHaveAttribute("aria-disabled", "true");
    await user().click(blocked);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("overlays", () => {
  it("Dialog moves focus in, closes on Escape and gives focus back", async () => {
    const u = user();
    render(<Dialog trigger={<Button>Open</Button>} title="Suggest a correction"><Input aria-label="Note" /></Dialog>);
    const trigger = screen.getByRole("button", { name: "Open" });
    await u.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Suggest a correction" });
    await act(() => new Promise((r) => setTimeout(r, 20)));
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    await u.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });
  it("AlertDialog cannot be escaped and waits for an async confirm", async () => {
    const u = user();
    let finish!: () => void;
    const onConfirm = vi.fn(() => new Promise<void>((r) => (finish = r)));
    render(<AlertDialog defaultOpen title="Delete the list?" confirmLabel="Delete list" cancelLabel="Keep list" onConfirm={onConfirm} danger />);
    await u.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "Delete list" }));
    expect(screen.getByRole("button", { name: "Delete list" })).toHaveAttribute("aria-busy", "true");
    await act(async () => finish());
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
  it("Menu follows the menu button pattern", async () => {
    const onSelect = vi.fn();
    const u = user();
    render(<Menu trigger={<Button>Actions</Button>}><MenuItem onSelect={onSelect}>Download</MenuItem><MenuItem>Remove</MenuItem></Menu>);
    const trigger = screen.getByRole("button", { name: "Actions" });
    trigger.focus();
    await u.keyboard("{ArrowDown}");
    await act(() => new Promise((r) => setTimeout(r, 20)));
    expect(screen.getByRole("menuitem", { name: "Download" })).toHaveFocus();
    await u.keyboard("r");
    expect(screen.getByRole("menuitem", { name: "Remove" })).toHaveFocus();
    await u.keyboard("{Home}{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
  });
  it("toasts are announced and can be dismissed", async () => {
    render(<Toaster />);
    act(() => void toast.success("Saved"));
    expect(await screen.findByRole("status")).toHaveTextContent("Saved");
    act(() => void toast.error("Could not save"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save");
    act(() => toast.dismiss());
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("Lightbox counts images and moves with the arrow keys", async () => {
    const onIndex = vi.fn();
    const images = [{ src: "a.png", alt: "First" }, { src: "b.png", alt: "Second" }];
    render(<Lightbox images={images} open onOpenChange={() => {}} index={0} onIndexChange={onIndex} label="Photographs" />);
    expect(screen.getByRole("dialog", { name: "Photographs" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Image 1 of 2");
    await user().keyboard("{ArrowRight}");
    expect(onIndex).toHaveBeenCalledWith(1);
  });
});

describe("navigation and disclosure", () => {
  it("Tabs switch with the arrow keys", async () => {
    const u = user();
    render(<Tabs defaultValue="a"><TabList label="Sections"><Tab value="a">About</Tab><Tab value="b">Transcript</Tab></TabList><TabPanel value="a">One</TabPanel><TabPanel value="b">Two</TabPanel></Tabs>);
    screen.getByRole("tab", { name: "About" }).focus();
    await u.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Transcript" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Two");
  });
  it("Accordion opens one panel at a time unless multiple", async () => {
    const u = user();
    render(<Accordion><AccordionItem value="a" title="First">A</AccordionItem><AccordionItem value="b" title="Second">B</AccordionItem></Accordion>);
    await u.click(screen.getByRole("button", { name: "First" }));
    await u.click(screen.getByRole("button", { name: "Second" }));
    expect(screen.getByRole("button", { name: "First" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Second" })).toHaveAttribute("aria-expanded", "true");
  });
  it("Pagination marks the current page and disables the ends", async () => {
    const onPage = vi.fn();
    render(<Pagination page={1} pageCount={9} onPageChange={onPage} />);
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await user().click(screen.getByRole("button", { name: "Next page" }));
    expect(onPage).toHaveBeenCalledWith(2);
  });
  it("Stepper marks the current step and names completed ones", () => {
    render(<Stepper label="Progress" current={1} steps={[{ label: "Amount" }, { label: "Details" }, { label: "Payment" }]} />);
    const items = within(screen.getByRole("list", { name: "Progress" })).getAllByRole("listitem");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).toHaveTextContent("Amount (Completed)");
  });
  it("Tree opens, closes and moves with the arrow keys", async () => {
    const u = user();
    const onSelect = vi.fn();
    render(<Tree label="Collections" onSelectedChange={onSelect} items={[{ id: "press", label: "Press", children: [{ id: "dailies", label: "Dailies" }] }, { id: "maps", label: "Maps" }]} />);
    const press = screen.getByRole("treeitem", { name: /Press/ });
    press.focus();
    await u.keyboard("{ArrowRight}");
    expect(press).toHaveAttribute("aria-expanded", "true");
    await u.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: "Dailies" })).toHaveFocus();
    await u.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("dailies", expect.objectContaining({ label: "Dailies" }));
    await u.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(press).toHaveAttribute("aria-expanded", "false");
  });
});

describe("inputs", () => {
  it("InputOTP keeps digits only and reports completion", async () => {
    const onComplete = vi.fn();
    render(<InputOTP aria-label="Code" length={4} onComplete={onComplete} />);
    await user().type(screen.getByLabelText("Code"), "1a2b34");
    expect(screen.getByLabelText("Code")).toHaveValue("1234");
    expect(onComplete).toHaveBeenCalledWith("1234");
  });
  it("NumberInput steps, clamps and exposes spinbutton values", async () => {
    const u = user();
    render(<NumberInput aria-label="Copies" defaultValue={1} min={1} max={5} />);
    const input = screen.getByRole("spinbutton", { name: "Copies" });
    input.focus();
    await u.keyboard("{ArrowUp}{ArrowUp}");
    expect(input).toHaveAttribute("aria-valuenow", "3");
    await u.keyboard("{PageUp}");
    expect(input).toHaveValue("5");
    expect(screen.getByRole("button", { name: "Increase", hidden: true })).toBeDisabled();
  });
  it("FacetList shows counts, filters its options and reports choices", async () => {
    const onChange = vi.fn();
    const u = user();
    render(<FacetList label="Place" searchable limit={2} onValueChange={onChange} options={[{ value: "a", label: "Ambon", count: 3 }, { value: "b", label: "Bandung", count: 12 }, { value: "j", label: "Jakarta", count: 1204 }]} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    await u.click(screen.getByRole("button", { name: "Show all (3)" }));
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByText("1,204")).toBeInTheDocument();
    await u.type(screen.getByRole("searchbox"), "band");
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await u.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledWith(["b"]);
  });
  it("CopyButton copies and confirms", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<CopyButton value="https://logosid.app" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("https://logosid.app");
    expect(await screen.findByText("Copied")).toBeInTheDocument();
  });
});

describe("data display", () => {
  type Row = { id: string; title: string; year: number };
  const rows: Row[] = [{ id: "1", title: "Harbour census", year: 1974 }, { id: "2", title: "Áo dài patterns", year: 1961 }, { id: "3", title: "Letters", year: 1965 }];
  const columns = [{ key: "title", header: "Title", sortable: true }, { key: "year", header: "Year", sortable: true, numeric: true }];
  const titles = () => screen.getAllByRole("rowheader").map((c) => c.textContent);

  it("DataTable sorts with aria-sort, searches without accents, and pages", async () => {
    const u = user();
    render(<DataTable caption="Records" columns={columns} rows={rows} getRowId={(r) => r.id} searchable pageSize={2} />);
    expect(screen.getByRole("status")).toHaveTextContent("1–2 of 3");
    await u.click(screen.getByRole("button", { name: /Year/ }));
    expect(screen.getByRole("columnheader", { name: /Year/ })).toHaveAttribute("aria-sort", "ascending");
    expect(titles()).toEqual(["Áo dài patterns", "Letters"]);
    await u.click(screen.getByRole("button", { name: "Next page" }));
    expect(titles()).toEqual(["Harbour census"]);
    await u.type(screen.getByRole("searchbox"), "ao dai");
    expect(titles()).toEqual(["Áo dài patterns"]);
    expect(screen.getByRole("status")).toHaveTextContent("1–1 of 1");
  });
  it("DataTable selects rows and shows a mixed header checkbox", async () => {
    const onSelected = vi.fn();
    const u = user();
    render(<DataTable caption="Records" columns={columns} rows={rows} getRowId={(r) => r.id} selectable onSelectedChange={onSelected} />);
    await u.click(screen.getByRole("checkbox", { name: "Select row: Letters" }));
    expect(onSelected).toHaveBeenLastCalledWith(["3"]);
    expect((screen.getByRole("checkbox", { name: "Select all rows" }) as HTMLInputElement).indeterminate).toBe(true);
    await u.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(onSelected).toHaveBeenLastCalledWith(["3", "1", "2"]);
  });
  it("DataTable with stack offers a Sort by select, for screens where the header row is hidden", async () => {
    const u = user();
    const onSort = vi.fn();
    render(<DataTable caption="Records" columns={columns} rows={rows} getRowId={(r) => r.id} stack defaultSort={{ key: "year", direction: "ascending" }} onSortChange={onSort} />);
    const select = screen.getByRole("combobox", { name: "Sort by" });
    expect(select).toHaveValue("year:ascending");
    expect(within(select).getAllByRole("option").map((o) => o.textContent)).toEqual(["Original order", "Title, ascending", "Title, descending", "Year, ascending", "Year, descending"]);
    await u.selectOptions(select, "title:descending");
    expect(onSort).toHaveBeenLastCalledWith({ key: "title", direction: "descending" });
    expect(titles()).toEqual(["Letters", "Harbour census", "Áo dài patterns"]);
    expect(screen.getByRole("columnheader", { name: /Title/ })).toHaveAttribute("aria-sort", "descending");
    await u.selectOptions(select, "");
    expect(onSort).toHaveBeenLastCalledWith(null);
    expect(titles()).toEqual(["Harbour census", "Áo dài patterns", "Letters"]);
    // The header row and the select stay in step.
    await u.click(screen.getByRole("button", { name: /Year/ }));
    expect(select).toHaveValue("year:ascending");
  });
  it("DataTable leaves the Sort by select out when rows do not stack or no column sorts", () => {
    const { rerender } = render(<DataTable caption="Records" columns={columns} rows={rows} />);
    expect(screen.queryByRole("combobox", { name: "Sort by" })).toBeNull();
    rerender(<DataTable caption="Records" columns={[{ key: "title", header: "Title" }]} rows={rows} stack />);
    expect(screen.queryByRole("combobox", { name: "Sort by" })).toBeNull();
  });
  it("DataTable names the Sort by select in the page's language", () => {
    render(<LocaleProvider locale="id-ID" messages={messagesId}><DataTable caption="Arsip" columns={columns} rows={rows} stack /></LocaleProvider>);
    expect(within(screen.getByRole("combobox", { name: "Urutkan menurut" })).getAllByRole("option").map((o) => o.textContent).slice(0, 3)).toEqual(["Urutan asli", "Title, menaik", "Title, menurun"]);
  });
  it("Highlight marks every search term", () => {
    const { container } = render(<Highlight text="Harbour census and price lists" query="census PRICE" />);
    expect([...container.querySelectorAll("mark")].map((m) => m.textContent)).toEqual(["census", "price"]);
  });
  it("CodeBlock colours tokens and keeps the text intact", () => {
    const code = `const year = 1961; // sample`;
    const { container } = render(<CodeBlock code={code} language="ts" showLineNumbers />);
    expect(container.querySelector("code")!.textContent!.trim()).toBe(code);
    expect(container.querySelector(".lg-tok-keyword")).toHaveTextContent("const");
    expect(container.querySelector(".lg-tok-number")).toHaveTextContent("1961");
    expect(container.querySelector(".lg-tok-comment")).toHaveTextContent("// sample");
  });
});

describe("charts and maps", () => {
  const sized = (w: number, h: number) => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(w);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(h);
  };
  afterEach(() => vi.restoreAllMocks());

  it("BarChart offers its numbers as a table and reads them from the keyboard", async () => {
    sized(600, 260);
    const u = user();
    render(<BarChart title="Records per year" data={[{ year: 1950, n: 12 }, { year: 1951, n: 30 }]} x="year" series={[{ key: "n", label: "Records" }]} />);
    const figure = screen.getByRole("figure", { name: "Records per year" });
    expect(within(figure).getByRole("table", { hidden: true })).toHaveTextContent("195012195130");
    const plot = within(figure).getByRole("group");
    plot.focus();
    await u.keyboard("{Home}{ArrowRight}");
    expect(within(plot).getByRole("status")).toHaveTextContent("1951: 30");
    await u.click(screen.getByRole("button", { name: "View as table" }));
    expect(screen.getByRole("button", { name: "View as chart" })).toBeInTheDocument();
    expect(within(figure).getAllByRole("row")).toHaveLength(3);
  });
  it("Map is a named region whose markers are buttons with popups", async () => {
    sized(800, 400);
    const u = user();
    const onView = vi.fn();
    render(
      <Map label="Reading rooms" defaultCenter={[110, -7]} defaultZoom={6} onViewChange={onView}>
        <MapMarker position={[110.37, -7.8]} label="Yogyakarta">Two records</MapMarker>
      </Map>,
    );
    const region = screen.getByRole("region", { name: "Reading rooms" });
    expect(region).toHaveAccessibleDescription(/arrow keys/);
    expect(region.querySelectorAll(".lg-map__tiles img").length).toBeGreaterThan(4);
    expect(region.querySelector(".lg-map__tiles img")!.getAttribute("src")).toMatch(/^https:\/\/tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png$/);
    expect(within(region).getByRole("link", { name: /OpenStreetMap/ })).toBeInTheDocument();
    const marker = screen.getByRole("button", { name: "Yogyakarta" });
    await u.click(marker);
    expect(marker).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Yogyakarta" })).toHaveTextContent("Two records");
    await u.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    region.focus();
    await u.keyboard("+");
    await act(() => new Promise((r) => setTimeout(r, 400)));
    expect(onView.mock.calls[onView.mock.calls.length - 1]![0].zoom).toBe(7);
  });
  it("Map without tiles draws MapAreas as its base and asks nothing from outside", async () => {
    sized(800, 400);
    const u = user();
    const onArea = vi.fn();
    const square = (x: number, label: string) => ({ label, geometry: { type: "Polygon", coordinates: [[[x, 0], [x + 1, 0], [x + 1, 1], [x, 1], [x, 0]]] } });
    render(
      <Map label="Districts" defaultCenter={[1, 0.5]} defaultZoom={6} tileUrl={null}>
        <MapAreas areas={[square(0, "West"), square(1, "East")]} onAreaClick={onArea} />
      </Map>,
    );
    const region = screen.getByRole("region", { name: "Districts" });
    expect(region).toHaveAttribute("data-tiles", "none");
    expect(region.querySelectorAll(".lg-map__tiles img")).toHaveLength(0);
    expect(region.querySelector(".lg-map__attribution")).toBeNull();
    const areas = region.querySelectorAll<SVGPathElement>(".lg-map__area");
    expect(areas).toHaveLength(2);
    expect(areas[0]!.getAttribute("d")).toMatch(/^M0\.0 0\.0L.*Z$/);
    await u.click(areas[1]!);
    expect(onArea).toHaveBeenCalledWith(expect.objectContaining({ label: "East" }), 1);
    expect(within(region).getByText("East")).toHaveClass("lg-map__tip");
  });
  it("GeoMap announces regions, colours by value and marks missing data", async () => {
    const square = (x: number, id: string, name: string) => ({ type: "Feature", id, properties: { name }, geometry: { type: "Polygon", coordinates: [[[x, 0], [x + 1, 0], [x + 1, 1], [x, 1], [x, 0]]] } });
    const onSelect = vi.fn();
    const u = user();
    const { container } = render(<GeoMap label="Libraries" features={[square(0, "a", "Alpha"), square(2, "b", "Beta"), square(4, "c", "Gamma")]} values={{ a: 10, b: 400 }} valueLabel="Libraries" onSelectedChange={onSelect} />);
    const plot = screen.getByRole("group", { name: /Libraries/ });
    plot.focus();
    await u.keyboard("{ArrowRight}");
    await u.keyboard("{ArrowRight}");
    expect(within(plot).getByRole("status").textContent).toMatch(/^(Alpha: 10|Beta: 400)$/);
    await u.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    const regions = container.querySelectorAll(".lg-geo__region");
    expect(regions[2]).toHaveAttribute("data-nodata", "true");
    expect((regions[0] as SVGElement).style.fill).not.toBe((regions[1] as SVGElement).style.fill);
    expect(screen.getByText("No data")).toBeInTheDocument();
  });
});

describe("conversations, step logs and questionnaires", () => {
  afterEach(() => vi.restoreAllMocks());

  it("MessageList is a named log that offers a way back once you scroll up", () => {
    render(
      <MessageList label="Conversation with the reading room" busy>
        <Marker>Today</Marker>
        <Message from="them" name="Reading room" time="09:02"><Bubble>Good morning.</Bubble></Message>
        <Message from="me" time="09:04"><Bubble>Hello.</Bubble></Message>
        <Message from="them"><Bubble pending pendingLabel="The reading room is typing" /></Message>
      </MessageList>,
    );
    const log = screen.getByRole("log", { name: "Conversation with the reading room" });
    expect(log).toHaveAttribute("aria-busy", "true");
    expect(log).toHaveAttribute("tabindex", "0");
    // Your own messages are named for screen readers; a typing bubble says who is typing.
    expect(within(log).getByText("You")).toHaveClass("lg-sr-only");
    expect(within(log).getByRole("status", { name: "The reading room is typing" })).toBeInTheDocument();
    expect(log.querySelector('.lg-msg[data-from="me"] .lg-bubble')).toHaveAttribute("data-tone", "primary");
    expect(log.querySelector('.lg-msg[data-from="them"] .lg-bubble')).toHaveAttribute("data-tone", "neutral");

    const jump = screen.getByRole("button", { name: "Jump to latest", hidden: true });
    expect(jump).not.toHaveAttribute("data-visible");
    Object.defineProperties(log, { scrollHeight: { value: 900, configurable: true }, clientHeight: { value: 300, configurable: true }, scrollTop: { value: 100, writable: true, configurable: true } });
    fireEvent.scroll(log);
    expect(jump).toHaveAttribute("data-visible", "true");
    const scrollTo = vi.fn();
    (log as HTMLElement).scrollTo = scrollTo as unknown as typeof log.scrollTo;
    fireEvent.click(jump);
    expect(scrollTo).toHaveBeenCalledWith({ top: 900, behavior: "smooth" });
    (log as unknown as { scrollTop: number }).scrollTop = 590;
    fireEvent.scroll(log);
    expect(jump).not.toHaveAttribute("data-visible");
  });

  it("Attachment links to its file, reports upload progress and can be removed", async () => {
    const onRemove = vi.fn();
    render(
      <>
        <Attachment name="scan.pdf" meta="PDF, 180 kB" href="/files/scan.pdf" download />
        <Attachment name="photo.jpg" kind="image" progress={59.6} onRemove={onRemove} />
      </>,
    );
    const link = screen.getByRole("link", { name: "scan.pdf" });
    expect(link).toHaveAttribute("href", "/files/scan.pdf");
    expect(link).toHaveAttribute("download");
    expect(screen.getByRole("progressbar", { name: "photo.jpg" })).toHaveAttribute("aria-valuenow", "60");
    await user().click(screen.getByRole("button", { name: "Remove photo.jpg" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("MessageInput sends on Enter, keeps Shift+Enter for new lines and waits for input methods", async () => {
    const u = user();
    const onSubmit = vi.fn();
    render(<MessageInput label="Message" onSubmit={onSubmit} hint="Enter sends." />);
    const field = screen.getByRole("textbox", { name: "Message" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(field).toHaveAccessibleDescription("Enter sends.");
    expect(send).toBeDisabled();
    await u.type(field, "  First line{Shift>}{Enter}{/Shift}second line  ");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(send).toBeEnabled();
    // A character is still being composed (Japanese, Chinese, Korean, dead keys): Enter belongs to the input method.
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
    await u.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("First line\nsecond line");
    expect(field).toHaveValue("");
    expect(field).toHaveFocus();
    await u.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("MessageInput leaves Enter alone on touch keyboards, and turns into a stop button while busy", async () => {
    const u = user();
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    vi.spyOn(window, "matchMedia").mockImplementation((q: string) => ({ matches: q === "(pointer: coarse)", media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }));
    const { rerender } = render(<MessageInput label="Message" onSubmit={onSubmit} onStop={onStop} />);
    const field = screen.getByRole("textbox", { name: "Message" });
    expect(field).toHaveAttribute("enterkeyhint", "enter");
    await u.type(field, "Hello{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(field).toHaveValue("Hello\n");
    await u.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).toHaveBeenCalledWith("Hello");
    rerender(<MessageInput label="Message" onSubmit={onSubmit} onStop={onStop} busy />);
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
    await u.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("Trace says each step's state in words and opens steps that have detail", async () => {
    render(
      <Trace label="Import steps">
        <TraceStep title="Uploaded 42 scans" description="1.3 GB" />
        <TraceStep title="Matching names" status="running" />
        <TraceStep title="Publish" status="pending" />
        <TraceStep title="Open the ledger" status="failed">No permission</TraceStep>
      </Trace>,
    );
    const list = screen.getByRole("list", { name: "Import steps" });
    const steps = within(list).getAllByRole("listitem");
    expect(steps.map((s) => s.textContent)).toEqual(["Uploaded 42 scans1.3 GB, Done", "Matching names, In progress", "Publish, Waiting", "Open the ledger, FailedNo permission"]);
    expect(steps[1]).toHaveAttribute("aria-busy", "true");
    expect(steps[0]).not.toHaveAttribute("aria-busy");
    const details = steps[3]!.querySelector("details")!;
    expect(details.open).toBe(false);
    await user().click(within(steps[3]!).getByText("Open the ledger"));
    expect(details.open).toBe(true);
    expect(steps[0]!.querySelector("details")).toBeNull();
  });

  const questions: Question[] = [
    { id: "purpose", title: "What brings you here?", type: "single", options: [{ value: "research", label: "Research" }, { value: "family", label: "Family history" }] },
    { id: "kinds", title: "What would you like to see?", type: "multiple", options: [{ value: "letters", label: "Letters" }, { value: "photos", label: "Photographs" }, { value: "maps", label: "Maps" }] },
    { id: "notes", title: "Anything else?", type: "text", optional: true, placeholder: "Dates, names" },
  ];

  it("Questionnaire asks one question at a time, insists on an answer and keeps what was given", async () => {
    const u = user();
    const onComplete = vi.fn();
    const { container } = render(<Questionnaire label="Visit request" questions={questions} onComplete={onComplete} submitLabel="Send request" shortcuts />);
    const form = screen.getByRole("form", { name: "Visit request" }) as HTMLFormElement;
    expect(form).toHaveTextContent("Question 1 of 3");
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();

    await u.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose or write an answer to continue");
    expect(screen.getByRole("group", { name: "What brings you here?" })).toHaveAccessibleDescription("Choose or write an answer to continue");

    await u.click(screen.getByRole("radio", { name: "Family history" }));
    expect(screen.queryByRole("alert")).toBeNull();
    await u.click(screen.getByRole("button", { name: "Next" }));
    expect(form).toHaveTextContent("Question 2 of 3");
    // Focus follows to the new question, so it is read out and the keyboard continues from there.
    expect(container.querySelector("legend")).toHaveFocus();
    expect(container.querySelector("legend")).toHaveTextContent("What would you like to see?");

    // Number keys choose, when shortcuts are on.
    await u.keyboard("13");
    expect(screen.getByRole("checkbox", { name: /Letters/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Maps/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Photographs/ })).not.toBeChecked();

    await u.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("radio", { name: /Family history/ })).toBeChecked();
    await u.click(screen.getByRole("button", { name: "Next" }));
    await u.click(screen.getByRole("button", { name: "Next" }));
    expect(form).toHaveTextContent("Question 3 of 3");
    expect(screen.getByRole("group", { name: "Anything else? (optional)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();

    // It is a real form: every answer travels in its FormData, whichever question is showing.
    await u.type(screen.getByRole("textbox", { name: /Anything else/ }), "1957");
    const data = new FormData(form);
    expect(data.get("purpose")).toBe("family");
    expect(data.getAll("kinds")).toEqual(["letters", "maps"]);
    expect(data.get("notes")).toBe("1957");

    await u.click(screen.getByRole("button", { name: "Send request" }));
    expect(onComplete).toHaveBeenCalledWith({ purpose: "family", kinds: ["letters", "maps"], notes: "1957" });
  });

  it("Questionnaire lets an optional question be skipped and speaks the reader's language", async () => {
    const u = user();
    const onComplete = vi.fn();
    render(
      <LocaleProvider locale="id-ID" messages={messagesId}>
        <Questionnaire label="Permintaan kunjungan" questions={questions.slice(2)} onComplete={onComplete} />
      </LocaleProvider>,
    );
    expect(screen.getByRole("form")).toHaveTextContent("Pertanyaan 1 dari 1");
    await u.click(screen.getByRole("button", { name: "Lewati" }));
    expect(onComplete).toHaveBeenCalledWith({});
  });

  it("MapBubbles sizes circles by area and makes them buttons when they can be pressed", async () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
    const onBubbleClick = vi.fn();
    const bubbles = [
      { position: [106.8, -6.2] as [number, number], value: 25, label: "Jakarta: 25 records" },
      { position: [119.4, -5.1] as [number, number], value: 100, label: "Makassar: 100 records" },
      { position: [98.7, 3.6] as [number, number], value: 1, label: "Medan: 1 record" },
    ];
    const { rerender } = render(
      <Map label="Records by place" defaultCenter={[110, -3]} defaultZoom={4}>
        <MapBubbles bubbles={bubbles} maxRadius={20} showValues onBubbleClick={onBubbleClick} />
      </Map>,
    );
    // Drawn largest first, so small circles end up on top and stay reachable.
    const buttons = screen.getAllByRole("button", { name: /records?$/ });
    expect(buttons.map((b) => b.getAttribute("aria-label"))).toEqual(["Makassar: 100 records", "Jakarta: 25 records", "Medan: 1 record"]);
    const dot = (b: HTMLElement) => b.querySelector<HTMLElement>(".lg-map__bubble-dot")!;
    // A quarter of the value is half the radius: people compare circles by area.
    expect(dot(buttons[0]!).style.width).toBe("40px");
    expect(dot(buttons[1]!).style.width).toBe("20px");
    expect(dot(buttons[2]!).style.width).toBe("8px");
    // However small it is drawn, a circle you can press answers on 24px.
    expect(buttons[2]!.style.width).toBe("24px");
    expect(dot(buttons[0]!)).toHaveTextContent("100");
    expect(dot(buttons[2]!)).toBeEmptyDOMElement();
    await user().click(buttons[1]!);
    expect(onBubbleClick).toHaveBeenCalledWith(bubbles[0], 0);

    rerender(
      <Map label="Records by place" defaultCenter={[110, -3]} defaultZoom={4}>
        <MapBubbles bubbles={bubbles} />
      </Map>,
    );
    expect(screen.queryByRole("button", { name: /records?$/ })).toBeNull();
    expect(document.querySelectorAll('.lg-map__bubble[aria-hidden="true"]')).toHaveLength(3);
  });
});

describe("accessibility (axe, structure only: contrast is checked in a real browser)", () => {
  it("has no violations in a representative screen", async () => {
    const { container } = render(
      <main>
        <h1>Catalogue</h1>
        <Form onSubmit={() => {}}>
          <Field label="Name" required hint="As on your card."><Input name="name" /></Field>
          <Field label="City"><Select name="city" options={[{ value: "jkt", label: "Jakarta" }]} placeholder="Choose" /></Field>
          <Field label="Visit"><DatePicker /></Field>
          <RadioGroup label="Delivery" name="delivery" options={[{ value: "post", label: "By post" }]} />
          <Checkbox label="Remember me" />
          <Rating label="Rate this" />
          <Button type="submit">Send</Button>
        </Form>
        <Tabs defaultValue="a"><TabList label="Sections"><Tab value="a">About</Tab></TabList><TabPanel value="a">One</TabPanel></Tabs>
        <Accordion titleLevel={2}><AccordionItem value="a" title="Question">Answer</AccordionItem></Accordion>
        <Pagination page={2} pageCount={5} />
        <Tree label="Collections" items={[{ id: "a", label: "Press", children: [{ id: "b", label: "Dailies" }] }]} defaultExpanded={["a"]} />
        <DataTable caption="Records" columns={[{ key: "title", header: "Title", sortable: true }]} rows={[{ title: "Letters" }]} selectable searchable pageSize={5} />
        <BarChart title="Records per year" titleLevel={2} data={[{ year: 1950, n: 12 }]} x="year" series={[{ key: "n", label: "Records" }]} />
        <CodeBlock code="npm install @logosid/ui" language="bash" />
        <MessageList label="Comments">
          <Message name="Sari" time="3 December"><Bubble>Could the date be checked?</Bubble><Attachment name="banner.jpg" kind="image" href="/banner.jpg" /></Message>
          <Message from="me"><Bubble>Corrected to 1956.</Bubble></Message>
        </MessageList>
        <MessageInput label="Add a comment" hint="Enter sends." />
        <Trace label="Import steps"><TraceStep title="Uploaded" /><TraceStep title="Matching" status="running">Detail</TraceStep></Trace>
        <Questionnaire label="Visit request" questions={[{ id: "purpose", title: "What brings you here?", type: "single", options: [{ value: "research", label: "Research" }] }]} />
      </main>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });
});
