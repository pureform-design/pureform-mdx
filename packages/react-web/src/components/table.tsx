"use client";

import { Table } from "@pureform/react-web/table";
import {
    createContext,
    use,
    useId,
    type ComponentType,
    type ReactNode,
} from "react";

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
): Record<string, ComponentType<any>> {
    const striped = options.stripedTables ?? false;

    function TableRoot({
        children,
        ...rest
    }: {
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        return (
            <div
                data-pf-mdx-table-wrapper=""
                style={{ overflowX: "auto", margin: "1.25rem 0" }}
            >
                <Table.Root
                    striped={striped}
                    {...rest}
                    style={{
                        width: "100%",
                        minWidth: "34rem",
                        ...(typeof rest.style === "object" && rest.style
                            ? (rest.style as Record<string, unknown>)
                            : {}),
                    }}
                >
                    {children}
                </Table.Root>
            </div>
        );
    }

    function TableHead({
        children,
        ...rest
    }: {
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        return (
            <TableSectionContext value="header">
                <Table.Header {...rest}>{children}</Table.Header>
            </TableSectionContext>
        );
    }

    function TableBody({
        children,
        ...rest
    }: {
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        return (
            <TableSectionContext value="body">
                <Table.Body {...rest}>{children}</Table.Body>
            </TableSectionContext>
        );
    }

    function TableFoot({
        children,
        ...rest
    }: {
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        return (
            <TableSectionContext value="footer">
                <Table.Footer {...rest}>{children}</Table.Footer>
            </TableSectionContext>
        );
    }

    function TableRow({
        children,
        ...rest
    }: {
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const section = use(TableSectionContext);
        const id = useId();
        if (section === "header") {
            return <Table.HeaderRow {...rest}>{children}</Table.HeaderRow>;
        }
        if (section === "footer") {
            return <Table.FooterRow {...rest}>{children}</Table.FooterRow>;
        }
        if (section === "body") {
            return (
                <Table.Row value={id} {...rest}>
                    {children}
                </Table.Row>
            );
        }
        return <tr {...rest}>{children}</tr>;
    }

    function TableHeaderCell({
        children,
        ...rest
    }: {
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const section = use(TableSectionContext);
        if (!section) {
            return <th {...rest}>{children}</th>;
        }
        return <Table.HeaderCell {...rest}>{children}</Table.HeaderCell>;
    }

    function TableCell({
        children,
        ...rest
    }: {
        children?: ReactNode;
        [key: string]: unknown;
    }) {
        const section = use(TableSectionContext);
        if (section === "footer") {
            return <Table.FooterCell {...rest}>{children}</Table.FooterCell>;
        }
        if (section) {
            return <Table.Cell {...rest}>{children}</Table.Cell>;
        }
        return <td {...rest}>{children}</td>;
    }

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
