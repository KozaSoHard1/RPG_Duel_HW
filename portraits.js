const palette = {
  k: '#171521',
  w: '#ffedc9',
  s: '#b4c5d8',
  b: '#617597',
  d: '#36415d',
  f: '#f1b47a',
  h: '#b5684b',
  r: '#da4943',
  R: '#8a303e',
  y: '#ffc362',
  o: '#d37530',
  g: '#7bb263',
  G: '#37694f',
  a: '#69d1c6',
  p: '#a477eb',
  P: '#584393'
};

const portraits = [
  [
    '....rrrrRR..',
    '...ryrr..R..',
    '.....R......',
    '...bwwwsb...',
    '..bwsssssd..',
    '..sssbbsbb..',
    '..bkksskkb..',
    '..bkyssykb..',
    '..sbkbbkbs..',
    '...dbssbd...',
    '..sbrRRrbs..',
    '.wsbbyybbsb.'
  ],
  [
    '.........yy.',
    '....ggg.yo..',
    '...ggGggo...',
    '..ggggggG...',
    '.ggGGGGggG..',
    '.gGyfffyGG..',
    'wfGfkffkfGfw',
    '.hGffffhfGh.',
    '..GGhffhGG..',
    '...ggGGgg...',
    '..gGgyyGGg..',
    '.gGGoGGGGGg.'
  ],
  [
    '......ssb...',
    '.....sbb....',
    '....sbbb....',
    '...sbbbbb...',
    '..bbbbbbbb..',
    '.yyyyyyyyyy.',
    '...kkkkkk...',
    '..bkakkakb..',
    '..bsbkkbsb..',
    '...sswwss...',
    '..bbsswsbb..',
    '.sbbbyybbbb.'
  ],
  [
    '............',
    '....yyyy....',
    'w..yooooy..w',
    'ww.yoyyoy.ww',
    '.syyyyyyyys.',
    '..oRffffRo..',
    '..ofkffkfo..',
    '..orhffhro..',
    '..ryyrryyr..',
    '...royyor...',
    '..bsroorsb..',
    '.sbbbrrbbbs.'
  ],
  [
    '...aa.......',
    '....Gaa.....',
    '...bssssb...',
    '..bsbbbbsd..',
    '..baaaaaab..',
    '..dddddddd..',
    '..bfkffkfb..',
    '..bGGaaGGb..',
    '..dGaGGaGd..',
    '...dGGGGd...',
    '..abbddbba..',
    '.bGdbyybdGb.'
  ],
  [
    '.....yy.....',
    '.y...ww...y.',
    '.yp..yy..py.',
    '..ypyyyypy..',
    '..PppppppP..',
    '..ppPkkPpp..',
    '.PpkykkykpP.',
    '.PpkkkkkkpP.',
    '.PppkkkkppP.',
    '..PppppppP..',
    '..pPPyyPPp..',
    '.pPpywwypPp.'
  ]
];

function drawPortrait(parent, index, className) {
  const canvas = document.createElement('canvas');
  canvas.width = 12;
  canvas.height = 12;
  canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d');

  portraits[index].forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (palette[pixel]) {
        context.fillStyle = palette[pixel];
        context.fillRect(x, y, 1, 1);
      }
    });
  });

  parent.append(canvas);
  return canvas;
}
