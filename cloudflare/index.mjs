// Le jeu et ses parties en ligne sur Cloudflare Workers, avec le plan gratuit. Les fichiers de public/ sont servis
// directement ; seules les adresses /api/ arrivent ici.
import { DurableObject } from 'cloudflare:workers';
import { creerSalons } from '../netlify/server/salons.mjs';
import '../public/js/arene.js';

const CHEMINS = ['/api/salon', '/api/arene'];

// Un seul objet garde tous les salons en mémoire, pour que les joueurs se retrouvent toujours au même endroit.
// Actif jour et nuit, il utilise 0,125 Go x 86 400 s = 10 800 Go-s par jour, sous les 13 000 offerts.
export class Salons extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.duel = creerSalons(); this.arene = globalThis.G.creerArenes(); }
  fetch(req) {
    const { 0: client, 1: socket } = new WebSocketPair(); socket.accept();
    if (new URL(req.url).pathname === '/api/arene') this.arene.brancher(socket); else this.duel.entrer(socket);
    return new Response(null, { status: 101, webSocket: client });
  }
}

export default {
  fetch(req, env) {
    const url = new URL(req.url); if (!CHEMINS.includes(url.pathname)) return new Response('Page introuvable', { status: 404 });
    if (req.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response('Serveur des parties de brawFaFa.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    // Seules les pages du site lui-même peuvent ouvrir une partie.
    const origine = req.headers.get('origin'); if (origine && URL.parse(origine)?.host !== url.host) return new Response('Origine refusée', { status: 403 });
    return env.SALONS.get(env.SALONS.idFromName('europe'), { locationHint: 'weur' }).fetch(req);
  },
};
