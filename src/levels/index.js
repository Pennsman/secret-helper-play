// The whole campaign: the opening missions in order, then the towns.
import prologue from './prologue.js?v=3951a31';
import antioch from './antioch.js?v=3951a31';
import seleucia from './seleucia.js?v=3951a31';
import tarsus from './tarsus.js?v=3951a31';

export const CAMPAIGN = { prologue, towns: [antioch, seleucia, tarsus] };
