import {act,cleanup,render,screen} from '@testing-library/react'
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest'
import {ProductActivityProvider,useProductActivity} from 'nala-wishlist-storefront/activity'
import {validDisplayRange} from './display-contract'
function Count(){const activity=useProductActivity();return <output>{activity?.viewers??'hidden'}</output>}
function page(load:(id:string)=>Promise<import('nala-wishlist-storefront/activity-types').ProductActivity|null>,contextKey='gh',productId='prod_A') {return <ProductActivityProvider load={load} productId={productId} contextKey={contextKey}><Count/></ProductActivityProvider>}
beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(new Date('2026-11-29T16:00:00Z'));Object.defineProperty(document,'hidden',{configurable:true,value:false})})
afterEach(()=>{cleanup();vi.useRealTimers();vi.unstubAllGlobals()})
describe('product activity lifecycle',()=>{
 it('sends one request per interval, pauses hidden tabs and resumes without a burst',async()=>{
  const load=vi.fn().mockResolvedValue({product_id:'prod_A',sales:37,viewers:24,heartbeat_seconds:30})
  render(page(load));await act(async()=>{});expect(load).toHaveBeenCalledTimes(1);expect(screen.getByText('24')).toBeTruthy()
  await act(async()=>{await vi.advanceTimersByTimeAsync(30_000)});expect(load).toHaveBeenCalledTimes(2)
  Object.defineProperty(document,'hidden',{configurable:true,value:true})
  await act(async()=>{await vi.advanceTimersByTimeAsync(120_000)});expect(load).toHaveBeenCalledTimes(2)
  Object.defineProperty(document,'hidden',{configurable:true,value:false})
  await act(async()=>{document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'))});expect(load).toHaveBeenCalledTimes(3)
 })
 it('discards an old product/market response and removes stale counts on failure',async()=>{
  let resolveOld:(v:import('nala-wishlist-storefront/activity-types').ProductActivity)=>void=()=>{}
  const old=new Promise<import('nala-wishlist-storefront/activity-types').ProductActivity>(resolve=>{resolveOld=resolve})
  const load=vi.fn().mockReturnValueOnce(old).mockResolvedValueOnce({product_id:'prod_B',sales:null,viewers:7,heartbeat_seconds:30}).mockRejectedValue(new Error('offline'))
  const ui=render(page(load));ui.rerender(page(load,'us','prod_B'));await act(async()=>{});expect(screen.getByText('7')).toBeTruthy()
  await act(async()=>resolveOld({product_id:'prod_A',sales:37,viewers:99,heartbeat_seconds:30}));expect(screen.queryByText('99')).toBeNull()
  await act(async()=>{await vi.advanceTimersByTimeAsync(30_000)});expect(screen.getByText('hidden')).toBeTruthy()
 })
 it('stops polling outside the product area and after unmount',async()=>{
  let notify:IntersectionObserverCallback=()=>{}
  vi.stubGlobal('IntersectionObserver',class {constructor(callback:IntersectionObserverCallback){notify=callback} observe(){} disconnect(){}})
  const load=vi.fn().mockResolvedValue(null);const ui=render(page(load));await act(async()=>{})
  act(()=>notify([{isIntersecting:false}] as IntersectionObserverEntry[],{} as IntersectionObserver))
  await act(async()=>{await vi.advanceTimersByTimeAsync(60_000)});expect(load).toHaveBeenCalledTimes(1)
  act(()=>notify([{isIntersecting:true}] as IntersectionObserverEntry[],{} as IntersectionObserver));await act(async()=>{});expect(load).toHaveBeenCalledTimes(2)
  ui.unmount();await vi.advanceTimersByTimeAsync(60_000);expect(load).toHaveBeenCalledTimes(2)
 })
 it('rejects invalid generation ranges',()=>{expect(validDisplayRange(10,40)).toBe(true);for(const [min,max] of [[40,10],[-1,2],[0,1000001],[1.1,2]])expect(validDisplayRange(min,max)).toBe(false)})
})
