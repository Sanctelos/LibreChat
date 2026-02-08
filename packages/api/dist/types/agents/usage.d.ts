import type { TCustomConfig, TTransactionsConfig } from 'librechat-data-provider';
import type { UsageMetadata } from '../stream/interfaces/IJobStore';
import type { EndpointTokenConfig } from '../types/tokens';
interface TokenUsage {
    promptTokens?: number;
    completionTokens?: number;
}
interface StructuredPromptTokens {
    input?: number;
    write?: number;
    read?: number;
}
interface StructuredTokenUsage {
    promptTokens?: StructuredPromptTokens;
    completionTokens?: number;
}
interface TxMetadata {
    user: string;
    model?: string;
    context: string;
    conversationId: string;
    balance?: Partial<TCustomConfig['balance']> | null;
    transactions?: Partial<TTransactionsConfig>;
    endpointTokenConfig?: EndpointTokenConfig;
}
type SpendTokensFn = (txData: TxMetadata, tokenUsage: TokenUsage) => Promise<unknown>;
type SpendStructuredTokensFn = (txData: TxMetadata, tokenUsage: StructuredTokenUsage) => Promise<unknown>;
export interface RecordUsageDeps {
    spendTokens: SpendTokensFn;
    spendStructuredTokens: SpendStructuredTokensFn;
}
export interface RecordUsageParams {
    user: string;
    conversationId: string;
    collectedUsage: UsageMetadata[];
    model?: string;
    context?: string;
    balance?: Partial<TCustomConfig['balance']> | null;
    transactions?: Partial<TTransactionsConfig>;
    endpointTokenConfig?: EndpointTokenConfig;
}
export interface RecordUsageResult {
    input_tokens: number;
    output_tokens: number;
}
/**
 * Records token usage for collected LLM calls and spends tokens against balance.
 * This handles both sequential execution (tool calls) and parallel execution (multiple agents).
 */
export declare function recordCollectedUsage(deps: RecordUsageDeps, params: RecordUsageParams): Promise<RecordUsageResult | undefined>;
export {};
//# sourceMappingURL=usage.d.ts.map