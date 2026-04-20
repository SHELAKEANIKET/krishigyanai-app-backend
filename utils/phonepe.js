import { StandardCheckoutClient, Env } from 'pg-sdk-node';


const clientId = process.env.PHONEPE_CLIENT_ID;
const clientSecret = process.env.PHONEPE_CLIENT_SECRET;
const clientVersion = 1; 

const phonePeClient = StandardCheckoutClient.getInstance(
  clientId,
  clientSecret,
  clientVersion,
  Env.PRODUCTION // Switch to Env.SANDBOX for testing
);

export default phonePeClient;