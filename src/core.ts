import type { Node, Subgraph, Connection, Flowchart } from "type";

function makeNode(id: string, name?: string): Node {
    return {
        kind: "node",
        id,
        name: name || id,
    };
}

function connect(s: Node | Subgraph, t: Node | Subgraph): Connection {
    return {
        kind: "connection",
        source: s,
        target: t,
    };
}

function subgraph(items: Array<Subgraph | Connection>, id: string): Subgraph {
    return {
        kind: "subgraph",
        id,
        name: "",
        direction: "LR",
        content: items,
    };
}

const node = makeNode("A", "hello");

const node2 = makeNode("B", "hello B");

const node3 = makeNode("C", "hello C");

const node4 = makeNode("D", "hello D");

const node5 = makeNode("E", "hello E");
const node6 = makeNode("F", "hello F");
const node7 = makeNode("G", "hello G");

const subG = subgraph([connect(node2, node3), connect(node4, node5)], "sub");
const subG2 = subgraph([connect(node6, node7)], "sub2");

const flowchart: Flowchart = {
    kind: "flowchart",
    direction: "TB",

    content: [
        connect(node, node2),
        subG2,
        connect(node2, node3),
        connect(subG, node),
        connect(node4, subG2),
    ],
};

function groupAllVariables(root: Array<Subgraph | Connection>) {
    const vMap = new Map<string, Node>();

    function helper(root: Array<Subgraph | Connection>) {
        for (const def of root) {
            if (def.kind === "connection") {
                if (def.source.kind === "subgraph") {
                    helper(def.source.content);
                } else {
                    vMap.set(def.source.id, def.source);
                }

                if (def.target.kind === "subgraph") {
                    helper(def.target.content);
                } else {
                    vMap.set(def.target.id, def.target);
                }
            }

            if (def.kind === "subgraph") {
                helper(def.content);
            }
        }
    }

    helper(root);

    return vMap;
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
        ...resolveGraph(subgraph.content, defined, padding),
        "end",
        "",
    ].map((line) => padding + line);
}

function resolveGraph(
    items: (Connection | Subgraph)[],
    defined: Set<string>,
    padding = "",
): string[] {
    const sections = [];

    for (const item of items) {
        if (item.kind === "subgraph" && defined.has(item.id)) {
            continue;
        }

        const lines =
            item.kind === "connection"
                ? resolveConnection(item, defined, padding)
                : resolveSubGraph(item, defined, padding);

        sections.push(...lines);
    }

    return sections;
}

function resultFlowChart(chart: Flowchart) {
    const vMap = groupAllVariables(chart.content);

    const variables = [...vMap.values()].map(({ id, name }) => `    ${id}[${name}]`).join("\n");

    const graph = resolveGraph(chart.content, new Set(), "    ").join("\n");
    return [`flowchart ${chart.direction}`, variables, "", graph].join("\n");
}

function wrapMermaidBlock(content: string) {
    return `\`\`\`mermaid\n${content}\n\`\`\``;
}

console.log(wrapMermaidBlock(resultFlowChart(flowchart)));

export {};
