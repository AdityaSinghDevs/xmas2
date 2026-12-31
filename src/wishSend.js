// her wish goes to Aditya by Netlify Forms (the hidden "wish" form in index.html). Silent: nothing shows on the page.
// Sent once per wish per visit, never from the dev server. A failed send is tried again when the ride starts.
export function sendWish(wish) {
  try {
    if (!wish || import.meta.env.DEV || sessionStorage.getItem('wish-sent') === wish) return
    sessionStorage.setItem('wish-sent', wish)
    const retry = () => sessionStorage.removeItem('wish-sent')
    fetch('/', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'wish', wish }).toString() }).then(r => { if (!r.ok) retry() }).catch(retry)
  } catch {}
}
