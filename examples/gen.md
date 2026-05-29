```mermaid
flowchart TB
    openCheckout[Open checkout]
    enterAddress[Enter address]
    submitOrder[Submit order]
    showConfirmation[Show confirmation]
    receiveOrder[Receive order]
    validateCart[Validate cart]
    chargePayment[Charge payment]
    paymentApproved[Payment approved?]
    rejectOrder[Reject order]
    reserveInventory[Reserve inventory]
    createShipment[Create shipment]
    sendInvoice[Send invoice]
    notifyCustomer[Notify customer]
    closeOrder[Close order]

    
    subgraph checkoutUi [Checkout UI]
        direction TB
    
        openCheckout --> enterAddress
        enterAddress --> submitOrder
        submitOrder --> showConfirmation
    end
    
    
    subgraph orderService [Order Service]
        direction TB
    
        receiveOrder --> validateCart
        validateCart --> chargePayment
        chargePayment --> paymentApproved
        paymentApproved --> rejectOrder
    end
    
    
    subgraph fulfillment [Fulfillment]
        direction TB
    
        reserveInventory --> createShipment
        reserveInventory --> sendInvoice
        createShipment --> notifyCustomer
        sendInvoice --> notifyCustomer
        notifyCustomer --> closeOrder
    end
    
    submitOrder --> receiveOrder
    paymentApproved --> reserveInventory
    rejectOrder --> notifyCustomer
    closeOrder --> showConfirmation
```
