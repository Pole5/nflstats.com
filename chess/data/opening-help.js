// One line per move of the opening’s `line`: clue | fuller explanation (shown after the short note in openings.js).
// `trap` explains moves of the "Line to know", by move count.
window.OPENING_HELP = {};
{
const add = (id, text, trap) => { const rows = text.trim().split('\n').map(r => r.split('|').map(x => x.trim())); OPENING_HELP[id] = {clues: rows.map(r => r[0]), why: rows.map(r => r[1]), trap}; };

add('italian', `
Start with the king’s pawn. | It controls d5 and f5, so Black’s pieces find it harder to settle there.
Meet White in the middle. | From e5 the pawn stops White from playing d4 without a fight.
Bring out a piece and make a threat at the same time. | Developing with a threat gains time, because Black has to answer.
Protect your centre pawn with a developing move. | The knight also watches d4, the square White most wants to use.
Which diagonal leads to the square only the king defends? | It also clears the way to castle. White is ready to tuck the king away next move.
Put your bishop on the matching square. | It stops White from pushing d4 easily, because Black has three units watching that square.
Prepare a big centre with a small pawn move. | The idea is d4, and if Black takes, you take back with this pawn and keep two pawns in the centre.
Develop your last kingside piece and hit something. | Black also gets ready to castle. Slow moves here would let White build the centre for free.
Protect your e-pawn quietly. | Playing d4 at once is possible but sharper. This way White finishes developing first.
Back up your e-pawn and free a bishop. | Black’s centre is now solid, and the c8 bishop can go to g4 or e6.
Your pieces are out. What about your king? | With the king on g1, White can open the centre without fear.
Do the same as White. | Both sides have followed the rules: centre, development, castling. Now you need a plan.`,
{7:'White attacks f7 twice, with the knight and the bishop.',8:'Black blocks the bishop. This is the best reply.',9:'White takes the pawn, and the bishop’s diagonal is about to open again.',10:'The natural move, and the mistake. ...Na5, attacking the bishop, is safer.',11:'White gives up a knight to pull the king out.',12:'Black has to take, or lose a rook or queen to the fork.',13:'Check, and a second attack on the d5 knight.',14:'The only way to keep the knight is to walk into the open.',15:'A third attacker on d5. Black is a piece up, but the king is in serious danger.'});

add('ruy-lopez', `
Start with the king’s pawn. | It opens lines for the queen and the light-squared bishop, which will be White’s star piece.
Meet White in the middle. | Black keeps a firm grip on d4.
Attack a pawn as you develop. | This also prepares to castle on the kingside.
Defend with a knight. | Remember this knight: White’s whole opening is about putting pressure on it.
Lean on the piece that defends e5. | White isn’t in a hurry to take. The threat to do so later is what bothers Black.
Ask the bishop a question with a small pawn move. | It costs little and gives Black the option of ...b5 later.
Keep the bishop, and keep the pressure. | Taking on c6 is also a sound choice, but it gives up the bishop pair.
Counterattack instead of defending. | Black develops and gives White something to think about.
King safety comes before the e-pawn. | White will win the pawn back if Black takes it, usually with the rook on the e-file.
A modest bishop move that shields your king. | This choice leads to the Closed Ruy Lopez, where both sides manoeuvre for a long time.
Protect the e-pawn with a heavy piece. | The rook also stares down the e-file at Black’s e-pawn.
The bishop is finally a threat. Push it away. | The pawn also gains space on the queenside, though it can become a target after a4.
The bishop has one good retreat. | From here it cannot be blocked in easily, and it still eyes f7.
Support your e-pawn. | Black can now move the c6 knight without dropping the pawn.
Give the bishop a home and prepare the centre push. | If Black plays ...Na5, the bishop slips back to c2 and survives.
Time to tuck your king away. | Black can now choose a plan: ...Na5 and ...c5, or a quiet regrouping.`,
{8:'Black defends e5 and sets a small trap.',9:'A natural move, but White must know what follows.',10:'The bishop is pushed to b3.',12:'Black starts trading on d4.',15:'The mistake. The queen is about to be hit with tempo.',16:'The pawn attacks the queen and heads for c4.',17:'The queen threatens mate on f7 and attacks the a8 rook, but Black can meet both.',18:'Black guards f7 and attacks the queen at the same time.',19:'White checks, hoping to escape.',20:'Black blocks and attacks the queen again.',22:'The bishop on b3 has no way out. Black wins it for two pawns.'});

add('scotch', `
Start with the king’s pawn. | White wants an open game, and this is the quickest route.
Meet White in the middle. | It is also the only reply that allows the Scotch.
Attack a pawn as you develop. | The knight also supports the coming push in the centre.
Defend with a knight. | It adds a second guard to d4 as well.
Don’t wait. Open the centre now. | White gets free lines at once, at the cost of releasing the tension early.
Take the pawn that attacks you. | This gives up the e5 strong point, but holding it is harder.
Recapture and centralise. | From d4 the knight reaches in every direction. The drawback is that Black can attack it with gain of time.
Develop and attack the undefended e-pawn. | White now has to choose between defending it and changing the structure.
Trade knights so that your e-pawn can advance. | It strengthens Black’s centre, but White’s next move makes it worthwhile.
Recapture so that your pawns move toward the centre. | It opens the b-file for the rook too. Taking with the d-pawn would allow an early queen trade.
Hit the knight. | The pawn also takes away the natural squares f6 and d6 from Black’s pieces.
Use a pin so you don’t have to move the knight. | It looks clumsy, because it blocks the f8 bishop, but White’s queen will be just as awkward.
Defend with the matching piece. | Now both queens stand in front of their bishops, so neither side has gained anything.
Your knight really is attacked now. | The knight eyes f4 and b4, and White will chase it again.
Chase it once more with a pawn. | White gains space but leaves holes behind the pawns, so Black gets counterplay.
Pin the pawn instead of moving the knight. | If the c-pawn takes the knight, Black’s bishop takes the queen on e2.`,
{8:'Black attacks e4 at once with the queen.',9:'White develops and protects the pawn.',10:'Black pins the knight, so e4 is really hanging.',11:'White offers the pawn for quick development.',12:'Black accepts.',13:'The knight attacks c7, where it would fork king and rook.',14:'Black trades before dealing with the threat.',16:'The king protects c7 but can no longer castle.',17:'White is a pawn down with much faster development.'});

add('sicilian-najdorf', `
Start with the king’s pawn. | White hopes to follow up with d4 and take over the centre.
Fight for d4 from the side. | The position is unbalanced from the first move, so both players can aim to win.
Develop and get ready to open the centre. | White will recapture on d4 with this knight.
Control e5 with a small pawn move. | It also stops White from ever pushing e5 for free when the knight comes to f6.
Open the game while you are ahead in development. | White accepts a small structural drawback to get active pieces.
Trade your wing pawn for a centre pawn. | The c-file is now half-open, and Black’s rook will use it later.
Recapture and centralise. | White has more space and faster development, so White should attack.
Attack e4 before White can play c4. | It pushes White to put a knight on c3, which blocks the c-pawn.
Defend the pawn with a developing move. | Black can later harass this knight with ...b5 and ...b4.
A small rook’s pawn move with a big purpose. | It stops Bb5+ and any knight jump to b5. Fischer and Kasparov both played it for years.
Develop the bishop and prepare to castle long. | The set-up is easy to remember: Be3, f3, Qd2, castle long, then push the g-pawn.
Grab space and hit the knight. | Black accepts a hole on d5 because the pieces become active and can guard it.
Step back to a safe square. | It stays out of the bishop’s way and may go to c5 later. Nf3 is the other main choice.
Develop toward the hole in your own position. | It guards d5 and often helps the push ...d5.
Give the e-pawn rock-solid support. | It also stops ...Ng4, which would annoy the e3 bishop.
Quietly clear the way to castle. | On g7 the bishop would leave d6 weak, so it belongs here.
Clear the back rank for long castling. | The queen also supports pushing the g-pawn and may come to the kingside later.
Put the king away before the race starts. | It walks toward White’s coming pawn storm, but Black’s own attack on the other side is just as fast.
Castle to the other side from Black. | From now on count moves. One wasted move can decide who mates first.`,
{10:'So far everything is normal.',11:'The bishop takes aim at f7.',12:'The mistake. ...e6 would block the bishop.',13:'White prepares the push by trading.',15:'The pawn attacks the f6 knight.',16:'Taking looks natural, but it opens the d-file between the queens.',17:'A decoy: the king must take and leaves the queen unprotected.',19:'White has won the queen for a bishop.'});

add('french', `
Start with the king’s pawn. | White is about to take the full centre.
Prepare to challenge e4 next move. | The cost is that the c8 bishop is shut in for a while.
Take the space you are offered. | Two pawns side by side control c5, d5, e5 and f5.
Now challenge the centre. | White must decide: protect e4, trade, or advance.
Push past and gain space. | The pawn takes f6 from Black’s knight, which makes Black’s kingside harder to develop.
Attack a pawn chain at its base. | If d4 falls, the e5 pawn becomes weak as well.
Support the base with another pawn. | White wants a pawn on d4 at all times, so that the chain never breaks.
Develop toward the target. | From here on, count attackers and defenders of d4 on every move.
Add another defender. | It also gets White ready to castle.
Bring your queen to attack two pawns. | With b2 under attack, White’s dark-squared bishop cannot easily leave c1.
Prepare to gain space beside the queen. | If Black takes on d4, White takes back and the b-pawn can chase the queen.
The usual square is covered by a pawn, so go around. | White can take the knight and damage Black’s pawns, but that costs a good bishop and opens the g-file.`,
{11:'White develops, but the bishop now blocks the queen’s protection of d4.',12:'Black starts to collect.',14:'It looks like a free pawn.',16:'The queens now face each other, with only White’s bishop in between.',17:'The bishop moves with check, and White’s queen attacks Black’s. Black must answer the check, so the queen is lost.'});

add('caro-kann', `
Start with the king’s pawn. | White aims for a full centre.
Prepare to challenge e4, but don’t shut in your bishop. | The drawback is that this pawn takes the c6 square from the knight.
Take the space you are offered. | Black allows it, planning to attack it straight away.
Now challenge the centre. | If White takes, Black takes back with the c-pawn and keeps a pawn on d5.
Protect the pawn with a developing move. | White keeps the tension. Advancing to e5 is the other main choice.
Release the tension on your terms. | Black gives up some space, but the position has no weaknesses.
Recapture with the knight. | It controls c5 and f6 and will soon be asked to move.
Do what this opening was made for. | Once this bishop is out, Black can play ...e6 with a clear conscience.
Move the attacked knight and attack back. | White gains a move for the attack on the kingside.
Keep the bishop on its best diagonal. | If White ever takes it, Black recaptures with the h-pawn and opens a file for the rook.
Chase the bishop with a rook’s pawn. | It gains space and will also make Black think twice about castling short.
Make an escape square. | Without this move, h5 would win the bishop.
Bring out a knight that wants a central square. | White now has a real plan: Ne5, or h5 followed by Bd3.
Stop White’s knight before it arrives. | It also supports ...Ngf6, so that Black can recapture there with a knight.`,
{8:'Black prepares ...Ngf6. It is a respected system.',9:'An odd square for the queen, with one nasty idea.',10:'The automatic move, and it loses at once. The e7 pawn is pinned by the queen.',11:'The knight gives check, the king’s own pieces block every exit, and the e7 pawn cannot capture.'});

add('queens-gambit', `
Start with the queen’s pawn. | Because the queen already protects it, this centre is hard to attack early.
Meet White in the middle. | White now has to work to get e4 in.
Attack the d-pawn from the side. | If Black takes, White can play e3 or e4 and win the pawn back with the bishop.
Support your pawn with another pawn. | Black can always recapture on d5 with a pawn. The price is a passive c8 bishop.
Develop and add pressure. | It also supports a later e4.
Develop and add a defender. | Black now holds d5 firmly and controls e4.
Pin the defender. | If the knight can’t move freely, it isn’t really guarding d5.
Unpin with a simple bishop move. | Now the f6 knight can move again without losing the queen.
Open a door for your other bishop. | White’s c1 bishop is already out, so this pawn move no longer shuts it in.
Your king can go to safety. | Black has a rock-solid position and will look for a way to free it.
Bring out your last knight. | White will follow with the bishop to d3 and castle.
Make the bishop decide. | It also makes an escape square, so back-rank mates are less likely later.
Step back without giving up the pin. | Taking the knight is possible, but it gives Black the bishop pair.
Solve the problem of the c8 bishop. | From b7 it supports d5 and looks down the long diagonal.`,
{8:'Black seems to leave d5 short of a defender.',9:'White trades to test the pin.',11:'Greedy. White believes the f6 knight cannot move.',12:'It can. Black gives up the queen.',13:'White takes the queen.',14:'The key move. White’s only way out of check is to block with the queen.',16:'Black wins the queen back with check.',18:'Black collects the bishop and is a knight ahead for a pawn.'});

add('slav', `
Start with the queen’s pawn. | White will use the queen-protected pawn as a base.
Meet White in the middle. | Black claims a fair share of the centre.
Attack the d-pawn from the side. | White wants Black to give up the centre.
Protect the pawn without blocking your bishop. | Compare this with ...e6: the pawn does the same job, but the c8 diagonal stays open.
Develop a knight toward the centre. | White keeps e3 and other set-ups in reserve.
Do the same. | It guards d5 and controls e4.
Add more pressure to d5. | White now has two attackers against two solid defenders.
Now the pawn on c4 can be taken. | Black is not trying to keep it forever. The aim is to make White spend time.
Stop Black from protecting the extra pawn. | The drawback is a permanent hole on b4.
Bring out the piece this opening is all about. | It also controls e4, which makes White’s main plan harder.
Open the way for your bishop to take back. | It is slower than e4, but e4 isn’t possible yet.
The bishop is out, so this pawn can move. | The f8 bishop can now develop.
Collect your pawn. | Material is level again and the bishop has a good diagonal.
Use the hole White left on the queenside. | The pinned c3 knight has less control over e4.
King safety first. | White will play Qe2 and aim for e4.
King safety first. | Black is fully equal in development and has no bad pieces.`,
{4:'This is the Queen’s Gambit Accepted, a cousin of the Slav.',6:'Black tries to hold on to the pawn. This is the mistake.',7:'White attacks the chain straight away.',8:'Black props it up again.',10:'The a8 rook’s diagonal is now wide open.',11:'The queen attacks the rook. Black must give up a piece to save it.'});

add('kings-indian', `
Start with the queen’s pawn. | White is going to build the largest centre possible.
Develop a knight and stop White’s e-pawn for now. | Black keeps all options open and does not commit a pawn yet.
Take more space with a wing pawn. | It stops Black from playing ...d5 comfortably.
Make room for a bishop on the long diagonal. | Placing a bishop on g7 or b7 like this is called a fianchetto.
Support the coming push to e4. | White now controls both d5 and e4.
Put the bishop on its long diagonal. | It protects the king’s side and presses on d4 from far away.
Take the whole centre. | It looks overwhelming, but every advanced pawn needs protection.
Stop White’s e-pawn from advancing. | It also prepares Black’s own strike in the centre.
Bring out the king’s knight. | It protects d4, watches e5 and gets ready to castle.
Your king has a ready-made shelter. | Black can now attack the centre without worrying about the king.
A quiet bishop move, to clear the way for the king. | White avoids committing too early and waits to see Black’s plan.
Hit the centre at last. | The bishop on g7 is behind this pawn, so opening the position would suit Black.
King safety first. | White is not falling for the pawn on e5.
Put more pressure on d4. | Black practically forces White to decide what to do in the centre.
Close the centre and gain time on the knight. | The pawn chain points to the queenside, so that is where White will play.
Bring the knight to where the attack will be. | The knight often lands on g6, and the f-pawn can advance once the f6 knight moves aside.`,
{12:'Black offers the e5 pawn.',13:'White accepts and trades.',15:'With queens off, White hopes the extra pawn will tell.',17:'White takes the pawn, but the knight stands in the line of the g7 bishop.',18:'The knight takes on e4 and uncovers an attack on White’s knight.',20:'Black has regained everything and has the better bishop.'});

add('nimzo-indian', `
Start with the queen’s pawn. | White would love to follow with e4.
Develop a knight and stop White’s e-pawn. | Everything Black does in this opening is about the e4 square.
Take more space with a wing pawn. | White controls d5 and prepares the knight’s development.
Open the way for your dark-squared bishop. | It keeps the choice between several defences open.
Develop and threaten to take the whole centre. | Avoiding the pin with Nf3 is also common.
Stop e4 with a pin. | Black fights for a light square, e4, with a dark-squared bishop, by removing the knight that covers it.
Quietly open the way for your other bishop. | White accepts the doubled pawns if they come, in return for the bishop pair.
Put the king away early. | Black can now decide on a pawn set-up without worrying.
Put the bishop where it sees h7. | It also adds control of e4.
Claim your share of the centre. | The pawn supports e4 for Black’s knight.
Bring out the king’s knight. | It protects d4 and allows castling.
Attack the centre from a second direction. | Many trades are now possible on c4, d4 and d5, so both sides must count carefully.
King safety first. | The c3 knight is no longer pinned to the king, but it can still be taken.
Bring out your last knight. | It adds an attacker on d4.
Make the bishop decide. | White spends a move in order to get the bishop pair.
Trade, and double White’s pawns. | Moving the bishop away would waste time. The c4 pawn is now a long-term target.
Take back toward the centre. | These pawns are weak in an endgame but strong in the middlegame, as they support the centre.`,
{7:'White avoids doubled pawns by guarding c3 with the queen.',8:'Black claims the centre at once.',9:'White asks the bishop to decide.',11:'White has the bishop pair, but the queen has moved twice.',12:'The knight lands on the key square and attacks the queen.',14:'Black develops and prepares the break.',16:'Black opens the centre while White’s king is still on e1.'});

add('london', `
Start with the queen’s pawn. | You can play the next few moves against almost anything.
Meet White in the middle. | Black may also start with ...Nf6, and White’s set-up stays the same.
Bring out the bishop before you close the door. | If you play e3 first, this bishop stays stuck behind its own pawns.
Develop a knight toward the centre. | It controls e4, where White’s pieces would like to go.
Now close the door behind the bishop. | The pawn supports d4, and the f1 bishop is free.
Challenge the centre from the side. | It also opens the way for ...Qb6 with an attack on b2.
Finish the triangle of pawns. | If Black trades on d4, White can take back with the e-pawn and get an open file.
Add another attacker to d4. | Black develops naturally and keeps ...Qb6 in reserve.
Develop a knight without blocking your c-pawn. | From d2 it can go to f3 or support e4.
Open the way for your other bishop. | It shuts in the c8 bishop, which is why Black sometimes plays ...Bf5 first.
Bring out the second knight. | Once there, supported by the d4 pawn and the f4 bishop, it is hard to remove.
Offer to trade White’s best piece. | Without the London bishop, White’s attack is much weaker.
Step back and invite the trade. | If Black takes, White recaptures with the h-pawn and the rook on h1 comes to life.
King safety first. | Black should still watch h7, because White’s pieces point that way.
Aim at the king. | Together with Ne5 and Qf3 or Qh5 this can become a quick attack.
Find a job for the c8 bishop. | It goes to b7 or a6. On a6 it can trade off White’s attacking bishop.`,
{7:'White puts the knight on c3 instead of playing c3.',8:'Black opens the position.',9:'White now threatens Nb5.',10:'The quiet move that stops it.',12:'Black develops with a healthy game.'});

add('english', `
Start on the side of the board, but keep an eye on the centre. | The f1 bishop will soon join from g2 and control the same squares.
Take the centre White has left free. | Black gains space, and White gets a Sicilian with colours reversed.
Develop and add control of d5. | White will build everything around this light square.
Develop and fight for d5 too. | It also controls e4, so White cannot take over the light squares unopposed.
Attack a pawn as you develop. | It makes Black choose how to protect it.
Defend with a knight. | It also covers d4, a square Black may use later.
Make room for a bishop on the long diagonal. | From g2 the bishop will cover e4, d5 and beyond.
Open the centre before White is fully set up. | It is active, though it gives White’s bishop an open diagonal.
Trade your wing pawn for a centre pawn. | White now has two centre pawns to Black’s one, just as Black does in the Sicilian.
Take back with the knight. | It blocks the diagonal for now, but White will attack it at once.
Complete the fianchetto with a threat. | White threatens to take on d5, because the knight is only protected by the queen.
Move the knight before it is taken. | It is a little out of play here, but it cannot easily be attacked there.
King safety first. | The bishop on g2 also guards the king.
Develop quietly. | Black avoids ...Bc5, where the bishop would be a target for d4 or b4.
A small centre move that frees a bishop. | White waits before pushing d4 and may use the c-file first.
King safety first. | White will play a3 and b4. Black will strengthen the centre with ...Be6 and ...f6.`,
{6:'Black gains space and chases the knight.',7:'The knight attacks the e4 pawn.',8:'Black offers a pawn. If White takes it, ...d5 gives Black a big centre.'});
}
