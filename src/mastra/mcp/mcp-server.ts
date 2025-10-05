import { MCPServer } from '@mastra/mcp';

import { weatherTool } from '../tools/weather-tool';

export const mcpServer = new MCPServer({
  id: 'mcp-server',
  name: 'MCP Server Mastra',
  version: '1.0.0',
  tools: { weatherTool },
});
