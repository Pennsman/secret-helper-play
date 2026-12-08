// The whole campaign: the opening missions in order, then the towns.
import prologue from './prologue.js?v=120e86f';
import antioch from './antioch.js?v=120e86f';
import seleucia from './seleucia.js?v=120e86f';
import tarsus from './tarsus.js?v=120e86f';
import philippi from './philippi.js?v=120e86f';
import athens from './athens.js?v=120e86f';
import corinth from './corinth.js?v=120e86f';
import ephesus from './ephesus.js?v=120e86f';
import malta from './malta.js?v=120e86f';
import rome from './rome.js?v=120e86f';

export const CAMPAIGN = { prologue, towns: [antioch, seleucia, tarsus, philippi, athens, corinth, ephesus, malta, rome] };
