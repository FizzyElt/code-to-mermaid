```mermaid
flowchart TB
    A[hello]
    B[hello B]
    F[hello F]
    G[hello G]
    C[hello C]
    D[hello D]
    E[hello E]

    A --> B
    
    subgraph sub2 [sub2]
        direction LR
    
        F --> G
    end
    
    B --> C
    
    subgraph sub [sub]
        direction LR
    
        B --> C
        D --> E
    end
    
    sub --> A
    D --> sub2
```
