// Every carol here is traditional and in the public domain.
// line = [words, notes]. "-" splits syllables, "_" holds the last syllable over another note.
// note = pitch:beats (1 beat if left out). chords = name:beats, starting after `pickup` beats.
const SONGS=[
{house:'Berry',title:'We Wish You a Merry Christmas',color:0xff5f74,spb:.42,pickup:1,lines:[
['We wish you a mer-ry Christ-mas,','D4 G4 G4:.5 A4:.5 G4:.5 F#4:.5 E4 E4'],
['We wish you a mer-ry Christ-mas,','E4 A4 A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4'],
['We wish you a mer-ry Christ-mas','D4 B4 B4:.5 C5:.5 B4:.5 A4:.5 G4 E4'],
['And a hap-py New Year!','D4:.5 D4:.5 E4 A4 F#4 G4:2'],
['Good ti-dings we bring to you and your kin,','D4 G4 G4 G4 F#4:2 F#4 G4 F#4 E4 D4:2'],
['Good ti-dings for Christ-mas and a hap-py New Year!','A4 B4 A4 G4 D5 D4 D4:.5 D4:.5 E4 A4 F#4 G4:3']],
chords:'G:3 C:3 A:3 D:3 B:3 Em:3 D:3 G:3 G:3 D:3 A:3 D:3 G:3 G:3 D:3 G:3'},
{house:'Cookie',title:'Jingle Bells',color:0xffa63d,spb:.4,pickup:0,lines:[
['Jin-gle bells, jin-gle bells,','E4 E4 E4:2 E4 E4 E4:2'],['Jin-gle all the way!','E4 G4 C4:1.5 D4:.5 E4:4'],
['Oh what fun it is to ride','F4 F4 F4:1.5 F4:.5 F4 E4 E4'],['In a one-horse o-pen sleigh, hey!','E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2'],
['Jin-gle bells, jin-gle bells,','E4 E4 E4:2 E4 E4 E4:2'],['Jin-gle all the way!','E4 G4 C4:1.5 D4:.5 E4:4'],
['Oh what fun it is to ride','F4 F4 F4:1.5 F4:.5 F4 E4 E4'],['In a one-horse o-pen sleigh!','E4:.5 E4:.5 G4 G4 F4 D4 C4:4']],
chords:'C:16 F:4 C:4 G:4 G:4 C:16 F:4 C:4 G:4 C:4'},
{house:'Mushroom',title:'Deck the Halls',color:0x43c08a,spb:.46,pickup:0,lines:[
['Deck the halls with boughs of hol-ly,','G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4'],['Fa la la la la, la la la la!','D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2'],
["'Tis the sea-son to be jol-ly,",'G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4'],['Fa la la la la, la la la la!','D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2']],
chords:'C:8 G:2 C:2 G:2 C:2 C:8 G:2 C:2 G:2 C:2'},
{house:'Pine',title:'O Christmas Tree',color:0x4aa3ff,spb:.6,pickup:1,lines:[
['O Christ-mas tree, O Christ-mas tree,','D4 G4:.75 G4:.25 G4:1.5 A4:.5 B4:.75 B4:.25 B4:1.5'],['How love-ly are your branch-es!','B4:.5 A4:.5 B4:.5 C5 F#4 A4 G4'],
['O Christ-mas tree, O Christ-mas tree,','D4 G4:.75 G4:.25 G4:1.5 A4:.5 B4:.75 B4:.25 B4:1.5'],['How love-ly are your branch-es!','B4:.5 A4:.5 B4:.5 C5 F#4 A4 G4:2']],
chords:'G:3 Em:3 D:3 G:3 G:3 Em:3 D:3 G:3'},
{house:'Star',title:'Silent Night',color:0xa27bff,spb:.45,pickup:0,lines:[
['Si-_-lent night, ho-_-ly night,','G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3'],['All is calm, all is bright','D5:2 D5 B4:3 C5:2 C5 G4:3'],
['Round yon vir-_-gin moth-er and child,','A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3'],['Ho-ly in-fant so ten-der and mild,','A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3'],
['Sleep in heav-en-ly peace, _','D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3'],['Sleep _ in heav-en-ly peace.','C5 G4 E4 G4:1.5 F4:.5 D4 C4:3']],
chords:'C:12 G:6 C:6 F:6 C:6 F:6 C:6 G:6 C:9 G:3 C:3'}];
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
SONGS.forEach(s=>{let at=0;s.notes=[];s.lines=s.lines.map(([words,tune],li)=>{
 const syl=words.split(' ').flatMap(w=>w.split('-').map((t,i,a)=>({t,end:i==a.length-1}))),start=at;
 const ns=tune.split(' ').map((x,i)=>{const [p,d]=x.split(':'),b=(+d||1)*s.spb,n={at,d:b,line:li,i,m:SEMI[p[0]]+(p[1]=='#'?1:0)+12*(+p.slice(-1)+1)};at+=b;s.notes.push(n);return n});
 if(ns.length!=syl.length)throw Error(s.title+' line '+li+': '+ns.length+' notes, '+syl.length+' syllables');
 return{start,syl,ns}});s.len=at;let c=s.pickup;
 s.chordList=s.chords.split(' ').map(x=>{const [n,b]=x.split(':'),r=SEMI[n[0]],o={at:c*s.spb,beats:+b,tones:[r,r+(n[1]=='m'?3:4),r+7]};c+=+b;return o})});
if(typeof module!='undefined')module.exports=SONGS;
