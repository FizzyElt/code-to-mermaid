type Node = Readonly<{
    kind: "node";
    id: string;
    name?: string;
}>;

type Connection = Readonly<{
    kind: "connection";
    source: Node | Subgraph;
    target: Node | Subgraph;
}>;

type Subgraph = Readonly<{
    kind: "subgraph";
    id: string;
    name: string;
    direction: "LR" | "TB";
    items: Array<Subgraph | Connection | Node>;
}>;

type Flowchart = Readonly<{
    kind: "flowchart";
    direction: "LR" | "TB";

    items: Array<Connection | Subgraph>;
}>;

export type { Node, Connection, Subgraph, Flowchart };
