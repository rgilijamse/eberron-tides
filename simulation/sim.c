// Lineaire ondiepwatervergelingen op een Mercatorrooster (C-rooster), harmonische forcering.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
int main(int c,char**a){ // sim in.bin out.bin nx ny n sigma(rad/s) stepsPerPeriod periods R eq dlam
 int nx=atoi(a[3]),ny=atoi(a[4]),n=atoi(a[5]); double om=atof(a[6]); int sp=atoi(a[7]),np=atoi(a[8]);
 double R=atof(a[9]),eq=atof(a[10]),dl=atof(a[11]); long N=(long)nx*ny; float g=9.81f;
 float *H=malloc(N*4),*lam=malloc(N*4); double *E=malloc(ny*8);
 FILE*f=fopen(a[1],"rb"); if(fread(H,4,N,f)!=N||fread(lam,4,N,f)!=N||fread(E,8,ny,f)!=ny) return 1; fclose(f);
 #define NEW calloc(N,4)
 float *z=NEW,*u=NEW,*v=NEW,*Hu=NEW,*Hv=NEW,*fu=NEW,*fv=NEW,*C=NEW,*S=NEW,*UC=NEW,*US=NEW,*VC=NEW,*VS=NEW;
 double T=2*M_PI/om,dt=T/sp; float *m=malloc(ny*4),*mv=malloc(ny*4),*cor=malloc(ny*4),*corv=malloc(ny*4);
 for(int j=0;j<ny;j++){double y=(eq-j-.5)*dl,yv=(eq-j-1)*dl; m[j]=R*dl/cosh(y); mv[j]=R*dl/cosh(yv); cor[j]=2*7.2722e-5*tanh(y); corv[j]=2*7.2722e-5*tanh(yv);}
 // u[j,i]: tussen i en i+1; v[j,i]: tussen j en j+1 (positief = noord)
 #pragma omp parallel for
 for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){long k=(long)j*nx+i,e=(long)j*nx+(i+1)%nx,s=k+nx;
  if(H[k]>0&&H[e]>0){Hu[k]=.5f*(H[k]+H[e]);fu[k]=1/(1+dt*.5f*(lam[k]+lam[e]));}
  if(j<ny-1&&H[k]>0&&H[s]>0){Hv[k]=.5f*(H[k]+H[s]);fv[k]=1/(1+dt*.5f*(lam[k]+lam[s]));}}
 float *ec=malloc(nx*4),*es=malloc(nx*4); for(int i=0;i<nx;i++){ec[i]=cos(n*(i+.5)*dl);es[i]=sin(n*(i+.5)*dl);}
 long tot=(long)sp*np; float idt=dt;
 for(long t=0;t<tot;t++){ double ph=om*(t+.5)*dt; float cp=cos(ph),spn=sin(ph); float ramp=1; double tt=(double)t/(3*sp); if(tt<1) ramp=.5-.5*cos(M_PI*tt);
  int ana=t>=tot-2L*sp; double pz=om*(t+1)*dt; float zc=cos(pz)/sp,zs=sin(pz)/sp;
  #pragma omp parallel
  {
  #pragma omp for schedule(static)
  for(int j=0;j<ny;j++){long o=(long)j*nx; int jm=j>0?j-1:j; long om_=(long)jm*nx; float q=idt/m[j];
   float *zz=z+o,*uu=u+o,*vv=v+o,*vm=v+om_,*hu=Hu+o,*ff=fu+o; float co=cor[j]*idt*.25f; float A=ramp*E[j];
   #pragma omp simd
   for(int i=0;i<nx-1;i++){ float eqd=A*((ec[i+1]-ec[i])*cp-(es[i+1]-es[i])*spn);
     float vb=vv[i]+vv[i+1]+vm[i]+vm[i+1]; float w=(uu[i]+co*vb-g*q*(zz[i+1]-zz[i]-eqd))*ff[i]; uu[i]=hu[i]>0?w:0; }
   {int i=nx-1; float eqd=A*((ec[0]-ec[i])*cp-(es[0]-es[i])*spn); float vb=vv[i]+vv[0]+vm[i]+vm[0]; float w=(uu[i]+co*vb-g*q*(zz[0]-zz[i]-eqd))*ff[i]; uu[i]=hu[i]>0?w:0;}
  }
  #pragma omp for schedule(static)
  for(int j=0;j<ny-1;j++){long o=(long)j*nx; float q=idt/mv[j]; float *zz=z+o,*zs_=z+o+nx,*uu=u+o,*us=u+o+nx,*vv=v+o,*hv=Hv+o,*ff=fv+o; float co=corv[j]*idt*.25f; float dA=ramp*(E[j]-E[j+1]);
   for(int i=0;i<1;i++){float ub=uu[i]+uu[nx-1]+us[i]+us[nx-1]; float eqd=dA*(ec[i]*cp-es[i]*spn); float w=(vv[i]-co*ub-g*q*(zz[i]-zs_[i]-eqd))*ff[i]; vv[i]=hv[i]>0?w:0;}
   #pragma omp simd
   for(int i=1;i<nx;i++){float ub=uu[i]+uu[i-1]+us[i]+us[i-1]; float eqd=dA*(ec[i]*cp-es[i]*spn); float w=(vv[i]-co*ub-g*q*(zz[i]-zs_[i]-eqd))*ff[i]; vv[i]=hv[i]>0?w:0;}
  }
  #pragma omp for schedule(static)
  for(int j=0;j<ny;j++){long o=(long)j*nx; int up=j>0; float *zz=z+o,*uu=u+o,*vv=v+o,*vn=v+(up?o-nx:o),*hu=Hu+o,*hv=Hv+o,*hn=Hv+(up?o-nx:o); float q=idt/(m[j]*m[j]),mm=m[j],ms=mv[j],mn=up?mv[j-1]:0;
   zz[0]-=q*(mm*(hu[0]*uu[0]-hu[nx-1]*uu[nx-1])+mn*hn[0]*vn[0]-ms*hv[0]*vv[0]);
   #pragma omp simd
   for(int i=1;i<nx;i++) zz[i]-=q*(mm*(hu[i]*uu[i]-hu[i-1]*uu[i-1])+mn*hn[i]*vn[i]-ms*hv[i]*vv[i]);
   if(ana){float*CC=C+o,*SS=S+o,*a1=UC+o,*a2=US+o,*a3=VC+o,*a4=VS+o;
    #pragma omp simd
    for(int i=0;i<nx;i++){CC[i]+=zz[i]*zc;SS[i]+=zz[i]*zs;a1[i]+=uu[i]*zc;a2[i]+=uu[i]*zs;a3[i]+=vv[i]*zc;a4[i]+=vv[i]*zs;}}
  }}
  if(t%(10L*sp)==0&&t){float mx=0;for(long k=0;k<N;k++)if(fabsf(z[k])>mx)mx=fabsf(z[k]);fprintf(stderr,"%ld max %.2f\n",t/sp,mx);if(!(mx<500))return 2;}
 }
 f=fopen(a[2],"wb");fwrite(C,4,N,f);fwrite(S,4,N,f);fwrite(UC,4,N,f);fwrite(US,4,N,f);fwrite(VC,4,N,f);fwrite(VS,4,N,f);fclose(f);return 0;}
