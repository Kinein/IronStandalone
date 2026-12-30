// The quest model uses durable action IDs. A reload, a different Hand or
// leaving a chamber can reconstruct every active fight and conversation.
// Positions are offsets from a model's origin, in its own local map.
const expeditionPlaces={
  wagon:'Wagon camp',scouts:'Scout tent',boars:'Boar Run',raiders:'Bandit camp',
  town:'Brackenford',mill:'Mill bridge',dry:'Dry Mouth',hollowbank:'Upper trestle',
  spring:'Spring Mouth',sluice:'Lower sluice',den:'Wolf den',sleeper:'Orchard path',
  bridge0:'West road bridge',dyers:'Dyers’ yard',silk:'Birch Walk',spiders:'Spider den',
  webs:'Webbed path',moths:'Moth Glade',lodge:'Greenward Lodge',brook:'Root arch',
  post:'Cedar Post',oak:'Oakheart',roots:'Root Room',wings:'Wing Hill',snow:'Winterlock Gaol',beach:'Saltwind wreck'
};
const expeditionDoors={hollowbank:'dry',sluice:'spring',webs:'spiders',roots:'oak'};
const expeditionCast={
  Captain:['soldier','Black'],Provisioner:['ranger','Chestnut'],Child:['ranger','Gold',.71],
  Nell:['soldier','Copper'],Anwen:['wizard','Silver'],Translator:['wizard','Black'],
  Bea:['wizard','Gold'],Pip:['ranger','Copper',.83],Mara:['soldier','Chestnut'],
  Edda:['soldier','Silver'],Tilda:['ranger','Black'],Tom:['soldier','Chestnut'],
  Runa:['wizard','Silver'],Kit:['ranger','Chestnut'],Orren:['soldier','Silver'],
  Tavi:['soldier','Copper',.87],Mila:['wizard','Copper'],Tern:['ranger','Gold'],
  Olin:['soldier','Black'],Sawyer:['soldier','Chestnut'],Picker:['ranger','Gold'],
  Farmer:['ranger','Chestnut'],Sleeper:['ranger','Black']
};
// Named sockets keep jobs and errands together if a yard changes again.
const villageSockets={
  door:[-7.45,-9.6],beam:[-7.54,-13.1],table:[-6.57,-13.26],cart:[-6.73,-5.75],stash:[-14.48,-10.11],
  well:[-.33,1.31],mayor:[-2.37,2.1],bell:[.53,-3.38],tom:[-4.9,1.42],
  workshop:[8.54,-9.83],timber:[15.32,-13.47],wheel:[9.61,-14.12],
  garden:[-5.31,9.28],pen:[-11.27,14.4],trees:[12.47,11.1],press:[8.35,5.04],
  road:[.58,3.37],cellar:[8.77,-2.16],lookout:[-10.57,-15.9],arrows:[-6.7,-6.15],
  sawyer:[14.85,-12.1],guards:[8.08,-12.95],sacks:[-7.34,9.49],farmer:[-10.7,5.65],
  raider:[-12.31,12.12],guard:[7.36,3.19],kegs:[12.83,5.68],picker:[16.11,7.88],chief:[2.64,.08]
};
const westernEnds=['brief','supper','orders','delivered','heads','child','family','mayor','reunited',
  'badges','badge','safe','thread','pegs','baskets','widow','hem','board','home'];
function westernScore(flags){
  return Math.min(100,westernStory.townTasks.reduce((score,t)=>score+(flags[t.id]?westernStory.townPoints[t.kind]:0),0));
}
function westernObjectives(progress){
  const f=progress.done,out=[];
  const {main,errands,below,rescue,townTasks}=westernStory;
  function step(q,id,site,u,v,label,speaker=null,say='',extra={}){
    if(f[id])return;
    out.push({q,id,site,u,v,label,speaker,say,side:!!main[q]?.side||q>=main.length,...extra});
  }
  function town(q,id,where,label,speaker,say,extra){step(q,id,'town',...villageSockets[where],label,speaker,say,extra);}
  function fight(q,id,site,u,v,label,species,extra={}){
    step(q,id,site,u,v,label,null,'',{species,...extra});
  }
  const cap=[2.19,2.55],cook=[-3.68,2.73];
  const count=ids=>ids.filter(id=>f[id]).length;
  const all=ids=>count(ids)===ids.length;
  const tally=ids=>'  '+count(ids)+'/'+ids.length;
  const line=(q,i)=>main[q].beats[i].slice(0,2).join(' ');
  // The two wagon jobs run concurrently. Scout orders unlock both the
  // captains and the independent upper Hollowbank job.
  if(!f.brief)step(0,'brief','wagon',...cap,'Speak to the captain','Captain','We came to learn why Brackenford dreams the same dream. Bandits stripped our wagon. Find their scouts and bring me the orders they carry.');
  if(!f.provisions)step(1,'provisions','wagon',...cook,'Ask the provisioner about supplies','Provisioner','We’re down to crumbs and the tent is in ribbons. Bring me meat and hides from three briar boars. Look in the orchard south of the scouts.');
  const boars=['boar1','boar2','boar3'],scouts=['scout1','scout2','scout3'],heads=['bow','blade','maul'];
  if(f.provisions&&!f.supper){
    if(!all(boars))[[4,4],[-5.8,1.6],[3.1,-5.5]].forEach(([u,v],i)=>
      fight(1,boars[i],'boars',u,v,'Collect meat and hides'+tally(boars),'boar',{name:'Briar boar'}));
    else step(1,'supper','wagon',...cook,'Return the meat and hides','Provisioner','That will feed the wounded. I can patch the shelter with these hides.');
  }
  if(f.brief&&!f.orders){
    if(!all(scouts))[[1.83,3.72],[-3.13,3.51],[3.27,-2.6]].forEach(([u,v],i)=>
      fight(2,scouts[i],'scouts',u,v,'Defeat the scouts'+tally(scouts),'bandit',{name:'Bandit scout',weapon:'dagger'}));
    else if(!f.pennant)step(2,'pennant','scouts',1.45,-.79,'Recover the pennant and scout orders',null,'A map is folded inside the pennant.');
    else step(2,'orders','wagon',...cap,'Give the captain the orders','Captain',main[2].clue);
  }
  if(f.orders&&!f.delivered){
    if(!f.medicine)step(3,'medicine','wagon',...cook,'Ask about the blue satchel','Provisioner','They took our medicine too. Their orders mention a blue satchel at Hollowbank. Look for drag marks at the Dry Mouth.');
    else if(!f.drag)step(3,'drag','dry',2.4,3.4,'Follow the drag marks','',below.dry[2]);
    else if(!f.divert&&!all(['sentry','torch'])){
      if(!f.sentry&&!f.torch)step(3,'divert','hollowbank',-5.38,-19.62,'Drop the pan to distract the sentries',null,below.divert[2]);
      fight(3,'sentry','hollowbank',-4.86,-10.51,'Defeat the bridge sentry','bandit',{name:'Bridge sentry',weapon:'sword'});
      fight(3,'torch','hollowbank',-4.74,.19,'Intercept the torchbearer','bandit',{name:'Torchbearer',weapon:'dagger'});
    }else if(!f.cache)step(3,'cache','hollowbank',-4.99,6.38,'Recover the blue medicine satchel',null,below.carry[2]);
    else step(3,'delivered','wagon',...cook,'Bring the satchel to the provisioner','Provisioner',below.delivered[2]);
  }
  if(f.orders&&!f.heads){
    if(!all(heads))[[-.782,-3.774,'bow'],[-3.52,.83,'sword'],[3.57,1.19,'axe']].forEach(([u,v,weapon],i)=>
      fight(4,heads[i],'raiders',u,v,'Collect the captains’ heads'+tally(heads),'bandit',
        {weapon,name:['Bow captain','Blade captain','Axe captain'][i],strong:true}));
    if(f.bow&&!f.letter)step(4,'letter','raiders',.48,-4.59,'Pick up the folded letter',null,'You can’t read the handwriting. The translator lives in the blue-roofed cottage in Brackenford.',{drop:true});
    if(all(heads)&&f.letter)step(4,'heads','wagon',...cap,'Return all three heads','Captain','Take that letter east along the wagon track. Find the translator in the blue-roofed cottage.');
  }
  if(f.letter&&!f.child)town(5,'child','table','Find the translator’s child','Child','Please, they’ve got my family under the cider press. Dad can read your letter. I drew you a map in the flour. Look here.');
  if(f.child&&!f.family){
    if(f.chief)town(6,'family','cellar','Unlock the cellar beneath the cider press',null,'The key turns. The translator takes his family back to the blue-roofed house.');
    else if(westernScore(f)>=100)fight(6,'chief','town',...villageSockets.chief,'Defeat the chief at the well','bandit_thug',{boss:true,weapon:'axe',name:'Brackenford chief'});
    else for(const task of townTasks){
      const {id,title,kind,where}=task;
      const label=title+' · '+where;
      if(kind==='fight')fight(6,id,'town',...villageSockets[id],label,'bandit',
        {name:{lookout:'Window lookout',raider:'Garden raider',guard:'Press guard',guards:'Axe guard'}[id],weapon:id==='lookout'?'bow':'axe'});
      else town(6,id,id,label,{sawyer:'Sawyer',farmer:'Farmer',picker:'Picker'}[id],title+' · +'+westernStory.townPoints[kind]+' control.');
    }
  }
  if(f.family&&!f.mayor){
    if(!f.translate)town(7,'translate','table','Have the letter translated','Translator',main[7].clue+' Every full moon, we all hear her. Anwen knows who went looking.');
    else town(7,'mayor','mayor','Ask Mayor Anwen about the hunters','Anwen','Our hunters followed that voice to the hollow beyond the orchard. They went to face the witch. None came back.');
  }
  if(f.family&&!f.reunited){
    if(!f.nell)town(8,'nell','workshop','Ask Nell about Tavi','Nell','My apprentice went to fix the sluice at Hollowbank. I heard three knocks at Spring Mouth. That’s Tavi’s signal.');
    else if(!f.knocks)step(8,'knocks','spring',-2.63,3.54,'Answer with three knocks',null,below.jam[2]);
    else if(!f.drain)step(8,'drain','sluice',6.73,1.25,'Haul on the rope to drain the sluice',null,below.brace[2]);
    else if(!f.brace)step(8,'brace','sluice',4.53,-10.07,'Brace the roof with the beam',null,below.lift[2]);
    else if(!f.tavi)step(8,'tavi','sluice',2.45,-12.91,'Free Tavi from the rockfall','Tavi',below.escort[2]);
    else town(8,'reunited','workshop','Bring Tavi back to Nell','Nell',below.reunited[2]);
  }
  if(f.mayor&&!f.badges){
    const pack=['wolf1','wolf2','wolf3'];
    if(!all(pack))[[3.41,7.9],[-4.82,5.2],[1.13,1.29]].forEach(([u,v],i)=>
      fight(9,pack[i],'den',u,v,'Clear the wolves'+tally(pack),'wolf',{name:'Den wolf'}));
    else if(!f.leader)fight(9,'leader','den',.02,-2.21,'Defeat the pack leader','wolf',{boss:true,name:'Hollowfang'});
    else if(!f.hunters)step(9,'hunters','den',.12,2.83,'Search beside the paired boots',null,main[9].clue);
    else town(9,'badges','mayor','Return the hunters’ badges','Anwen','I’ll take their badges. This one belonged to Will. Give it to his brother Tom. He’s just across the lane.');
  }
  if(f.badges){
    errands.forEach((errand,index)=>{
      const i=errand.steps.findIndex((_,j)=>!f[errand.id+j]);
      if(i<0)return;
      const [spot,instruction]=errand.steps[i],id=errand.id+i;
      const speaker=i===0||i===errand.steps.length-1?errand.giver.replace('Mayor ',''):null;
      const text=i===0?errand.text:instruction;
      const args=[main.length+index,id,spot==='road'?'wagon':'town',...villageSockets[spot]];
      step(...args,instruction,speaker,text,{errand:errand.id,part:i});
    });
    if(!f.badge)town(10,'badge','tom','Give Will’s badge to Tom','Tom',rescue.call[0]+' '+rescue.answer[0]);
  }
  if(f.badge&&!f.safe){
    if(f.failed)step(11,'retry','sleeper',1.6,4.36,'Retry the rescue at the orchard path',null,rescue.pursuit[0]);
    else fight(11,'safe','sleeper',.1,2.46,'Stagger Tom to 30%, then hold fire for 5s','bandit',{name:'Tom',weapon:'dagger',spare:true});
  }
  if(f.safe&&!f.thread){
    if(!f.thorn)step(12,'thorn','sleeper',1.64,.08,'Find the white strand on the thorn',null,rescue.trail[0]);
    else town(12,'thread','mayor','Show Anwen the thread on Tom’s cuff','Anwen',main[12].clue);
  }
  if(f.thread&&!f.pegs){
    if(!f.runa)step(13,'runa','dyers',-.63,3.29,'Give Runa the white thread','Runa',line(13,0));
    else if(!f.taut)step(13,'taut','dyers',-3.66,1.55,'Stretch the thread across the frame',null,line(13,1));
    else step(13,'pegs','dyers',-3.66,1.55,'Let go of the thread',null,line(13,2));
  }
  if(f.pegs&&!f.baskets){
    if(!f.kit)step(14,'kit','silk',1.01,2.32,'Follow the silk to Kit','Kit',line(14,0));
    else if(!f.window)step(14,'window','silk',-1.11,.42,'Cut a window in the cloth',null,line(14,1));
    else if(!f.moths)step(14,'moths','silk',2.21,-4.9,'Follow the winged moths uphill',null,line(14,2));
    else step(14,'baskets','spiders',-.18,4.96,'Check the baskets with Kit','Kit',line(15,0));
  }
  if(f.baskets&&!f.widow){
    const saved=['mila','tern','olin'];
    if(!f.trap&&!(f.hunter1&&f.hunter2)){
      if(!f.lure&&!f.hunter1&&!f.hunter2)step(15,'lure','webs',-14.5,23,'Throw a stone onto the far web',null,below.lure[2]);
      if(f.lure)step(15,'trap','webs',-11.07,21.46,'Cut the supporting line',null,below.choose[2]);
      else{
        fight(15,'hunter1','webs',-20.42,19.01,'Drive off the hunting spiders','crawler',{spider:true,name:'Web hunter'});
        fight(15,'hunter2','webs',-6.02,19.99,'Drive off the hunting spiders','crawler',{spider:true,name:'Web hunter'});
      }
    }else if(!all(saved)){
      if(!f.mila){
        if(!f.pin&&!f.torn){
          step(15,'pin','webs',-23.35,-3.41,'Pin the slack loop at Mila’s ankle',null,below.loft[2]);
          step(15,'torn','webs',-26.32,-5.81,'Tear the cocoon open','Mila',below.guard[2]);
        }else if(f.torn&&!f.guardian)fight(15,'guardian','webs',-24.65,-7.12,'Defeat the cocoon guard','crawler',{spider:true,name:'Cocoon guard'});
        else step(15,'mila','webs',-26.33,-5.71,'Cut Mila loose','Mila','Mila is safe with Kit.');
      }
      if(!f.tern){
        if(!f.shield)step(15,'shield','webs',-10.7,-26.11,'Shield Tern with the basket','Tern',below.brood[2]);
        else if(!all(['brood1','brood2']))for(const [i,x] of [-7.64,-12.5].entries())
          fight(15,'brood'+(i+1),'webs',x,-23.53,'Clear the hatchlings','crawler',{spider:true,small:true,name:'Spiderling'});
        else step(15,'tern','webs',-10.7,-26.11,'Clear Tern’s escape route','Tern',below.clear[2]);
      }
      if(!f.olin){
        if(!f.winch)step(15,'winch','webs',.38,2.03,'Turn the winch to pull Olin over the ledge',null,below.winch[2]);
        else step(15,'olin','webs',1.6,-.39,'Cut Olin out of the web','Olin','Olin points up at two pillars. “Get her to break one!”');
      }
    }else if(!f.pillar)step(15,'pillar','webs',13.49,-16.78,'Bait the Widow into the left pillar',null,below.charge[2]);
    else if(!f.anchor)step(15,'anchor','webs',20.17,-17.35,'Sever the last silk anchor',null,below.ground[2]);
    else fight(15,'widow','webs',16.65,-17.15,'Defeat the Pale Widow','crawler',{boss:true,spider:true,name:'Pale Widow'});
  }
  if(f.widow&&!f.hem){
    if(!f.rendezvous)step(16,'rendezvous','moths',2.94,1.09,'Meet Runa at the last shroud','Runa',line(16,0));
    else if(!f.sheet)step(16,'sheet','moths',.02,.97,'Wait for three stitches, then draw back the sheet',null,line(16,1));
    else if(!f.cut)step(16,'cut','moths',.05,.82,'Cut the trembling strand as Will speaks',null,line(16,2));
    else step(16,'hem','moths',2.94,1.09,'Ask Runa about the embroidered hem','Runa',line(16,3));
  }
  if(f.hem&&!f.board){
    if(!f.orren)step(17,'orren','lodge',1.83,.42,'Show the hem to Orren','Orren',line(17,0));
    else if(!f.plate)step(17,'plate','lodge',-.98,-.28,'Lay the hem beside the plate',null,line(17,1));
    else if(!f.talk)step(17,'talk','lodge',1.84,.44,'Keep Orren talking','Orren',line(17,2));
    else step(17,'board','lodge',.46,.75,'Lift the loose floorboard',null,main[17].clue);
  }
  if(f.board&&!f.home){
    if(!f.arch)step(18,'arch','brook',.28,-.48,'Follow the silk to the stepping stones',null,'The silk runs under the root arch. Follow the cascades upstream to Cedar Post.');
    else if(!f.post)step(18,'post','post',0,0,'Trace the silk past Cedar Post',null,'The strand catches on a stone at the spring above the falls.');
    else if(!f.spring)step(18,'spring','brook',-5.32,-106.14,'Follow the strand to Cedar Spring',null,'From the spring the threads run west, into Oakheart.');
    else if(!f.voice)step(18,'voice','roots',.49,2.62,'Listen for a familiar voice',null,'“Tom? It’s Will!” One of the threads shivers. Spare the sleepers beside it.');
    else if(!f.voices)step(18,'voices','roots',-1.71,-.68,'Cut the trembling strand and spare the sleepers',null,'The stolen voices fall silent. Only the hag’s own voice remains.');
    else if(!f.hag)fight(18,'hag','roots',.02,-2.3,'Defeat the hag beneath Oakheart','hag',{name:'Hag of Oakheart',boss:true});
    else town(18,'home','tom','Return to Tom in Brackenford','Tom',main[18].clue);
  }
  return out;
}
