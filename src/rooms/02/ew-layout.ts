// EW I. One frosted vestibule pane at either end of the first-class car,
// one at the rear of the second-class car. Keep the seat origin away from
// a mullion and derive the limits of the aisle from the same end walls.
export function ewLayout(first:boolean){
  const n=first?6:9,spacing=first?13.369:9.977,w=first?9.61:8.019
  const mid=first?0:4.269,dx=first?2.919:2.072
  const panes=Array.from({length:n},(_,i)=>({x:mid+(i-(n-1)/2)*spacing,w}))
  const rows=panes.flatMap(({x})=>[x-dx,x+dx])
  const seat=panes[n>>1].x-dx
  const start=first?-41.711:-40.849,end=first?41.711:49.467
  return {panes,rows,seat,start,end,minX:start+3.11,maxX:end-3.11}
}
