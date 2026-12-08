// The whole campaign: the opening missions in order, then the towns.
import prologue from './prologue.js?v=148b6ed';
import antioch from './antioch.js?v=148b6ed';
import seleucia from './seleucia.js?v=148b6ed';
import tarsus from './tarsus.js?v=148b6ed';
import philippi from './philippi.js?v=148b6ed';
import athens from './athens.js?v=148b6ed';
import corinth from './corinth.js?v=148b6ed';
import ephesus from './ephesus.js?v=148b6ed';
import malta from './malta.js?v=148b6ed';
import rome from './rome.js?v=148b6ed';

export const CAMPAIGN = { prologue, towns: [antioch, seleucia, tarsus, philippi, athens, corinth, ephesus, malta, rome] };
