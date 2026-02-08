import { Providers } from '@librechat/agents';
import type { IMongoFile } from '@librechat/data-schemas';
import type { StrategyFunctions, DocumentResult, ServerRequest } from '~/types';
/**
 * Processes and encodes document files for various providers
 * @param req - Express request object
 * @param files - Array of file objects to process
 * @param params - Object containing provider, endpoint, and other options
 * @param params.provider - The provider name
 * @param params.endpoint - Optional endpoint name for file config lookup
 * @param params.useResponsesApi - Whether to use responses API format
 * @param getStrategyFunctions - Function to get strategy functions
 * @returns Promise that resolves to documents and file metadata
 */
export declare function encodeAndFormatDocuments(req: ServerRequest, files: IMongoFile[], params: {
    provider: Providers;
    endpoint?: string;
    useResponsesApi?: boolean;
}, getStrategyFunctions: (source: string) => StrategyFunctions): Promise<DocumentResult>;
//# sourceMappingURL=document.d.ts.map