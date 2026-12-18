import {tools,lookup} from './tools.js'
export function register(context) {
  if (!context?.registerTool) return
  for(const tool of tools) {
    const search = tool.name==='search_products'
    const key = search?'query':'sku'
    const properties = {[key]:{type:'string',minLength:1,maxLength:120}}
    if (search) properties.uniquePhoto = {type:'boolean'}
    const definition = {...tool,inputSchema:{type:'object',properties,required:[key],additionalProperties:false},
      annotations:{readOnlyHint:true},
      async execute(args) {
        const response = await fetch('/assets/catalog/v1/products.json',{credentials:'omit',cache:'no-cache'})
        if (!response.ok) throw Error('Catalogue unavailable')
        const result = lookup((await response.json()).products,tool.name,args)
        return {content:[{type:'text',text:JSON.stringify(result)}]}
      }}
    try { Promise.resolve(context.registerTool(definition)).catch(()=>{}) } catch { /* Unsupported browser */ }
  }
}
if (typeof document !== 'undefined') register(document.modelContext ?? navigator.modelContext)
