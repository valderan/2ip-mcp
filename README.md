# 2ip MCP Server

[README in Russian / Читать на русском](README_ru.md)

A lightweight Model Context Protocol (MCP) server that fetches your public IP address and network information from multiple reliable sources with automatic fallback.

## Why This MCP?

When working with AI assistants like Claude, you may need to quickly check your public IP address, location, ISP, or other network details. This MCP server provides that information directly within your conversation, without needing to open a browser or run separate commands.

### Use Cases

- **Network Debugging**: Quickly verify your current public IP and ISP
- **VPN/Proxy Verification**: Check if your traffic is routing through expected locations
- **Remote Work**: Confirm your network setup when troubleshooting connectivity issues
- **Development**: Get network info without leaving your AI assistant

## What Information It Provides

- **IP Address**: Your public IPv4/IPv6 address
- **Location**: City and country based on IP geolocation
- **Region/Country**: Detailed geographical information
- **ISP/Organization**: Your Internet Service Provider
- **Timezone**: Current timezone
- **Coordinates**: Latitude and longitude (when available)

## Environment Variables

### `DATA`

Controls what data to return:

- `ALL` (default) - Returns full IP information (IP, location, ISP, timezone, etc.)
- `IP` - Returns only the IP address (faster, uses checkip.amazonaws.com)

### `SOURCE`

Sets the preferred data source (default: `ifconfig.co`). If unavailable, automatically falls back to other sources.

Available sources:

1. `ifconfig.co` - Full info (default)
2. `ipinfo.io` - Full info (fallback)
3. `checkip.amazonaws.com` - IP only (last resort)

## Installation

### Using npx (Recommended)

No installation required - run directly with npx:

```bash
npx github:valderan/2ip-mcp
```

### Install from GitHub

```bash
npm install github:valderan/2ip-mcp
```

Or add to your `package.json`:

```json
{
  "dependencies": {
    "2ip-mcp": "github:valderan/2ip-mcp"
  }
}
```

### Global Installation

```bash
npm install -g github:valderan/2ip-mcp
2ip-mcp
```

### From Source

```bash
git clone https://github.com/valderan/2ip-mcp.git
cd 2ip-mcp
npm install
npm run build
npm start
```

## Configuration

### Claude Desktop

Add to your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

**Linux**: `~/.config/Claude/claude_desktop_config.json`

#### Option 1: Using npx (from GitHub)

Basic configuration:

```json
{
  "mcpServers": {
    "2ip": {
      "command": "npx",
      "args": ["-y", "github:valderan/2ip-mcp"]
    }
  }
}
```

With environment variables:

```json
{
  "mcpServers": {
    "2ip": {
      "command": "npx",
      "args": ["-y", "github:valderan/2ip-mcp"],
      "env": {
        "DATA": "ALL",
        "SOURCE": "ifconfig.co"
      }
    }
  }
}
```

#### Option 2: Using installed package locally

```json
{
  "mcpServers": {
    "2ip": {
      "command": "node",
      "args": ["/path/to/node_modules/2ip-mcp/dist/server.js"]
    }
  }
}
```

#### Option 3: Clone and run locally

First clone and build:

```bash
git clone https://github.com/valderan/2ip-mcp.git
cd 2ip-mcp
npm install
npm run build
```

Then add to config:

```json
{
  "mcpServers": {
    "2ip": {
      "command": "node",
      "args": ["/path/to/2ip-mcp/dist/server.js"]
    }
  }
}
```

After updating the config, restart Claude Desktop.

### Other MCP Clients

This server follows the standard MCP protocol and should work with any MCP-compatible client. Use the command `npx 2ip-mcp` or `node dist/server.js` as the server executable.

## Available Tools

### `get_ip_info`

Returns your IP address and network information as formatted text.

**Example output (DATA=ALL):**

```
IP Address: 203.0.113.42
Location: Amsterdam, Netherlands
City: Amsterdam
Region: North Holland
Country: The Netherlands
ISP: TimeWeb Ltd.
Timezone: Europe/Amsterdam
Coordinates: 52.3759, 4.8975
Source: ifconfig.co
```

**Example output (DATA=IP):**

```
203.0.113.42
```

### `get_ip_json`

Returns the same information as structured JSON for programmatic use.

**Example output (DATA=ALL):**

```json
{
  "ip": "203.0.113.42",
  "city": "Amsterdam",
  "region": "North Holland",
  "country": "The Netherlands",
  "countryCode": "NL",
  "location": "Amsterdam, The Netherlands",
  "isp": "TimeWeb Ltd.",
  "timezone": "Europe/Amsterdam",
  "lat": 52.3759,
  "lon": 4.8975,
  "source": "ifconfig.co"
}
```

**Example output (DATA=IP):**

```json
{
  "ip": "203.0.113.42",
  "source": "checkip.amazonaws.com"
}
```

## Usage Examples

Once configured, you can ask Claude:

- "What's my current IP address?"
- "Check my network information"
- "Am I connected through a VPN? Check my location."
- "What ISP am I using right now?"

## Technical Details

- **No external dependencies** for HTTP requests - uses native Node.js fetch
- **Automatic fallback** between multiple IP services for reliability
- **5 second timeout** per service to ensure fast responses
- **Compatible with Node.js 18+** (native fetch support)
- **Configurable via environment variables** - DATA and SOURCE options

## Requirements

- Node.js 18.0.0 or higher
- Internet connection

## Repository

[https://github.com/valderan/2ip-mcp](https://github.com/valderan/2ip-mcp)

## Development

```bash
# Clone repository
git clone https://github.com/valderan/2ip-mcp.git
cd 2ip-mcp

# Install dependencies
npm install

# Build TypeScript
npm run build

# Run locally
npm start

# Development mode (build + run)
npm run dev
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
