const {sin,cos,abs,hypot,PI}=Math, tau=PI*2;
export const river=x=>27+1.25*sin(x*.24), bridge=x=>Math.min(abs(x-11),abs(x+11));
export const rise=(x,z)=>bridge(x)<1.4?2.86*Math.max(0,cos(Math.min(1,abs(z-river(x))/6.5)*PI/2))**2:0;
export const deck=x=>4*Math.min(1,Math.max(0,(x-21)/10));
export const lake=(x,z)=>hypot((x+28)/4.7,(z-9)/3.8);
export function walkable(x,z){
 if(hypot(x,z)>37.45||lake(x,z)<1.06)return false;
 if(abs(z-river(x))<2.5&&bridge(x)>.85)return false;
 if(rise(x,z)>.16&&bridge(x)>.85)return false;
 if(x>21&&abs(z)<1.5&&abs(z)>1.02)return false;
 if(x>33.5&&abs(z)<1.5)return false;
 if(hypot(x-23,z+22)<4.15 && !(abs(x-23)<1.18&&z>=-22.6))return false;
 return true;
}
export function elevation(x,z){return abs(z)<1.1&&x>21?deck(x):rise(x,z)}
export const stops=[
 ['Crystal River',-5,23.1,'Start boat ride'],['Moon Garden',-28,13.5,'Sit by the lake'],
 ['Royal Sakura',0,-24,'Circle the tree'],['Butterfly Garden',-26,-9,'Follow the gold wings'],
 ['Sky Walk',32,0,'Look across the valley'],['Waterfall Cave',23,-19,'Explore the grotto'],
 ['Palace Terrace',10,-28,'View the palace'],['Firefly Forest',28,10,'Call the fireflies'],
 ['Bloom Meadow',-20,19,'Wake the flowers'],['Sunset Seat',0,33,'Watch sunset'],['Flower Maze',-29,4.6,'Walk the maze']];
import {track} from './expedition.js';
const route=track([
 [0,-38,32,45,0,6,-12],[5,-30,16,31,-16,3,12],[12,-20,9,34,-9,1,26],
 [17,0,7,35,9,1,27],[20,18,11,22,14,1,0],[25,18,7,2,14,2,-4],
 [28,10,15,-6,0,7,-29],[33,-8,12,-8,0,7,-29],[36,-17,11,-22,-15,2,-10],
 [40,-19,15,8,6,2,7],[44,14,14,15,30,3,0],[48,31,11,-9,23,4,-22],
 [52,14,16,-12,9,7,-44],[56,2,21,12,-13,1,14],[60,-9,4,19,-14,1,14]
]);
export const rail=t=>route(t,[]);

// Guide the maze walk through every opening. A shortest path to the exit alone
// would simply take the path around the perimeter.
export const mazeTrail=[[-29,4.6],[-25.65,4.4],[-25.65,1.95],[-32.35,1.95],
 [-32.35,-.15],[-25.65,-.15],[-25.65,-2.25],[-32.35,-2.25],[-32.35,-4.65],
 [-29,-5.5]].map(([x,z])=>({x,z}));
