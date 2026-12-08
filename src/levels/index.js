// The whole campaign: the opening missions in order, then the towns.
import prologue from './prologue.js?v=d990b70';
import antioch from './antioch.js?v=d990b70';
import seleucia from './seleucia.js?v=d990b70';
import tarsus from './tarsus.js?v=d990b70';
import philippi from './philippi.js?v=d990b70';
import athens from './athens.js?v=d990b70';
import corinth from './corinth.js?v=d990b70';
import ephesus from './ephesus.js?v=d990b70';
import malta from './malta.js?v=d990b70';
import rome from './rome.js?v=d990b70';

export const CAMPAIGN = { prologue, towns: [antioch, seleucia, tarsus, philippi, athens, corinth, ephesus, malta, rome] };
