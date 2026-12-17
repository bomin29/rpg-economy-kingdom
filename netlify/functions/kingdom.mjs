import { getStore } from '@netlify/blobs';
import { makeHandler } from '../../src/api.mjs';
export default async (request) => {
 const store=getStore({name:"rpg-kingdoms-v1",consistency:"strong"});
 return makeHandler(store)(request);
};
