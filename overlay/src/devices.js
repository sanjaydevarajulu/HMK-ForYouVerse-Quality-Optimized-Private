export async function changePush(save,enable,key){
 if(!('serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window))throw Error('Install on a supported device first.')
 const reg=await navigator.serviceWorker.ready
 let sub=await reg.pushManager.getSubscription()
 const device=localStorage.getItem('hmk-device')||crypto.randomUUID()
 if(enable){
  if(!key)throw Error('Background reminders are pending owner setup.')
  if(await Notification.requestPermission()!=='granted')throw Error('Permission was not granted.')
  sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
  localStorage.setItem('hmk-device',device)
  await save('subscription',{device,enabled:true,subscription:sub.toJSON()})
 }else{
  if(sub)await sub.unsubscribe()
  await save('subscription',{device,enabled:false})
  localStorage.removeItem('hmk-device')
 }
 return enable?'Subscription saved. Delivery depends on the scheduler.':'Reminders disabled.'
}
