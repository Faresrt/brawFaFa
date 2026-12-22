import { getWebSockets, onShutdown, upgradeWebSocket } from '@netlify/server';
import { creerSalons } from './salons.mjs';

const { entrer } = creerSalons();

export default async req => {
  if (req.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response('Serveur des parties privées de brawFaFa.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  // Seules les pages du site lui-même peuvent ouvrir une partie.
  const origine = req.headers.get('origin');
  if (origine && URL.parse(origine)?.host !== new URL(req.url).host) return new Response('Origine refusée', { status: 403 });
  const { socket, response } = upgradeWebSocket(req, { idleTimeout: 30 });
  entrer(socket);
  return response;
};

// Le serveur est remplacé de temps en temps : les joueurs se reconnectent aussitôt au suivant.
onShutdown(() => { for (const s of getWebSockets()) s.close(1012, 'Redémarrage'); });

// Une seule machine, pour que les deux joueurs d'un code se retrouvent toujours au même endroit.
export const config = { path: '/api/salon', region: 'fra', size: 'small', scale: { min: 0, max: 1 } };
