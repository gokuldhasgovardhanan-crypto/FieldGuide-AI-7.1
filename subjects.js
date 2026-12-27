function subject60(q){
 const words=concepts60(q).join(' ')
 if(!words)return
 const index=subjects60.findIndex(set=>set.some(x=>concepts60(x).join(' ')===words))
 if(index<0)return
 return {id:'EX-'+index,category:'Learning',q:subjects60[index][0],a:''}
}
