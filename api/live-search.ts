import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleLiveSearchNodeRequest } from '../server/liveSearchCore';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleLiveSearchNodeRequest(req, res);
}
