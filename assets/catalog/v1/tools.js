export const tools = [
  {name:'search_products', description:'Search the Electric Works Tunisia public catalogue by brand, model, SKU or French keywords. Set uniquePhoto to exclude shared images. Prices and stock require a quote.'},
  {name:'get_product', description:'Look up one exact Electric Works SKU, product ID or unique reference. Returns verified catalogue fields, product URL, image URL, SHA-256 and whether the image is shared. Never substitute a different model.'}
]
const fold = value => value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
export function lookup(products, name, args) {
  const exact = name === 'get_product'
  const value = (exact ? args.sku : args.query)?.trim()
  if (!value || value.length > 120) throw Error('Supply 1 to 120 characters')
  const match = s => s?.toLowerCase() === value.toLowerCase()
  if (exact) {
    const primary = products.filter(p=>match(p.sku)||match(p.id))
    const choices = primary.length ? primary : products.filter(p=>match(p.reference))
    if (choices.length === 1) return choices[0]
    return {error: choices.length ? 'Ambiguous reference. Use SKU.' : 'Product not found', skus:choices.map(p=>p.sku)}
  }
  const words = fold(value).split(/\s+/)
  const results = products.filter(p=>{
    if (args.uniquePhoto && p.sharedPhoto) return false
    const text = fold([p.sku,p.reference,p.name,p.brand,p.family,p.id].join(' '))
    return words.every(w=>text.includes(w))
  })
  results.sort((a,b)=>Number(match(b.sku)||match(b.reference))-Number(match(a.sku)||match(a.reference)))
  return {total:results.length,products:results.slice(0,10)}
}
