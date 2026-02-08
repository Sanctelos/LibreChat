/// <reference types="mongoose/types/aggregate" />
/// <reference types="mongoose/types/callback" />
/// <reference types="mongoose/types/collection" />
/// <reference types="mongoose/types/connection" />
/// <reference types="mongoose/types/cursor" />
/// <reference types="mongoose/types/document" />
/// <reference types="mongoose/types/error" />
/// <reference types="mongoose/types/expressions" />
/// <reference types="mongoose/types/helpers" />
/// <reference types="mongoose/types/middlewares" />
/// <reference types="mongoose/types/indexes" />
/// <reference types="mongoose/types/models" />
/// <reference types="mongoose/types/mongooseoptions" />
/// <reference types="mongoose/types/pipelinestage" />
/// <reference types="mongoose/types/populate" />
/// <reference types="mongoose/types/query" />
/// <reference types="mongoose/types/schemaoptions" />
/// <reference types="mongoose/types/schematypes" />
/// <reference types="mongoose/types/session" />
/// <reference types="mongoose/types/types" />
/// <reference types="mongoose/types/utility" />
/// <reference types="mongoose/types/validation" />
/// <reference types="mongoose/types/virtuals" />
/// <reference types="mongoose" />
/// <reference types="mongoose/types/inferschematype" />
/// <reference types="mongoose/types/inferrawdoctype" />
import type * as t from '~/mcp/types';
/**
 * Central registry for managing MCP server configurations.
 * Authoritative source of truth for all MCP servers provided by LibreChat.
 *
 * Uses a two-repository architecture:
 * - Cache Repository: Stores YAML-defined configs loaded at startup (in-memory or Redis-backed)
 * - DB Repository: Stores dynamic configs created at runtime (not yet implemented)
 *
 * Query priority: Cache configs are checked first, then DB configs.
 */
export declare class MCPServersRegistry {
    private static instance;
    private readonly dbConfigsRepo;
    private readonly cacheConfigsRepo;
    private readonly allowedDomains?;
    private readonly readThroughCache;
    private readonly readThroughCacheAll;
    private readonly pendingGetAllPromises;
    constructor(mongoose: typeof import('mongoose'), allowedDomains?: string[] | null);
    /** Creates and initializes the singleton MCPServersRegistry instance */
    static createInstance(mongoose: typeof import('mongoose'), allowedDomains?: string[] | null): MCPServersRegistry;
    /** Returns the singleton MCPServersRegistry instance */
    static getInstance(): MCPServersRegistry;
    getServerConfig(serverName: string, userId?: string): Promise<t.ParsedServerConfig | undefined>;
    getAllServerConfigs(userId?: string): Promise<Record<string, t.ParsedServerConfig>>;
    private fetchAllServerConfigs;
    addServer(serverName: string, config: t.MCPOptions, storageLocation: 'CACHE' | 'DB', userId?: string): Promise<t.AddServerResult>;
    updateServer(serverName: string, config: t.MCPOptions, storageLocation: 'CACHE' | 'DB', userId?: string): Promise<t.ParsedServerConfig>;
    getOAuthServers(userId?: string): Promise<Set<string>>;
    reset(): Promise<void>;
    removeServer(serverName: string, storageLocation: 'CACHE' | 'DB', userId?: string): Promise<void>;
    private getConfigRepository;
    private getReadThroughCacheKey;
}
//# sourceMappingURL=MCPServersRegistry.d.ts.map