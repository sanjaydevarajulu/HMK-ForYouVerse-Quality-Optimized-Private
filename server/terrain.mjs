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
