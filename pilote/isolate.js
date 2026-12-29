// Keep the experimental ride out of the player's normal save slot.
// Only the pilot window sees this in-memory store.
{
  const memory=new Map([['casa.settings',JSON.stringify({lang:'fr',cam:'first',hour:14})]]);
  Object.defineProperty(window,'localStorage',{configurable:true,value:{
    getItem:key=>memory.get(key)??null,
    setItem:(key,value)=>memory.set(key,String(value)),
    removeItem:key=>memory.delete(key)
  }});
}
