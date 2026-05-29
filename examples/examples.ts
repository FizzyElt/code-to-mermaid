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
const showConfirmation = makeNode("showConfirmation", { name: "Show confirmation" });

const receiveOrder = makeNode("receiveOrder", { name: "Receive order" });
const validateCart = makeNode("validateCart", { name: "Validate cart" });
const chargePayment = makeNode("chargePayment", { name: "Charge payment" });
const paymentApproved = makeNode("paymentApproved", { name: "Payment approved?" });
const rejectOrder = makeNode("rejectOrder", { name: "Reject order" });

const reserveInventory = makeNode("reserveInventory", { name: "Reserve inventory" });
const createShipment = makeNode("createShipment", { name: "Create shipment" });
const sendInvoice = makeNode("sendInvoice", { name: "Send invoice" });
const notifyCustomer = makeNode("notifyCustomer", { name: "Notify customer" });
const closeOrder = makeNode("closeOrder", { name: "Close order" });

const checkoutUi = subgraph("checkoutUi", {
    name: "Checkout UI",
    direction: "TB",
    items: [
        connect(openCheckout, enterAddress),
        connect(enterAddress, submitOrder),
        connect(submitOrder, showConfirmation),
    ],
});

const orderService = subgraph("orderService", {
    name: "Order Service",
    direction: "TB",
    items: [
        connect(receiveOrder, validateCart),
        connect(validateCart, chargePayment),
        connect(chargePayment, paymentApproved),
        connect(paymentApproved, rejectOrder),
    ],
});

const fulfillment = subgraph("fulfillment", {
    direction: "TB",
    name: "Fulfillment",
    items: [
        connect(reserveInventory, createShipment),
        connect(reserveInventory, sendInvoice),
        connect(createShipment, notifyCustomer),
        connect(sendInvoice, notifyCustomer),
        connect(notifyCustomer, closeOrder),
    ],
});

const orderFlowchart = flowchart({
    direction: "TB",
    items: [
        checkoutUi,
        orderService,
        fulfillment,
        connect(submitOrder, receiveOrder),
        connect(paymentApproved, reserveInventory),
        connect(rejectOrder, notifyCustomer),
        connect(closeOrder, showConfirmation),
    ],
});

const orderFlowchartMermaid = wrapMermaidBlock(resultFlowChart(orderFlowchart));

console.log(orderFlowchartMermaid);

export { orderFlowchart, orderFlowchartMermaid };
