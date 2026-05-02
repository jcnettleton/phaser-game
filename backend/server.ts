import express from 'express';
import cors from 'cors';
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";

const app = express();

// 1. Allow the Phaser game (running on Vite's default port 8080) to connect
app.use(cors({ origin: 'http://localhost:8080' })); 

// 2. Initialize the MCP Server
const server = new McpServer({
    name: "PhaserBackend",
    version: "1.0.0"
});

// 3. Create a simple test tool
server.tool("ping_server",
    "Returns a success message",
    { message: z.string() },
    async ({ message }) => {
        return {
            content: [{ type: "text", text: `Server received: ${message}. MCP is fully operational!` }]
        };
    }
);

let transport: SSEServerTransport;

// 4. Setup the SSE connection route
app.get("/sse", async (req, res) => {
    transport = new SSEServerTransport("/messages", res);
    await server.connect(transport);
    console.log("🟢 Phaser frontend connected via SSE!");
});

// 5. Setup the message receiving route
app.post("/messages", async (req, res) => {
    if (transport) {
        await transport.handlePostMessage(req, res);
    } else {
        res.status(400).send("No active SSE connection");
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 MCP Server running on http://localhost:${PORT}`);
});