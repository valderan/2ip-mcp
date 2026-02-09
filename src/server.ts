#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

type DataType = "IP" | "ALL";
type SourceType = "ifconfig.co" | "ipinfo.io" | "checkip.amazonaws.com";

const DATA: DataType = (process.env.DATA as DataType) || "ALL";
const SOURCE: SourceType = (process.env.SOURCE as SourceType) || "ifconfig.co";

const server = new McpServer({
  name: "2ip-mcp",
  version: "1.0.0",
});

interface IPInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  countryCode?: string;
  location?: string;
  isp?: string;
  org?: string;
  timezone?: string;
  lat?: number;
  lon?: number;
}

const SOURCES: Record<SourceType, () => Promise<IPInfo | null>> = {
  "ifconfig.co": fetchFromIfconfigCo,
  "ipinfo.io": fetchFromIpinfoIo,
  "checkip.amazonaws.com": fetchFromCheckip,
};

const SOURCE_PRIORITY: SourceType[] = ["ifconfig.co", "ipinfo.io", "checkip.amazonaws.com"];

async function fetchFromIfconfigCo(): Promise<IPInfo | null> {
  try {
    const response = await fetch("https://ifconfig.co/json", {
      headers: { "User-Agent": "curl/8.5.0" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return {
      ip: data.ip,
      city: data.city,
      region: data.region_name,
      country: data.country,
      countryCode: data.country_iso,
      location: data.city && data.country ? `${data.city}, ${data.country}` : data.country,
      isp: data.asn_org,
      org: data.asn,
      timezone: data.time_zone,
      lat: data.latitude,
      lon: data.longitude,
    };
  } catch {
    return null;
  }
}

async function fetchFromIpinfoIo(): Promise<IPInfo | null> {
  try {
    const response = await fetch("https://ipinfo.io/json", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return {
      ip: data.ip,
      city: data.city,
      region: data.region,
      country: data.country,
      location: data.city && data.country ? `${data.city}, ${data.country}` : data.country,
      isp: data.org,
      timezone: data.timezone,
      lat: data.loc ? parseFloat(data.loc.split(",")[0]) : undefined,
      lon: data.loc ? parseFloat(data.loc.split(",")[1]) : undefined,
    };
  } catch {
    return null;
  }
}

async function fetchFromCheckip(): Promise<IPInfo | null> {
  try {
    const response = await fetch("https://checkip.amazonaws.com", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const ip = (await response.text()).trim();
    return { ip };
  } catch {
    return null;
  }
}

async function fetchWithFallback(): Promise<{ data: IPInfo; source: SourceType }> {
  const startIndex = SOURCE_PRIORITY.indexOf(SOURCE);
  const orderedSources = startIndex >= 0
    ? [...SOURCE_PRIORITY.slice(startIndex), ...SOURCE_PRIORITY.slice(0, startIndex)]
    : SOURCE_PRIORITY;

  for (const sourceName of orderedSources) {
    const fetcher = SOURCES[sourceName];
    const data = await fetcher();
    if (data && data.ip) {
      return { data, source: sourceName };
    }
  }

  throw new Error("All IP services are unavailable");
}

async function fetchIPOnly(): Promise<{ ip: string; source: SourceType }> {
  const response = await fetch("https://checkip.amazonaws.com", {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`checkip.amazonaws.com returned ${response.status}`);
  const ip = (await response.text()).trim();
  return { ip, source: "checkip.amazonaws.com" };
}

server.tool(
  "get_ip_info",
  "Get current IP address and network information from configured source with automatic fallback",
  {},
  async () => {
    try {
      if (DATA === "IP") {
        const { ip, source } = await fetchIPOnly();
        return {
          content: [{ type: "text" as const, text: ip }],
        };
      }

      const { data, source } = await fetchWithFallback();
      
      const lines = [`IP Address: ${data.ip}`];
      if (data.location) lines.push(`Location: ${data.location}`);
      if (data.city && data.region && data.city !== data.region) {
        lines.push(`City: ${data.city}`);
        lines.push(`Region: ${data.region}`);
      }
      if (data.country) lines.push(`Country: ${data.country}`);
      if (data.isp) lines.push(`ISP: ${data.isp}`);
      if (data.timezone) lines.push(`Timezone: ${data.timezone}`);
      if (data.lat && data.lon) lines.push(`Coordinates: ${data.lat}, ${data.lon}`);
      lines.push(`Source: ${source}`);

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
      };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: `Error: ${error}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  "get_ip_json",
  "Get current IP address and network information as structured JSON",
  {},
  async () => {
    try {
      if (DATA === "IP") {
        const { ip, source } = await fetchIPOnly();
        return {
          content: [{ type: "text" as const, text: JSON.stringify({ ip, source }, null, 2) }],
        };
      }

      const { data, source } = await fetchWithFallback();
      return {
        content: [{ type: "text" as const, text: JSON.stringify({ ...data, source }, null, 2) }],
      };
    } catch (error) {
      return {
        content: [{ type: "text" as const, text: `Error: ${error}` }],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
