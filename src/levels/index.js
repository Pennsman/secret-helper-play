// The whole campaign: the opening missions in order, then the towns.
import prologue from './prologue.js?v=f3a5976';
import antioch from './antioch.js?v=f3a5976';
import seleucia from './seleucia.js?v=f3a5976';
import tarsus from './tarsus.js?v=f3a5976';

export const CAMPAIGN = { prologue, towns: [antioch, seleucia, tarsus] };
