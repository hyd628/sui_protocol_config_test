import { SuiJsonRpcClient, getJsonRpcFullnodeUrl } from '@mysten/sui/jsonRpc';

type Network = 'mainnet' | 'testnet' | 'devnet';

const network: Network = 'testnet';

const client = new SuiJsonRpcClient({ url: getJsonRpcFullnodeUrl(network) });

const config = await client.getProtocolConfig();

// In JSON-RPC, each attribute is a tagged union, e.g.
//   { u64: "1000" } | { f64: "..." } | { bool: true } | { string: "..." }
// gasless_allowed_token_types is Option<Vec<(String, u64)>>, which the node
// serializes into a single string variant.
const attr = config.attributes['gasless_allowed_token_types'];

const raw =
    attr === undefined || attr === null
        ? null
        : typeof attr === 'string'
          ? attr
          : (Object.values(attr)[0] as string | null);

if (raw === null || raw === '') {
    console.log(`gasless_allowed_token_types is not set on ${network} (gasless transfers disabled).`);
    process.exit(0);
}

// Parse the Rust Debug repr of Option<Vec<(String, u64)>>:
//   Some([("0x...::usdc::USDC", 10000), ...])
const pairs: Array<{ tokenType: string; minTransferAmount: bigint }> = [];
const pairRegex = /\(\s*"([^"]+)"\s*,\s*(\d+)\s*\)/g;
for (const match of raw.matchAll(pairRegex)) {
    pairs.push({
        tokenType: match[1],
        minTransferAmount: BigInt(match[2]),
    });
}

console.log(`Gasless-allowed token types on ${network} (protocol v${config.protocolVersion}):`);
if (pairs.length === 0) {
    console.log(`  (could not parse; raw value: ${raw})`);
} else {
    for (const { tokenType, minTransferAmount } of pairs) {
        console.log(`  - ${tokenType}  (min transfer: ${minTransferAmount})`);
    }
}
