import { SuiGrpcClient } from '@mysten/sui/grpc';

type Network = 'mainnet' | 'testnet' | 'devnet';

const network: Network = 'testnet';

const networkUrls: Record<Network, string> = {
    mainnet: 'https://fullnode.mainnet.sui.io:443',
    testnet: 'https://fullnode.testnet.sui.io:443',
    devnet: 'https://fullnode.devnet.sui.io:443',
};

const client = new SuiGrpcClient({
    network,
    baseUrl: networkUrls[network],
});

const { response } = await client.ledgerService.getEpoch({
    readMask: {
        paths: [
            'protocol_config.protocol_version',
            'protocol_config.feature_flags',
            'protocol_config.attributes',
        ],
    },
});

const protocolVersion = response.epoch?.protocolConfig?.protocolVersion;
const featureFlags = response.epoch?.protocolConfig?.featureFlags ?? {};
const attributes = response.epoch?.protocolConfig?.attributes ?? {};
const raw = attributes['gasless_allowed_token_types'];
const gaslessEnabled = featureFlags['enable_gasless'] === true;

console.log(`Current protocol version on ${network}: ${protocolVersion ?? '(unknown)'}`);
console.log(`Gasless enabled on ${network}: ${gaslessEnabled ? 'yes' : 'no'}`);

if (raw === undefined || raw === null || raw === '') {
    console.log(`gasless_allowed_token_types is not set on ${network} (gasless transfers disabled).`);
    process.exit(0);
}

// The attribute is serialized as a string. Historically Sui protocol config
// attributes are emitted as the Rust Debug repr of Option<Vec<(String, u64)>>,
// e.g. `Some([("0x...::usdc::USDC", 10000), ...])`. Parse pairs out of it.
const pairs: Array<{ tokenType: string; minTransferAmount: bigint }> = [];
const pairRegex = /\(\s*"([^"]+)"\s*,\s*(\d+)\s*\)/g;
for (const match of raw.matchAll(pairRegex)) {
    pairs.push({
        tokenType: match[1],
        minTransferAmount: BigInt(match[2]),
    });
}

console.log(`Gasless-allowed token types on ${network} (protocol v${protocolVersion ?? '?'}):`);
if (pairs.length === 0) {
    console.log(`  (could not parse; raw value: ${raw})`);
} else {
    for (const { tokenType, minTransferAmount } of pairs) {
        console.log(`  - ${tokenType}  (min transfer: ${minTransferAmount})`);
    }
}
