// Regenerate the same room-specific QR helper for both offline kits.
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'

export async function portablePhone(){
  const mit=await readFile('node_modules/three/LICENSE','utf8')
  const notice=mit.replace(/^Copyright [^\n]+$/m,'Copyright © 2009 Kazuhiko Arase (QR Code Generator for JavaScript)')
  const helper=await build({entryPoints:['tools/phone.mjs'],bundle:true,platform:'node',format:'esm',write:false,
    charset:'utf8',define:{__PORTABLE_GAME__:'true'},banner:{js:'/* '+notice+' */'}})
  return Buffer.from(helper.outputFiles[0].contents)
}
