// The whole campaign: the opening missions in order, then the towns.
import prologue from './prologue.js?v=e2cfeb4';
import antioch from './antioch.js?v=e2cfeb4';
import seleucia from './seleucia.js?v=e2cfeb4';
import tarsus from './tarsus.js?v=e2cfeb4';
import philippi from './philippi.js?v=e2cfeb4';
import athens from './athens.js?v=e2cfeb4';
import corinth from './corinth.js?v=e2cfeb4';
import ephesus from './ephesus.js?v=e2cfeb4';
import malta from './malta.js?v=e2cfeb4';
import rome from './rome.js?v=e2cfeb4';

export const CAMPAIGN = { prologue, towns: [antioch, seleucia, tarsus, philippi, athens, corinth, ephesus, malta, rome] };
