type Node = {
    kind: "node";
    id: string;
    name?: string;
};

type Connection = {
    kind: "connection";
    source: Node | Subgraph;
    target: Node | Subgraph;
};

type Subgraph = {
    kind: "subgraph";
    id: string;
    name: string;
    direction: "LR" | "TB";
    content: Array<Subgraph | Connection>;
};

type Flowchart = {
    kind: "flowchart";
    direction: "LR" | "TB";

    content: Array<Connection | Subgraph>;
};

export type { Node, Connection, Subgraph, Flowchart };
