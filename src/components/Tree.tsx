import * as React from "react";
import { cssEscape, cx, flag, useControllable } from "../utils";
import { useTypeahead } from "../hooks";
import { IconChevronRight } from "./icons";

export interface TreeNode {
  /** Unique among all nodes. */
  id: string;
  /** The node's text. */
  label: string;
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** A count or tag at the trailing edge. */
  badge?: React.ReactNode;
  /** Makes the row a link. */
  href?: string;
  /** The node is shown but cannot be chosen. */
  disabled?: boolean;
  /** Nested nodes. A node with children can be opened and closed. */
  children?: TreeNode[];
}

export interface TreeProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "onSelect" | "defaultValue"> {
  /** Accessible name, e.g. "Collections". */
  label: string;
  /** The top-level nodes. */
  items: TreeNode[];
  /** Ids of the open branches. */
  expanded?: string[];
  /** Ids of the branches open to begin with. */
  defaultExpanded?: string[];
  /** Called with the ids of the open branches when one opens or closes. */
  onExpandedChange?: (ids: string[]) => void;
  /** Id of the selected node (controlled). */
  selected?: string | null;
  /** Id of the node selected to begin with. */
  defaultSelected?: string | null;
  /** Called with the node's id and the node when one is chosen. */
  onSelectedChange?: (id: string, node: TreeNode) => void;
}

type Flat = { node: TreeNode; level: number; parent: string | null };

/**
 * A hierarchy that opens and closes: collections and their series, a table of
 * contents, a folder structure (WAI-ARIA tree view). One tab stop; arrow keys
 * move and open or close branches, typing jumps to a matching row.
 */
export function Tree({ label, items, expanded, defaultExpanded = [], onExpandedChange, selected, defaultSelected = null, onSelectedChange, className, ...rest }: TreeProps) {
  const [open, setOpen] = useControllable(expanded, defaultExpanded, onExpandedChange);
  const [current, setCurrent] = useControllable<string | null>(selected, defaultSelected, undefined);
  const [tabStop, setTabStop] = React.useState<string | null>(null);
  const root = React.useRef<HTMLUListElement>(null);

  const visible: Flat[] = [];
  const walk = (nodes: TreeNode[], level: number, parent: string | null) => {
    for (const node of nodes) {
      visible.push({ node, level, parent });
      if (node.children?.length && open.includes(node.id)) walk(node.children, level + 1, node.id);
    }
  };
  walk(items, 1, null);
  const stop = visible.some((v) => v.node.id === tabStop) ? tabStop : visible.some((v) => v.node.id === current) ? current : visible[0]?.node.id ?? null;

  const focus = (id: string | null | undefined) => {
    if (id == null) return;
    setTabStop(id);
    root.current?.querySelector<HTMLElement>(`[data-id="${cssEscape(id)}"]`)?.focus();
  };
  const toggle = (id: string, to?: boolean) => {
    const on = to ?? !open.includes(id);
    setOpen(on ? [...open, id] : open.filter((o) => o !== id));
  };
  const choose = (node: TreeNode) => {
    if (node.disabled) return;
    setCurrent(node.id);
    onSelectedChange?.(node.id, node);
  };
  const typeahead = useTypeahead((text) => {
    const at = visible.findIndex((v) => v.node.id === stop);
    const order = [...visible.slice(at + 1), ...visible.slice(0, at + 1)];
    focus(order.find((v) => v.node.label.toLowerCase().startsWith(text))?.node.id);
  });

  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    rest.onKeyDown?.(e);
    const at = visible.findIndex((v) => v.node.id === stop);
    const item = visible[at];
    if (!item) return;
    const { node } = item;
    const branch = !!node.children?.length;
    const isOpen = open.includes(node.id);
    let handled = true;
    if (e.key === "ArrowDown") focus(visible[at + 1]?.node.id);
    else if (e.key === "ArrowUp") focus(visible[at - 1]?.node.id);
    else if (e.key === "Home") focus(visible[0]?.node.id);
    else if (e.key === "End") focus(visible[visible.length - 1]?.node.id);
    else if (e.key === "ArrowRight") {
      if (branch && !isOpen) toggle(node.id, true);
      else if (branch) focus(visible[at + 1]?.node.id);
    } else if (e.key === "ArrowLeft") {
      if (branch && isOpen) toggle(node.id, false);
      else focus(item.parent);
    } else if (e.key === "Enter" || e.key === " ") {
      if (node.href && !node.disabled) root.current?.querySelector<HTMLElement>(`[data-id="${cssEscape(node.id)}"] > .lg-tree__row`)?.click();
      else {
        choose(node);
        if (branch) toggle(node.id);
      }
    } else handled = typeahead(e);
    if (handled) e.preventDefault();
  };

  const render = (nodes: TreeNode[], level: number): React.ReactNode =>
    nodes.map((node, i) => {
      const branch = !!node.children?.length;
      const isOpen = branch && open.includes(node.id);
      const inner = (
        <>
          <span className="lg-tree__toggle" aria-hidden="true">
            {branch && <IconChevronRight size={14} />}
          </span>
          {node.icon && <span className="lg-tree__icon">{node.icon}</span>}
          <span className="lg-tree__label">{node.label}</span>
          {node.badge != null && <span className="lg-tree__badge">{node.badge}</span>}
        </>
      );
      const onRow = (e: React.MouseEvent) => {
        if (node.disabled) return e.preventDefault();
        setTabStop(node.id);
        choose(node);
        if (branch && !node.href) toggle(node.id);
      };
      return (
        <li
          key={node.id}
          role="treeitem"
          data-id={node.id}
          tabIndex={node.id === stop ? 0 : -1}
          aria-level={level}
          aria-posinset={i + 1}
          aria-setsize={nodes.length}
          aria-expanded={branch ? isOpen : undefined}
          aria-selected={current === node.id}
          aria-disabled={node.disabled || undefined}
          className="lg-tree__item"
          onFocus={(e) => e.target === e.currentTarget && setTabStop(node.id)}
        >
          {node.href && !node.disabled ? (
            <a href={node.href} tabIndex={-1} className="lg-tree__row" style={{ "--lg-tree-level": level } as React.CSSProperties} onClick={onRow}>
              {inner}
            </a>
          ) : (
            <div className="lg-tree__row" style={{ "--lg-tree-level": level } as React.CSSProperties} onClick={onRow}>
              {inner}
            </div>
          )}
          {branch && isOpen && <ul role="group">{render(node.children!, level + 1)}</ul>}
        </li>
      );
    });

  return (
    <ul ref={root} role="tree" aria-label={label} className={cx("lg-tree", className)} data-empty={flag(!items.length)} {...rest} onKeyDown={onKeyDown}>
      {render(items, 1)}
    </ul>
  );
}
