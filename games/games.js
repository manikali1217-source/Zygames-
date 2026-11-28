/* Yahan saare games ki list hai. Naya game add karna ho to ek { ... } block copy karo.
   id      : folder ka naam (games/<id>/)
   card    : image games/<id>/card.png naam se us game ke folder me rakho (jpg/webp bhi chalega)
   url     : game ki html file
   level   : easy / medium / hard. Jeetne par coins isi se milte hain (wallet.js ya admin panel ki setting)
   min     : kitne minute ka game
   top     : true = home ke "Top 10" me dikhega
   popular : true = home ke "Popular" me dikhega                                   */
window.GAMES = [
  {
    id: 'moto-rush',
    name: 'Moto Rush',
    url: 'games/moto-rush/index.html',
    level: 'easy',
    min: 2,
    desc: 'Play This Game And Get Coins',
    top: true,
    popular: true
  },
  {
    id: 'car-race',
    name: 'Car Race',
    url: 'games/car-race/index.html',
    level: 'easy',
    min: 1,
    desc: 'Drift, jump and win coins',
    top: true,
    popular: false
  },
  {
    id: 'bubble-pop',
    name: 'Bubble Pop',
    url: 'games/bubble-pop/index.html',
    level: 'medium',
    min: 3,
    desc: 'Pop bubbles and win coins',
    top: true,
    popular: true
  },
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    url: 'games/tictactoe/index.html',
    level: 'easy',
    min: 2,
    desc: 'Beat the CPU in a pencil-sketch match',
    top: true,
    popular: true
  },
  {
    id: 'pencil-four',
    name: 'Pencil Four',
    url: 'games/pencil-four/index.html',
    level: 'medium',
    min: 3,
    desc: 'Connect 4 in a row and beat the CPU',
    top: true,
    popular: true
  },
  {
    id: 'carrom',
    name: 'Carrom',
    url: 'games/carrom/index.html',
    level: 'medium',
    min: 5,
    desc: 'Beat the bot and win coins',
    top: true,
    popular: true
  }
];