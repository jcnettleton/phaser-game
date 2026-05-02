import { Scene } from 'phaser';
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

export class Game extends Scene {
    private statusText!: Phaser.GameObjects.Text;

    constructor() {
        super('Game');
    }

    create() {
        this.cameras.main.setBackgroundColor('#1a1a1a');
        
        this.statusText = this.add.text(20, 20, '1. Booting Game...', {
            fontFamily: 'Courier', fontSize: '24px', color: '#ffffff'
        });

        this.connectToMCP();
    }

    async connectToMCP() {
        try {
            this.statusText.setText('2. Attempting to connect to MCP Server...');
            
            // Connect to the local Express server
            const transport = new SSEClientTransport(
                new URL("http://localhost:3001/sse")
            );
            
            const mcpClient = new Client(
                { name: "PhaserFrontend", version: "1.0.0" },
                { capabilities: { tools: {} } }
            );

            await mcpClient.connect(transport);
            this.statusText.setText('3. Connected! Pinging tool...');

            // Call the tool we defined in server.ts
            const result = await mcpClient.callTool({
                name: "ping_server",
                arguments: { message: "Hello from CachyOS!" }
            });
            
            if (result && result.content && result.content.length > 0) {
                const responseText = result.content[0].text;
                this.statusText.setText(`4. Success!\n\n${responseText}`);
                this.statusText.setColor('#00ff00');
            }

        } catch (error) {
            console.error("MCP Connection Failed:", error);
            this.statusText.setText('❌ Connection Failed. Is the backend running?');
            this.statusText.setColor('#ff0000');
        }
    }
}