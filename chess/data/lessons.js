// Step: t text, f position (FEN), a arrows, h highlighted squares,
// do: moves the reader plays (odd entries are the replies; "|" separates accepted moves), ok: message on success.
window.LESSONS = [
{id:'pieces',name:'How the pieces move',level:'Basics',about:'Six pieces, six ways to travel.',steps:[
 {t:'The rook moves in straight lines, as far as it likes. Take the pawn on d5.',f:'7k/8/8/3p4/8/8/8/K2R4 w - - 0 1',a:'d1d5',do:'Rxd5',ok:'You capture by landing on the enemy piece’s square.'},
 {t:'The bishop moves diagonally and never leaves its colour. Take the pawn on b6.',f:'7k/8/1p6/8/8/4B3/8/K7 w - - 0 1',a:'e3b6',do:'Bxb6',ok:'A dark-squared bishop stays on dark squares for the whole game.'},
 {t:'The queen combines rook and bishop. She is the strongest piece. Take the pawn on h5.',f:'k7/8/8/7p/8/8/8/K2Q4 w - - 0 1',a:'d1h5',do:'Qxh5',ok:'Straight or diagonal, any distance.'},
 {t:'The knight moves in an L: two squares one way, then one to the side. It is the only piece that jumps over others. Take the pawn on d5.',f:'7k/8/8/3p4/5N2/8/8/K7 w - - 0 1',h:'d5 d3 e6 e2 g6 g2 h5 h3',do:'Nxd5',ok:'A knight always lands on the opposite colour from where it started.'},
 {t:'The king moves one square in any direction, but never onto an attacked square. Take the pawn on d2.',f:'7k/8/8/8/8/8/3p4/4K3 w - - 0 1',a:'e1d2',do:'Kxd2',ok:'The pawn was unprotected, so the king could take it safely.'},
 {t:'Pawns move straight ahead, one square, or two from their starting square. They capture diagonally. Take either pawn.',f:'7k/8/8/3p1p2/4P3/8/8/K7 w - - 0 1',a:'e4d5 e4f5',do:'exd5|exf5',ok:'Pawns are the only piece that captures differently from how it moves.'}]},
{id:'special-moves',name:'Castling, en passant, promotion',level:'Basics',about:'The three rules people forget.',steps:[
 {t:'Castling moves two pieces at once. The king goes two squares toward a rook, and the rook hops over it. Move the king from e1 to g1.',f:'4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1',a:'e1g1',do:'O-O',ok:'You may castle only if neither piece has moved, the squares between are empty, and the king is not in, passing through or landing in check.'},
 {t:'Black just played the d-pawn two squares, landing beside yours. You may capture it as if it had moved only one. This is en passant, and you must do it right away or not at all.',f:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',a:'e5d6',do:'exd6',ok:'Your pawn lands on d6 and the black pawn on d5 disappears.'},
 {t:'A pawn that reaches the far end must become a queen, rook, bishop or knight. Promote to a queen.',f:'8/P6k/8/8/8/8/8/K7 w - - 0 1',a:'a7a8',do:'a8=Q',ok:'You can have more than one queen.'},
 {t:'A queen is nearly always right, but not here. Which piece attacks the king and queen at the same time?',f:'8/2P1k3/1q6/8/8/8/8/7K w - - 0 1',do:'c8=N+ Kd7 Nxb6+',ok:'Promoting to anything but a queen is called underpromotion.'}]},
{id:'check-and-mate',name:'Check, checkmate, stalemate',level:'Basics',about:'How games are won, and how wins slip away.',steps:[
 {t:'Your king is in check from the rook. You can move away, block, or capture the attacker. Block with the bishop.',f:'4r1k1/5ppp/8/8/8/8/3B1PPP/4K3 w - - 0 1',a:'e8e1',do:'Be3',ok:'Move, block or capture: always look at all three.'},
 {t:'Checkmate is a check with no escape. Finish the game with the rook.',f:'6k1/5ppp/8/8/8/8/8/K2R4 w - - 0 1',do:'Rd8#',ok:'The king is walled in by its own pawns.'},
 {t:'The queen often mates right beside the king, as long as a friend protects her. Find mate.',f:'7k/8/5K2/8/8/8/6Q1/8 w - - 0 1',do:'Qg7#',ok:'The king cannot take a protected queen.'},
 {t:'This is stalemate. It is Black’s turn, Black is not in check, and Black has no legal move. The game is a draw, even though White is a queen up.',f:'7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',h:'g8 g7 h7'},
 {t:'Win this one without giving stalemate. There is a mate in one.',f:'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1',do:'Qc8#',ok:'When you are far ahead, ask each move: does my opponent still have a legal move?'}]},
{id:'piece-values',name:'What the pieces are worth',level:'Basics',about:'Trade well and you win games.',steps:[
 {t:'As a rough guide: pawn 1, knight 3, bishop 3, rook 5, queen 9. The king has no price. Your bishop attacks two things. Take the one that wins the most.',f:'6k1/5ppp/r7/8/8/3B4/5PPP/6K1 w - - 0 1',a:'d3a6 d3h7',do:'Bxa6',ok:'A free rook is worth 5. On h7 you would win a pawn and lose the bishop.'},
 {t:'The rook on f8 is protected. Should the bishop take it anyway?',f:'5rk1/5ppp/8/2B5/8/8/5PPP/6K1 w - - 0 1',do:'Bxf8',ok:'Black takes back, but you gave 3 and got 5. This is called winning the exchange.'},
 {t:'Before you capture, count. Attackers on d5: your knight and rook. Defenders: the e6 pawn. Taking with the knight gives up 3 for 1, even though you have more attackers.',f:'6k1/5ppp/4p3/3p4/8/2N5/5PPP/3R2K1 w - - 0 1',a:'c3d5 d1d5',h:'e6'}]},
{id:'forks',name:'Forks',level:'Tactics',about:'One piece attacks two targets.',steps:[
 {t:'Knights are the best forkers. Attack the king and rook together, then collect.',f:'r3k3/8/8/1N6/8/8/4P3/4K3 w - - 0 1',do:'Nc7+ Kd7 Nxa8',ok:'The king had to move, so the rook was lost.'},
 {t:'Pawns fork too, and nobody wants to trade a rook for a pawn. Hit both black pieces.',f:'6k1/5pp1/2n1r2p/8/3P4/7P/5PP1/R5K1 w - - 0 1',do:'d5',ok:'Two pieces attacked, only one can be saved.'},
 {t:'The queen forks in every direction. Look for a check that also attacks a loose piece.',f:'8/5ppk/7p/8/1b6/8/4QPPP/6K1 w - - 0 1',do:'Qe4+ g6 Qxb4',ok:'Loose pieces drop off. Any unprotected piece is a target.'}]},
{id:'pins-and-skewers',name:'Pins and skewers',level:'Tactics',about:'Two enemy pieces on one line.',steps:[
 {t:'A pinned piece cannot move without exposing something behind it. Pin the knight to its king.',f:'4k3/5p2/4n3/8/8/8/5PPP/R5K1 w - - 0 1',do:'Re1',ok:'A pin against the king is absolute: moving the knight off the line would be illegal.'},
 {t:'Now use the pin. Attack the piece that cannot run away with something cheap.',f:'4k3/8/4n3/8/5P2/8/6PP/4R1K1 w - - 0 1',do:'f5',ok:'Pin, then pile up. The knight is lost.'},
 {t:'A pin against the queen is relative. The f6 knight may legally move, but then the bishop takes the queen.',f:'rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq - 1 4',a:'g5d8'},
 {t:'A skewer is a pin in reverse: the more valuable piece is in front. Check the king and win what is behind it.',f:'3q4/8/8/3k4/8/8/6PP/R5K1 w - - 0 1',do:'Rd1+ Ke4 Rxd8',ok:'The king steps aside and the queen falls.'}]},
{id:'discovered-attacks',name:'Discovered attacks',level:'Tactics',about:'Move one piece, unleash another.',steps:[
 {t:'Your queen faces Black’s queen, with your own bishop in between. Move the bishop with check.',f:'r1b1kb1r/pp3ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQK2R w KQkq - 0 1',do:'Bb5+ Bd7 Qxd4|Bxd7+',ok:'Black must answer the check, so the queen is lost.'},
 {t:'In a double check two pieces give check at once. The king must move. Win the queen.',f:'4k3/pp3p1p/8/3q4/4N3/8/5PPP/4R1K1 w - - 0 1',do:'Nf6+|Nc3+ Kd8 Nxd5',ok:'A double check cannot be blocked, and capturing one attacker leaves the other.'}]},
{id:'mating-patterns',name:'Checkmate patterns',level:'Tactics',about:'Learn the shapes and you will spot them in your own games.',steps:[
 {t:'Back-rank mate. The king is stuck behind its pawns. Trade your way in.',f:'r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1',do:'Qxd8+ Rxd8 Rxd8#',ok:'Giving up the queen was worth it: two attackers against one defender.'},
 {t:'Smothered mate. Give up the queen so Black’s own rook takes away the last escape square.',f:'r6k/6pp/7N/8/2Q5/8/6PP/7K w - - 0 1',do:'Qg8+ Rxg8 Nf7#',ok:'Only a knight can deliver this one.'},
 {t:'The ladder. Two rooks push the king to the edge, one rank at a time.',f:'8/4k3/6R1/7R/8/8/8/K7 w - - 0 1',do:'Rh7+ Ke8 Rg8#',ok:'One rook guards a rank while the other gives check.'},
 {t:'Queen and bishop battery. The bishop protects the queen as she lands on h7.',f:'r4rk1/5ppp/8/8/8/3Q4/2B2PPP/6K1 w - - 0 1',do:'Qxh7#',ok:'A knight on f6 normally guards h7. When it is gone, look for this.'}]},
{id:'opening-principles',name:'How to start a game',level:'Strategy',about:'Three habits that beat memorising.',steps:[
 {t:'Take the centre. Pieces in the middle reach more squares. Push a centre pawn two squares.',f:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',h:'d4 e4 d5 e5',do:'e4|d4',ok:'Both moves also open a path for a bishop.'},
 {t:'Develop your pieces, and make threats while you do it. Bring out a knight that attacks the e5 pawn.',f:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',do:'Nf3',ok:'Aim to move each piece once before you move any piece twice.'},
 {t:'Castle early, usually within the first ten moves.',f:'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5',do:'O-O',ok:'The king is tucked away and the rook joins the game.'},
 {t:'You are Black. White’s early queen threatens mate on f7. Chase her away, then develop with a gain of time.',f:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',a:'h5f7 c4f7',do:'g6 Qf3 Nf6',ok:'White’s queen has moved twice. You have two knights out and no problems.'}]},
{id:'pawn-structure',name:'Pawn structure',level:'Strategy',about:'Pawns can’t move back, so their shape decides your plan.',steps:[
 {t:'A passed pawn has no enemy pawn ahead of it or on the files beside it. White’s d-pawn is passed and ties Black down.',f:'3r2k1/pp3ppp/8/3P4/8/8/PP3PPP/3R2K1 w - - 0 1',h:'d5 d6 d7 d8'},
 {t:'An isolated pawn has no friendly pawn beside it, so only pieces can defend it. The square in front of it is a perfect home for a knight.',f:'3r2k1/pp3ppp/4pn2/8/3P4/2N5/PP3PPP/3R2K1 b - - 0 1',a:'d8d4',h:'d5'},
 {t:'An outpost is a square no enemy pawn can attack. Settle your knight on one.',f:'r2r2k1/pp3p1p/3p2p1/4p3/4P3/2N5/PPP2PPP/R2R2K1 w - - 0 1',do:'Nd5',ok:'From d5 the knight presses c7 and f6, and it holds back the d6 pawn.'},
 {t:'The breakthrough. White’s three pawns face three, and one will queen. Sacrifice to open a path.',f:'7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1',do:'b6 axb6 c6 bxc6 a6',ok:'Two pawns given up, and nobody can catch the a-pawn.'}]},
{id:'active-pieces',name:'Active pieces',level:'Strategy',about:'A plan for when there is nothing to attack.',steps:[
 {t:'Rooks need open files. Put one on a file with no pawns.',f:'r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R4RK1 w - - 0 1',h:'d1 e1',do:'Rfe1|Rae1|Rfd1|Rad1',ok:'From an open file the rook can enter Black’s position.'},
 {t:'The seventh rank is a rook’s dream: it attacks pawns that cannot defend each other. Go there.',f:'5rk1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1',do:'Rd7',ok:'The b7 pawn is under attack and the black king is confined.'},
 {t:'A bishop is bad when its own pawns sit on its colour. Black’s bishop on d7 is stuck behind e6 and d5. White’s bishop on d3 has open lines.',f:'6k1/pp1b1ppp/4p3/3pP3/3P4/3B4/PP3PPP/6K1 w - - 0 1',h:'e6 d5 f7',a:'d3h7 d3a6'}]},
{id:'king-and-pawn',name:'King and pawn endings',level:'Endgames',about:'The endings every other ending turns into.',steps:[
 {t:'Can Black’s king catch the pawn? Draw a square from the pawn to the last rank. The king is far outside it, so just run.',f:'8/8/8/P7/8/8/7k/K7 w - - 0 1',h:'a5 b5 c5 d5 d6 d7 d8 a8',do:'a6 Kg3 a7 Kf4 a8=Q',ok:'This is the rule of the square. It saves a lot of counting.'},
 {t:'When kings face each other with one square between them, the side not to move has the opposition. Take it.',f:'8/4k3/8/8/4K3/4P3/8/8 w - - 0 1',do:'Ke5',ok:'Black must step aside and your king gets in front of the pawn.'},
 {t:'You are Black and need a draw. Only one retreat works: go straight back, so you can face the white king wherever it goes.',f:'8/4k3/4P3/3K4/8/8/8/8 b - - 0 1',do:'Ke8 Kd6 Kd8 e7+ Ke8',ok:'White must give up the pawn or play Ke6 with stalemate.'}]},
{id:'rook-endings',name:'Two rook endings to know',level:'Endgames',about:'One wins, one draws. Rook endings are the most common of all.',steps:[
 {t:'The Lucena position. Your king is stuck in front of the pawn. Build a bridge: bring the rook to the fourth rank so it can block checks later.',f:'1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1',do:'Rd4 Ra1 Kc7 Rc1+ Kb6 Rb1+ Kc6 Rc1+ Kb5 Rb1+ Rb4',ok:'The rook blocks the last check and the pawn queens.'},
 {t:'The Philidor position. You are Black, a pawn down. Hold the sixth rank so the white king cannot advance. When the pawn moves up, drop back and give checks from behind.',f:'4k3/R7/8/3KP3/8/8/8/1r6 b - - 0 1',do:'Rb6 e6 Rb1 Kd6 Rd1+',ok:'With the pawn on e6 the king has nowhere to hide from the checks. It is a draw.'}]},
{id:'basic-mates',name:'Queen mate and rook mate',level:'Endgames',about:'Finish the games you have already won.',steps:[
 {t:'A queen alone can shrink the king’s box. Place her a knight’s move away from the king. She cannot be attacked, and the king loses space.',f:'8/8/8/3k4/8/8/8/K6Q w - - 0 1',h:'f4 b4 c3 e3 c7 e7 b6 f6'},
 {t:'With the king on the edge, bring your own king close. Now give mate.',f:'3k4/8/3K4/8/8/8/8/7Q w - - 0 1',do:'Qh8#',ok:'Your king covers the three squares in front.'},
 {t:'A rook mates the same way: kings face to face, rook on the edge.',f:'3k4/8/3K4/8/8/8/8/7R w - - 0 1',do:'Rh8#',ok:'If the kings are not lined up yet, make a waiting move with the rook.'}]}
];
