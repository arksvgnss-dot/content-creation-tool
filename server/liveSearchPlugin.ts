import type { Plugin, ViteDevServer, PreviewServer } from 'vite';
import { handleLiveSearchNodeRequest } from './liveSearchCore';

function attachLiveSearchMiddleware(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/live-search', (req, res) => {
    void handleLiveSearchNodeRequest(req, res);
  });
}

export function liveSearchPlugin(): Plugin {
  return {
    name: 'live-search-rss-proxy',
    configureServer(server) {
      attachLiveSearchMiddleware(server);
    },
    configurePreviewServer(server) {
      attachLiveSearchMiddleware(server);
    },
  };
}
