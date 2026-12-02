import {beforeEach,expect,it,vi} from 'vitest'
const {get,set,request}=vi.hoisted(()=>({get:vi.fn(),set:vi.fn(),request:vi.fn()}))
vi.mock('server-only',()=>({}))
vi.mock('next/headers',()=>({cookies:async()=>({get,set})}))
import {createWishlistActions} from 'nala-wishlist-storefront/server'
const actions=createWishlistActions({getClient:(()=>({request})) as unknown as Parameters<typeof createWishlistActions>[0]['getClient'],getAccessToken:async()=>null,getLocaleOptions:async()=>({country:'gh',locale:'en',headers:{'X-Spree-Channel':'ch_A'}}),withAuthRefresh:async(fn)=>fn({})})
beforeEach(()=>{vi.clearAllMocks();get.mockReturnValue(undefined);request.mockResolvedValue({data:{product_id:'prod_A',sales:37,viewers:24,heartbeat_seconds:30}})})
it('creates an opaque httpOnly visitor cookie and retains native region/channel context',async()=>{
 expect((await actions.getProductActivity('prod_A'))?.sales).toBe(37)
 expect(set).toHaveBeenCalledWith('_spree_product_activity',expect.stringMatching(/^[0-9a-f]{64}$/),expect.objectContaining({httpOnly:true,sameSite:'lax',path:'/',maxAge:86400}))
 expect(request).toHaveBeenCalledWith('POST','/wishlist/activity',expect.objectContaining({country:'gh',locale:'en',headers:expect.objectContaining({'X-Spree-Channel':'ch_A','X-Spree-Wishlist-Activity':expect.stringMatching(/^[0-9a-f]{64}$/)}),body:{product_id:'prod_A'}}))
})
it('reuses an existing browser identity and fails closed for malformed products/offline APIs',async()=>{
 get.mockReturnValue({value:'a'.repeat(64)});await actions.getProductActivity('prod_A');expect(set).not.toHaveBeenCalled()
 request.mockClear();expect(await actions.getProductActivity('../orders')).toBeNull();expect(request).not.toHaveBeenCalled()
 request.mockRejectedValue(new Error('offline'));expect(await actions.getProductActivity('prod_A')).toBeNull()
})

it('uses the native authenticated storefront access context without changing browser identity',async()=>{
 get.mockReturnValue({value:'a'.repeat(64)})
 const authenticated=createWishlistActions({getClient:(()=>({request})) as unknown as Parameters<typeof createWishlistActions>[0]['getClient'],getAccessToken:async()=>'native-session',getLocaleOptions:async()=>({country:'gh',locale:'en'}),withAuthRefresh:async fn=>fn({token:'native-refreshed'})})
 await authenticated.getProductActivity('prod_A')
 expect(request).toHaveBeenCalledWith('POST','/wishlist/activity',expect.objectContaining({token:'native-refreshed',country:'gh',headers:{'X-Spree-Wishlist-Activity':'a'.repeat(64)}}))
 expect(set).not.toHaveBeenCalled()
})
