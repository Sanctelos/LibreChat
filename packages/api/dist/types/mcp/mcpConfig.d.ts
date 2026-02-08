/**
 * Centralized configuration for MCP-related environment variables.
 * Provides typed access to MCP settings with default values.
 */
export declare const mcpConfig: {
    OAUTH_ON_AUTH_ERROR: boolean;
    OAUTH_DETECTION_TIMEOUT: number;
    CONNECTION_CHECK_TTL: number;
    /** Idle timeout (ms) after which user connections are disconnected. Default: 15 minutes */
    USER_CONNECTION_IDLE_TIMEOUT: number;
};
//# sourceMappingURL=mcpConfig.d.ts.map