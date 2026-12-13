# Products API consumer

```mermaid
flowchart LR
    C["Consumer (this project)"] -->|With API key| G[API gateway]
    G -->|Without API key| P["Provider"]
    style C stroke:#8250df,stroke-width:3px
```

The consumer sends an API key in the `Authorization` header when it creates or updates a product. The gateway checks the key and removes the header before forwarding the request.

The [provider](https://github.com/specmatic/provider-behind-api-gateway-sample)’s OpenAPI specification omits this requirement. For consumer tests, Specmatic applies the [consumer overlay](https://github.com/specmatic/specmatic-order-contracts/blob/main/io/specmatic/examples/store/openapi/api_products_v1_consumer_overlay.yaml) so the mock requires the same header as the gateway. [Learn more about overlays](https://docs.specmatic.io/features/overlays).

## Running tests

With Node.js 22 or later installed and Docker running, run these commands from the project root.

```shell
docker pull specmatic/specmatic:latest
```

```shell
npm ci
```

```shell
npm test
```

After the tests finish, open the [HTML stub usage report](build/reports/specmatic/stub/html/index.html) in your local checkout. Specmatic saves it at `build/reports/specmatic/stub/html/index.html`.
