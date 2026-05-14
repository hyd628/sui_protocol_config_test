import { SuiGrpcClient } from '@mysten/sui/grpc';

const client = new SuiGrpcClient({
    network: 'testnet',
    baseUrl: 'https://fullnode.testnet.sui.io:443',
});

const { response } = await client.ledgerService.getEpoch({
    readMask: { paths: ['protocol_config'] },
});

const pc = response.epoch?.protocolConfig;
console.log('protocol version:', pc?.protocolVersion);
console.log('feature flags keys count:', Object.keys(pc?.featureFlags ?? {}).length);
console.log('attributes keys count:', Object.keys(pc?.attributes ?? {}).length);

const ff = pc?.featureFlags ?? {};
const attrs = pc?.attributes ?? {};

console.log('\n=== feature_flags matching gas|gasless|free|sponsor ===');
for (const k of Object.keys(ff).sort()) {
    if (/gas|free|sponsor/i.test(k)) console.log(`  ${k} = ${JSON.stringify(ff[k])}`);
}

console.log('\n=== attributes matching gas|gasless|free|sponsor ===');
for (const k of Object.keys(attrs).sort()) {
    if (/gas|free|sponsor/i.test(k)) console.log(`  ${k} = ${JSON.stringify(attrs[k])}`);
}
