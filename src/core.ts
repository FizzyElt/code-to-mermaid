import type { Node, Subgraph, Connection, Flowchart } from "type";

function makeNode(id: string, options?: { name?: string }): Node {
    return {
        kind: "node",
        id,
        name: options?.name || id,
    };
}

function connect(s: Node | Subgraph, t: Node | Subgraph): Connection {
    return {
        kind: "connection",
        source: s,
        target: t,
    };
}

function subgraph(
    id: string,
    options: { name?: string; items: Array<Subgraph | Connection>; direction?: "LR" | "TB" },
): Subgraph {
    return {
        kind: "subgraph",
        id,
        name: options.name || id,
        direction: options.direction || "LR",
        items: options.items,
    };
}

function flowchart(options: {
    direction?: "LR" | "TB";
    items: Array<Connection | Subgraph>;
}): Flowchart {
    return {
        kind: "flowchart",
        direction: options.direction || "LR",
        items: options.items,
    };
}

function groupAllVariables(root: Array<Subgraph | Connection>) {
    const vMap = new Map<string, Node>();

    function helper(root: Array<Subgraph | Connection | Node>) {
        for (const def of root) {
            if (def.kind === "connection") {
                if (def.source.kind === "subgraph") {
                    helper(def.source.items);
                } else {
                    vMap.set(def.source.id, def.source);
                }

                if (def.target.kind === "subgraph") {
                    helper(def.target.items);
                } else {
                    vMap.set(def.target.id, def.target);
                }
            } else if (def.kind === "subgraph") {
                helper(def.items);
            } else {
                vMap.set(def.id, def);
            }
        }
    }

    helper(root);

    return vMap;
}

function resolveNode(node: Node, padding = "") {
    return [`${padding}${node.id}`];
}

function resolveConnection(connection: Connection, defined: Set<string>, padding = ""): string[] {
    const sections = [];

    if (connection.source.kind === "subgraph" && !defined.has(connection.source.id)) {
        sections.push(...resolveSubGraph(connection.source, defined, padding));
    }

    if (connection.target.kind === "subgraph" && !defined.has(connection.target.id)) {
        sections.push(...resolveSubGraph(connection.target, defined, padding));
    }

    sections.push(`${padding}${connection.source.id} --> ${connection.target.id}`);

    return sections;
}

function resolveSubGraph(subgraph: Subgraph, defined: Set<string>, padding = ""): string[] {
    defined.add(subgraph.id);
    return [
        "",
        `subgraph ${subgraph.id} [${subgraph.name || subgraph.id}]`,
        `${padding}direction ${subgraph.direction}`,
        "",
        // oxlint-disable-next-line no-use-before-define
        ...resolveGraph(subgraph.items, defined, padding),
        "end",
        "",
    ].map((line) => padding + line);
}

function resolveGraph(
    items: (Connection | Subgraph | Node)[],
    defined: Set<string>,
    padding = "",
): string[] {
    const sections = [];

    for (const item of items) {
        if (item.kind === "subgraph" && defined.has(item.id)) {
            continue;
        }

        if (item.kind === "connection") {
            sections.push(...resolveConnection(item, defined, padding));
        } else if (item.kind === "subgraph") {
            sections.push(...resolveSubGraph(item, defined, padding));
        } else {
            sections.push(...resolveNode(item, padding));
        }
    }

    return sections;
}

function resultFlowChart(chart: Flowchart) {
    const vMap = groupAllVariables(chart.items);

    const variables = [...vMap.values()].map(({ id, name }) => `    ${id}[${name}]`).join("\n");

    const graph = resolveGraph(chart.items, new Set(), "    ").join("\n");
    return [`flowchart ${chart.direction}`, variables, "", graph].join("\n");
}

function wrapMermaidBlock(content: string) {
    return `\`\`\`mermaid\n${content}\n\`\`\``;
}

export { resultFlowChart, wrapMermaidBlock, flowchart, makeNode, connect, subgraph };
