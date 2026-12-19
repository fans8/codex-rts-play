export function pilotSeed(params){
 const values=params.getAll('screeSeed');
 if(!values.length)return null;
 if(values.length!==1||!['48271','91603'].includes(values[0]))throw Error('Invalid Frontier pilot seed');
 return Number(values[0]);
}
