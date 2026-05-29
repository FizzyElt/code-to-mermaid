# code-to-mermaid

用 TypeScript 物件描述流程，再輸出成 Mermaid flowchart 語法的小型 builder library。

這個 library 適合把程式裡的流程、服務互動、狀態轉換或文件範例，以可組合的方式產生成 Mermaid 圖表。你可以先建立 node（節點）、connection（連線）、subgraph（子圖），最後輸出 Mermaid 文字或包成 Markdown code block。

## 功能

- 使用 TypeScript builder 建立 Mermaid flowchart
- 支援 node 顯示名稱
- 支援 subgraph 分組與方向設定
- 支援 flowchart 全域方向設定
- 自動收集圖中用到的節點並輸出節點宣告
- 可輸出純 Mermaid 內容，也可包成 Markdown 的 `mermaid` code block

## 安裝

目前此專案仍是原始碼形式的 library。若在同一個 workspace 內使用，可以直接從 package path 匯入：

```ts
import {
    connect,
    flowchart,
    makeNode,
    resultFlowChart,
    subgraph,
    wrapMermaidBlock,
} from "code-to-mermaid/core";
```

## 快速範例

```ts
import {
    connect,
    flowchart,
    makeNode,
    resultFlowChart,
    subgraph,
    wrapMermaidBlock,
} from "code-to-mermaid/core";

const openCheckout = makeNode("openCheckout", { name: "Open checkout" });
const enterAddress = makeNode("enterAddress", { name: "Enter address" });
const submitOrder = makeNode("submitOrder", { name: "Submit order" });
const receiveOrder = makeNode("receiveOrder", { name: "Receive order" });

const checkoutUi = subgraph("checkoutUi", {
    name: "Checkout UI",
    direction: "TB",
    items: [
        connect(openCheckout, enterAddress),
        connect(enterAddress, submitOrder),
    ],
});

const orderService = subgraph("orderService", {
    name: "Order Service",
    direction: "TB",
    items: [connect(submitOrder, receiveOrder)],
});

const chart = flowchart({
    direction: "TB",
    items: [
        checkoutUi,
        orderService,
        connect(submitOrder, receiveOrder),
    ],
});

const mermaid = resultFlowChart(chart);
const markdown = wrapMermaidBlock(mermaid);

console.log(markdown);
```

輸出：

````md
```mermaid
flowchart TB
    openCheckout[Open checkout]
    enterAddress[Enter address]
    submitOrder[Submit order]
    receiveOrder[Receive order]

    
    subgraph checkoutUi [Checkout UI]
        direction TB
    
        openCheckout --> enterAddress
        enterAddress --> submitOrder
    end
    
    
    subgraph orderService [Order Service]
        direction TB
    
        submitOrder --> receiveOrder
    end
    
    submitOrder --> receiveOrder
```
````

## API

### `makeNode(id, options?)`

建立流程圖節點。

```ts
const submitOrder = makeNode("submitOrder", {
    name: "Submit order",
});
```

參數：

- `id`: Mermaid 中使用的節點識別值
- `options.name`: 顯示在圖上的節點名稱，未提供時會使用 `id`

### `connect(source, target)`

建立兩個 node 或 subgraph 之間的連線。

```ts
connect(submitOrder, receiveOrder);
```

輸出方向會是：

```text
submitOrder --> receiveOrder
```

### `subgraph(id, options)`

建立 Mermaid subgraph。

```ts
const checkoutUi = subgraph("checkoutUi", {
    name: "Checkout UI",
    direction: "TB",
    items: [
        connect(openCheckout, enterAddress),
        connect(enterAddress, submitOrder),
    ],
});
```

參數：

- `id`: subgraph 識別值
- `options.name`: subgraph 顯示名稱，未提供時會使用 `id`
- `options.direction`: subgraph 內部方向，支援 `"LR"` 與 `"TB"`，預設為 `"LR"`
- `options.items`: subgraph 內的 connections 或 nested subgraphs

### `flowchart(options)`

建立最外層 flowchart。

```ts
const chart = flowchart({
    direction: "TB",
    items: [checkoutUi, orderService],
});
```

參數：

- `options.direction`: flowchart 方向，支援 `"LR"` 與 `"TB"`，預設為 `"LR"`
- `options.items`: flowchart 內的 connections 或 subgraphs

### `resultFlowChart(chart)`

把 `Flowchart` 物件轉成 Mermaid flowchart 內容。

```ts
const mermaid = resultFlowChart(chart);
```

### `wrapMermaidBlock(content)`

把 Mermaid 內容包成 Markdown code block。

```ts
const markdown = wrapMermaidBlock(resultFlowChart(chart));
```

## Mermaid 方向

目前支援兩種方向：

- `"LR"`: left to right，從左到右
- `"TB"`: top to bottom，從上到下

## 範例

完整範例可參考：

- `examples/examples.ts`
- `examples/gen.md`
