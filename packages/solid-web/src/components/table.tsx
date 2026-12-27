import { Table } from "@pureform/solid-web/table";
import type { JSX } from "@solidjs/web";
import {
    createContext,
    createUniqueId,
    Match,
    Show,
    Switch,
    useContext,
    type Component,
} from "solid-js";

type TableSection = "header" | "body" | "footer" | undefined;

const TableSectionContext = createContext<TableSection>(undefined);

export interface TableFactoryOptions {
    readonly stripedTables?: boolean | undefined;
}

/**
 * Table MDX components (`table`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td`)
 * backed by pureform's `Table` compound parts.
 */
export function createTableComponents(
    options: TableFactoryOptions = {},
): Record<string, Component<any>> {
    const striped = options.stripedTables ?? false;

    const TableRoot: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => (
        <div
            data-pf-mdx-table-wrapper=""
            style={{
                "overflow-x": "auto",
                margin: "1.25rem 0",
            }}
        >
            <Table.Root
                striped={striped}
                {...props}
                style={{
                    width: "100%",
                    "min-width": "34rem",
                    ...(typeof props.style === "object" && props.style
                        ? (props.style as JSX.CSSProperties)
                        : {}),
                }}
            >
                {props.children}
            </Table.Root>
        </div>
    );

    const TableHead: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => (
        <TableSectionContext value="header">
            <Table.Header {...props}>{props.children}</Table.Header>
        </TableSectionContext>
    );

    const TableBody: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => (
        <TableSectionContext value="body">
            <Table.Body {...props}>{props.children}</Table.Body>
        </TableSectionContext>
    );

    const TableFoot: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => (
        <TableSectionContext value="footer">
            <Table.Footer {...props}>{props.children}</Table.Footer>
        </TableSectionContext>
    );

    const TableRow: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const section = useContext(TableSectionContext);
        const id = createUniqueId();
        return (
            <Switch fallback={<tr {...props}>{props.children}</tr>}>
                <Match when={section === "header"}>
                    <Table.HeaderRow {...props}>
                        {props.children}
                    </Table.HeaderRow>
                </Match>
                <Match when={section === "footer"}>
                    <Table.FooterRow {...props}>
                        {props.children}
                    </Table.FooterRow>
                </Match>
                <Match when={section === "body"}>
                    <Table.Row value={id} {...props}>
                        {props.children}
                    </Table.Row>
                </Match>
            </Switch>
        );
    };

    const TableHeaderCell: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const section = useContext(TableSectionContext);
        return (
            <Show
                when={section}
                fallback={<th {...props}>{props.children}</th>}
            >
                <Table.HeaderCell {...props}>{props.children}</Table.HeaderCell>
            </Show>
        );
    };

    const TableCell: Component<
        Record<string, unknown> & { children?: JSX.Element }
    > = (props) => {
        const section = useContext(TableSectionContext);
        return (
            <Switch fallback={<td {...props}>{props.children}</td>}>
                <Match when={section === "footer"}>
                    <Table.FooterCell {...props}>
                        {props.children}
                    </Table.FooterCell>
                </Match>
                <Match when={Boolean(section)}>
                    <Table.Cell {...props}>{props.children}</Table.Cell>
                </Match>
            </Switch>
        );
    };

    return {
        table: TableRoot,
        thead: TableHead,
        tbody: TableBody,
        tfoot: TableFoot,
        tr: TableRow,
        th: TableHeaderCell,
        td: TableCell,
    };
}
