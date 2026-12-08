// The whole campaign: the opening missions in order, then the towns.
import prologue from './prologue.js?v=5a93771';
import antioch from './antioch.js?v=5a93771';
import seleucia from './seleucia.js?v=5a93771';
import tarsus from './tarsus.js?v=5a93771';
import philippi from './philippi.js?v=5a93771';
import athens from './athens.js?v=5a93771';
import corinth from './corinth.js?v=5a93771';
import ephesus from './ephesus.js?v=5a93771';
import malta from './malta.js?v=5a93771';
import rome from './rome.js?v=5a93771';

export const CAMPAIGN = { prologue, towns: [antioch, seleucia, tarsus, philippi, athens, corinth, ephesus, malta, rome] };
