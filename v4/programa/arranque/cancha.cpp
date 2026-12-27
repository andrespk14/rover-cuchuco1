// Lleva el programa de verdad (logica.h) por una cancha simulada, 500 veces: motores distintos, pasto que lo desvia y GPS con error.
// g++ -O2 -o cancha cancha.cpp && ./cancha 20 0.24 1     distancia (m), velocidad (m/s), giroscopio (1) o solo GPS (0)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <random>
#include <vector>
#include <algorithm>
#include "logica.h"
int main(int c,char**v){std::mt19937 R(7);std::normal_distribution<double> N(0,1);std::uniform_real_distribution<double> Un(0,1);
 double D=atof(v[1]),V=atof(v[2]);bool gir=atoi(v[3]);int n=500,ll=0;std::vector<double> fin,tt;
 for(int k=0;k<n;k++){Rover r;Lectura l;r.seguir(0,0);double x=0,y=0,ps=Un(R)*6.283,b=Un(R)*6.283,gx=D*cos(b),gy=D*sin(b),kd=1+.05*N(R),ki=1+.05*N(R),ex=2.12*N(R),ey=2.12*N(R),vx=0,vy=0,nx=0,ny=0,sesgo=.1*N(R),p=0;uint32_t t=0;
  for(;t<181000&&r.e==RODANDO;t+=5){Orden o=r.paso(t,l);l.nuevo=false;double dt=.005,vd=V*o.der*kd,vi=V*o.izq*ki,vf=(vd+vi)/2;p+=(-p/.5)*dt+.25*sqrt(dt)*N(R);double w=(vd-vi)/.15*.7+p*V/.24;double x0=x,y0=y;x+=vf*cos(ps)*dt;y+=vf*sin(ps)*dt;ps+=w*dt;vx+=((x-x0)/dt-vx)*dt;vy+=((y-y0)/dt-vy)*dt;
   if(gir)l.giro=w*57.2958*1.02+sesgo+.3*N(R);
   if(t%1000==0&&t>5000){double a=exp(-1/120.);ex=a*ex+sqrt(1-a*a)*2.12*N(R);ey=a*ey+sqrt(1-a*a)*2.12*N(R);nx=.7*nx+.714*.07*N(R);ny=.7*ny+.714*.07*N(R);double px=x+ex+.15*N(R),py=y+ey+.15*N(R),ux=vx+nx,uy=vy+ny;l.vel=hypot(ux,uy);double cu=atan2(ux,uy)*57.2958;if(cu<0)cu+=360;l.rumbo=l.vel>.1?cu:NAN;l.dist=hypot(gx-px,gy-py);double m=atan2(gx-px,gy-py)*57.2958;l.meta=m<0?m+360:m;l.este=px-gx;l.norte=py-gy;l.nuevo=true;}}
  double e=hypot(gx-x,gy-y);fin.push_back(e);tt.push_back(t/1000.);ll+=r.e==TERMINO&&t<180000;}
 std::sort(fin.begin(),fin.end());std::sort(tt.begin(),tt.end());printf("%s a %2.0f m, %.2f m/s: se detiene en la meta %3d de %d; queda a %.1f m (la mitad), %.1f m (9 de 10); tarda %.0f s (la mitad)\n",gir?"giroscopio":"solo GPS  ",D,V,ll,n,fin[n/2],fin[n*9/10],tt[n/2]);}
