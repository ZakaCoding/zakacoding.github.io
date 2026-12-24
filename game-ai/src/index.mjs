// zc-year-game-ai: Zaka's AI commands the ghosts in the homepage game.
import { DurableObject } from 'cloudflare:workers';
import { handle } from './handler.mjs';
import { Rulebook } from './rulebook.mjs';

export class Referee extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rules = new Rulebook(ctx.storage.sql);
  }

  start(id, network, now) { return this.rules.start(id, network, now); }

  take(id, now) { return this.rules.take(id, now); }

  remember(id, say) { this.rules.remember(id, say); }
}

export default {
  fetch: (request, env) => handle(request, env, env.REFEREE.get(env.REFEREE.idFromName('main'))),
};
