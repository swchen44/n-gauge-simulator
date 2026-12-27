import type {V3} from '../../core/geometry.ts'

// The exposed cliff follows jittered triangles instead of the original noise
// function. Retain the exact diagonal while planting the trees, then let this
// short-lived grid go. Also works where the rounded ends squeeze the columns.
export class Turf {
  private xyz:Float32Array
  private diagonal:Uint8Array
  private columns:number[]
  private stride:number
  constructor(columns:number[],stride:number){
    this.columns=columns
    this.stride=stride
    const size=stride*columns.length
    this.xyz=new Float32Array(3*size)
    this.diagonal=new Uint8Array(size)
  }
  put(i:number,j:number,p:V3){
    this.xyz.set(p,3*(i*this.stride+j))
  }
  split(i:number,j:number){
    this.diagonal[i*this.stride+j]=1
  }
  // Visit precisely the faces the sculptor chose, including the edge
  // of the curved fascia. The waterline and its returns share vertices.
  triangles(x0:number,z0:number,x1:number,z1:number,emit:(a:V3,b:V3,c:V3)=>void){
    const {xyz:q,stride:n}=this
    const point=(i:number):V3=>[q[3*i],q[3*i+1],q[3*i+2]]
    for(let i=1;i<this.columns.length;i++){
      if(this.columns[i]+2<x0||this.columns[i-1]-2>x1)continue
      for(let j=1;j<n;j++){
        const k=(i-1)*n+j-1
        if(q[3*k+2]>z1+8||q[3*(k+1)+2]<z0-8)continue
        const a=point(k),b=point(k+1),c=point(k+n+1),d=point(k+n)
        if(this.diagonal[k]){emit(a,b,c);emit(a,c,d)}
        else{emit(a,b,d);emit(b,c,d)}
      }
    }
  }
  surface(x:number,z:number,expected:number){
    const {xyz:q,columns,stride:n}=this
    const at=(a:number,b:number,c:number)=>{
      a*=3;b*=3;c*=3
      const dx=x-q[a],dz=z-q[a+2]
      const u=q[b]-q[a],v=q[b+2]-q[a+2],s=q[c]-q[a],t=q[c+2]-q[a+2]
      const det=u*t-v*s
      if(!det)return
      const k=(dx*t-dz*s)/det,m=(dz*u-dx*v)/det
      if(k>=-1e-6&&m>=-1e-6&&k+m<=1.000001)return q[a+1]+k*(q[b+1]-q[a+1])+m*(q[c+1]-q[a+1])
    }
    let lo=0,hi=columns.length-1
    while(hi>lo+1){
      const mid=(lo+hi)>>1
      if(columns[mid]>x)hi=mid
      else lo=mid
    }
    for(let i=Math.max(lo-1,0);i<=Math.min(hi,columns.length-2);i++){
      const first=i*n
      let a=0,b=n-1
      while(a+1<b){
        const mid=(a+b)>>1
        if(q[(first+mid)*3+2]>z)b=mid
        else a=mid
      }
      for(let j=Math.max(0,a-3);j<=Math.min(n-2,b+2);j++){
        const k=first+j
        const y=this.diagonal[k]?at(k,k+1,k+n+1)??at(k,k+n+1,k+n):
          at(k,k+1,k+n)??at(k+1,k+n+1,k+n)
        if(y!==undefined)return y
      }
    }
    return expected
  }
}
