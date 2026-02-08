/**
 * @param email
 * @param allowedDomains
 */
export declare function isEmailDomainAllowed(email: string, allowedDomains?: string[] | null): boolean;
/**
 * SSRF Protection: Checks if a hostname/IP is a potentially dangerous internal target.
 * Blocks private IPs, localhost, cloud metadata IPs, and common internal hostnames.
 * @param hostname - The hostname or IP to check
 * @returns true if the target is blocked (SSRF risk), false if safe
 */
export declare function isSSRFTarget(hostname: string): boolean;
/**
 * Validates domain for OpenAPI Agent Actions (HTTP/HTTPS only).
 * SECURITY: WebSocket protocols are NOT allowed per OpenAPI specification.
 * @param domain - The domain to check (can include protocol/port)
 * @param allowedDomains - List of allowed domain patterns
 */
export declare function isActionDomainAllowed(domain?: string | null, allowedDomains?: string[] | null): Promise<boolean>;
/**
 * Extracts full domain spec (protocol://hostname:port) from MCP server config URL.
 * Returns the full origin for proper protocol/port matching against allowedDomains.
 * Returns null for stdio transports (no URL) or invalid URLs.
 * @param config - MCP server configuration (accepts any config with optional url field)
 */
export declare function extractMCPServerDomain(config: Record<string, unknown>): string | null;
/**
 * Validates MCP server domain against allowedDomains.
 * Supports HTTP, HTTPS, WS, and WSS protocols (per MCP specification).
 * Stdio transports (no URL) are always allowed.
 * @param config - MCP server configuration with optional url field
 * @param allowedDomains - List of allowed domains (with wildcard support)
 */
export declare function isMCPDomainAllowed(config: Record<string, unknown>, allowedDomains?: string[] | null): Promise<boolean>;
//# sourceMappingURL=domain.d.ts.map