# Unit Tools

A small MCP server that converts units. It has one tool, `convert`, and needs nothing but Node.js.

| Kind | Units |
|---|---|
| Length | mm, cm, m, km, in, ft, yd, mi |
| Weight | mg, g, kg, t, oz, lb, st |
| Temperature | C, F, K |

## Use it

Download `unit-tools-mcp.mcpb` from the releases page and open it in a client that supports MCP bundles. Or run it from a copy of
this repository:

```json
{ "mcpServers": { "unit-tools": { "command": "node", "args": ["/path/to/unit-tools-mcp/server/index.js"] } } }
```

Then ask for something like "how many miles is 10 km".

## Check it

```
node test.js
```
