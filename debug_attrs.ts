import { SuiGrpcClient } from '@mysten/sui/grpc';

const network = 'testnet';
const baseUrl = 'https://fullnode.testnet.sui.io:443';

const client = new SuiGrpcClient({ network, baseUrl });

const { response } = await client.ledgerService.getEpoch({
    readMask: { paths: ['protocol_config'] },
});

const pc = response.epoch?.protocolConfig;
console.log('protocolVersion:', pc?.protocolVersion);
console.log('feature_flags count:', Object.keys(pc?.featureFlags ?? {}).length);
console.log('attributes count:', Object.keys(pc?.attributes ?? {}).length);

const attrs = pc?.attributes ?? {};
const matches = Object.keys(attrs).filter((k) => k.toLowerCase().includes('gasless'));
console.log('attribute keys matching /gasless/i:', matches);
for (const k of matches) {
    console.log(`  ${k} =>`, JSON.stringify(attrs[k]));
}

const ff = pc?.featureFlags ?? {};
const ffMatches = Object.keys(ff).filter((k) => k.toLowerCase().includes('gasless'));
console.log('feature_flag keys matching /gasless/i:', ffMatches);
for (const k of ffMatches) {
    console.log(`  ${k} =>`, ff[k]);
}
