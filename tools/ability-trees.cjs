// Both HTML files must run directly from disk. Share the game's skill data,
// artwork and unlock rules without fetching a script at runtime.
const fs=require("node:fs"),path=require("node:path");
const game=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const target=path.join(__dirname,"../poi-constructor.html");
const editor=fs.readFileSync(target,"utf8");
const marker=/\/\/ BEGIN CLASS ABILITIES[\s\S]*?\/\/ END CLASS ABILITIES/;
if(!marker.test(editor)||!marker.test(game))throw Error("Class ability section missing");
const shared=game.match(marker)[0]
  .replace(/\bstrideSeconds\b/g,game.match(/\bstrideSeconds=(\d+)/)[1])
  .replace('emptyGearIcons["Off hand"]',game.match(/"Off hand": (".+?")/)[1])
  .replace("emptyGearIcons.Chest",game.match(/Chest: ("M.+?")/)[1]);
const output=editor.replace(marker,()=>shared);
if(process.argv.includes("--check")){
  if(output!==editor)throw Error("Refresh the constructor with node tools/ability-trees.cjs");
}else fs.writeFileSync(target,output);
