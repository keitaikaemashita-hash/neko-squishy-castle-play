import { furniturePicture } from './furniture.js?v=33';
import { SHOP_ITEMS, GEM_EXCHANGE, shopPrice, buyShopItem, equipShopItem, unequipShopRole, exchangeShopGems } from './shop.js?v=33';
import { specimens,TREASURE_COST,PAID_BATCH_COUNT,PAID_BATCH_COST,breakTickets } from './treasure.js?v=33';
import { drawSpecimen } from './squish-art.js?v=33';

const tabs=[
  {id:'outfit',label:'きせかえ',symbol:'shirt'},
  {id:'weapon',label:'ぶき',symbol:'claw'},
  {id:'companion',label:'おとも へいし',symbol:'flag'},
  {id:'defender',label:'まもり へいし',symbol:'shield'},
  {id:'furniture',label:'かぐ',symbol:'furniture'},
  {id:'boost',label:'つよさ',symbol:'heart'},
  {id:'gem',label:'ジェムこうかん',symbol:'gem'},
  {id:'gacha',label:'たからばこ',symbol:'chest'},
];
const notes={
  outfit:'もちおうの みためを かえよう。つよさは かわらないよ。',
  weapon:'ぶきを えらぶと、ひっかきの とくちょうが かわるよ。',
  companion:'もちおうに ついてきて、いっしょに てきを たおすよ。',
  defender:'おしろの ちかくに のこって、てきから まもるよ。',
  furniture:'おへやや おにわに おける かぐだよ。かったら おうちで かざろう！',
  boost:'もちおうの きほんの つよさを あげよう。',
};
const glyph={
  shirt:'<path d="m4 6 4-2c1 4 7 4 8 0l4 2 2 5-5 2-1-2v9H8v-9l-1 2-5-2Z"/>',
  claw:'<path d="M8 3C8 9 4 12 3 17M14 3c0 8-5 13-6 17M20 5c0 7-4 12-6 15"/><path d="m5 14-2 3 4-1m3 1-2 3 4-1m4-2-2 3 4-1"/>',
  heart:'<path d="M12 21 3.8 13C-1 8 5 2 9.5 6L12 8l2.5-2C19 2 25 8 20.2 13Z"/>',
  speed:'<path d="M17 3c-3 6-7 9-12 11h7l-1 7c4-6 7-9 11-13h-7l2-5Z"/><path d="M3 7h5M2 10h3m12 8h5"/>',
  power:'<path d="M12 2 14.8 9l7.2 2.9-7.2 2.8L12 22l-2.8-7.3L2 12l7.2-3Z"/><path d="M5 2v5M2.5 4.5h5"/>',
  gem:'<path d="M2 9 6 4h12l4 5-10 12Z"/><path d="M2 9h20M6 4l3 5 3 12 3-12 3-5"/>',
  coin:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9v6"/>',
  chest:'<path d="M3 9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10H3Z"/><path d="M3 10h18m-10 0v5h3v-5M7 6v3m10-3v3"/>',
  furniture:'<path d="M5 12V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4m-14 5v3m14-3v3M4 12h16a1 1 0 0 1 1 1v4H3v-4a1 1 0 0 1 1-1Z"/>',
  flag:'<path d="M5 22V3m0 1c6-4 8 4 15 0v11c-7 4-9-4-15 0"/><path d="M10 8h5m-2.5-2.5v5"/>',
  shield:'<path d="m12 2 9 4v6c0 4-4 8-9 10-5-2-9-6-9-10V6Z"/><path d="M12 6v9M8 10h8"/>',
  check:'<path d="m5 12 5 5 9-10"/>',
};
const safeAttr=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(key,extra='')=>'<svg aria-hidden="true" class="shop-icon '+extra+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyph[key]+'</svg>';
const categoryGlyph={outfit:'shirt',weapon:'claw',boost:'heart',companion:'flag',defender:'shield',furniture:'furniture'};
const soldier=item=>item.category==='companion'||item.category==='defender';
const unit=currency=>currency==='gems'?'こ':'まい';
const currencyName=currency=>currency==='gems'?'ジェム':'たからコイン';
const currencyIcon=currency=>icon(currency==='gems'?'gem':'coin');
const format=n=>new Intl.NumberFormat('ja-JP').format(n);
const backText=before=>before==='home'?'おうちに もどる':before==='play'?'たたかいに もどる':before==='reward'?'ごほうびに もどる':'タイトルに もどる';
const quantity=(currency,n)=>format(n)+' '+unit(currency);
const levelsCount=3;

export function shopRoom({profile,openPanel,heading,button,on,save,goBack,onChanged,openGacha,lessMotion,paintPreview}){
  const el=id=>document.getElementById(id);
  const balance=currency=>currency==='gems'?profile.shop.gems:profile.treasure.coins;
  const equipped=item=>profile.shop.equipped[item.category]===item.id;
  const owned=item=>equipped(item)||profile.shop.owned.includes(item.id);
  const renderWallet=()=>'<div id="shop-wallet" class="shop-wallet" aria-label="もっている おかね">'+['coins','gems'].map(currency=>
    '<div class="shop-wallet-chip" data-money="'+currency+'">'+currencyIcon(currency)+
    '<div><span>'+currencyName(currency)+'</span><strong id="shop-wallet-'+currency+'">'+quantity(currency,balance(currency))+'</strong></div></div>'
  ).join('')+'</div>';
  let saving=false;
  const ownedOnly=new Set();
  const announce=(msg)=>'<p class="shop-message" id="shop-status" role="status" aria-live="polite"'+(msg?'':' hidden')+'>'+safeAttr(msg)+'</p>';
  const action=(id,label,cls='primary',attrs='')=>'<button type="button" id="'+id+'" class="button shop-action '+cls+'" '+attrs+'>'+label+'</button>';
  function product(item){
    const decor=item.category==='furniture';
    const boost=item.category==='boost', level=boost?(profile.shop.levels[item.id]??0):0, limit=boost&&level>=levelsCount;
    const selected=!boost&&equipped(item), has=!boost&&owned(item);
    const price=shopPrice(profile,item), canAfford=Number.isFinite(price)&&balance(item.currency)>=price;
    const chosen=boost&&glyph[item.id]?item.id:categoryGlyph[item.category];
    const safeColor=/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(item.color)?item.color:'#8b77b1';
    const detail=typeof item.detail==='string'?'<p class="shop-item-detail">'+safeAttr(item.detail)+'</p>':'';
    const label=selected?icon('check')+(soldier(item)?'はいちちゅう':'そうびちゅう'):has?'もっている':limit?'さいだい':'';
    const status=label?'<span class="shop-item-badge '+(selected?'is-equipped':'')+'">'+label+'</span>':'';
    const dots=boost?'<div class="shop-level" aria-label="レベル '+level+' / '+levelsCount+'">'+
      Array.from({length:levelsCount},(_,i)=>'<i class="'+(i<level?'fill':'')+'" aria-hidden="true"></i>').join('')+'<b>Lv. '+level+' / '+levelsCount+'</b></div>':'';
    const thumb='<div class="shop-item-art" style="--shop-item-color:'+safeColor+'" aria-hidden="true">'+
      (decor?'<div class="shop-furniture-art">'+furniturePicture(item)+'</div>':
        '<div class="shop-product-stamp"'+(paintPreview&&!boost?' data-shop-fallback="'+item.id+'"':'')+'>'+icon(chosen)+'</div>'+
        (paintPreview&&!boost?'<canvas data-shop-preview="'+item.id+'" width="280" height="112" hidden></canvas>':''))+'</div>';
    const cost='<span class="shop-price" data-money="'+item.currency+'">'+currencyIcon(item.currency)+' '+quantity(item.currency,price)+'</span>';
    let cta;
    if(limit)cta='<p class="shop-plain-note">これいじょう あがらないよ</p>';
    else if(selected)cta=soldier(item)?action('shop-remove-'+item.id,'はずす','quiet','aria-label="'+safeAttr(item.name+'を はずす')+'"'):'<p class="shop-plain-note">いま つかっているよ</p>';
    else if(has&&item.category==='weapon')cta='<p class="shop-plain-note">おさんぽの くんれんじょうで そうび</p>';
    else if(has&&decor)cta='<p class="shop-plain-note">おうちで かざれるよ</p>';
    else if(has)cta=action('shop-equip-'+item.id,soldier(item)?'はいちする':'そうびする','quiet','aria-label="'+safeAttr(item.name+(soldier(item)?'を はいちする':'を そうびする'))+'"');
    else if(!canAfford&&price>0)cta='<div class="shop-item-cta">'+cost+action('shop-buy-'+item.id,
      'あと '+quantity(item.currency,Math.max(0,price-balance(item.currency))),'quiet','disabled aria-label="'+safeAttr(item.name+'：'+currencyName(item.currency)+'が あと '+quantity(item.currency,Math.max(0,price-balance(item.currency))))+'"')+'</div>';
    else cta='<div class="shop-item-cta">'+(price===0?'<span class="shop-price">むりょう</span>':cost)+
        action('shop-buy-'+item.id,boost?'レベルアップ':'かう','primary','aria-label="'+safeAttr(item.name+(boost?'を レベルアップ':'を かう'))+'"')+'</div>';
    const tryOn=item.category==='outfit'&&!selected?
      action('shop-try-'+item.id,'しちゃく','quiet','aria-label="'+safeAttr(item.name+'を しちゃく')+'"'):'';
    return '<article class="shop-item'+(selected?' is-wearing':'')+'" data-shop-item="'+item.id+'" aria-labelledby="shop-name-'+item.id+'">'+thumb+
      '<div class="shop-item-body"><div class="shop-item-head"><h3 id="shop-name-'+item.id+'">'+safeAttr(item.name)+'</h3>'+status+'</div>'+
      '<p class="shop-item-copy">'+safeAttr(item.description)+'</p>'+detail+dots+cta+tryOn+'</div></article>';
  }
  function tabBody(tab){
    if(tab==='gem'){
      const {coins,gems}=GEM_EXCHANGE, enough=balance('coins')>=coins;
      return '<section class="shop-offer"><div class="shop-offer-art is-gem">'+icon('gem')+'</div>'+
        '<div class="shop-offer-body"><h3>ジェムと こうかん</h3><p>クリアで もらえる たからコインを つかうよ。<br>ほんとうの おかねは つかわないよ。</p>'+
        '<div class="shop-exchange"><span data-money="coins">'+currencyIcon('coins')+' '+quantity('coins',coins)+'</span>'+
        '<span aria-hidden="true">→</span><span data-money="gems">'+currencyIcon('gems')+' '+quantity('gems',gems)+'</span></div>'+
        action('shop-exchange',enough?'こうかんする':'あと '+quantity('coins',coins-balance('coins')),enough?'primary':'quiet',enough?'':'disabled')+
        '</div></section>';
    }
    if(tab==='gacha'){
      const samples=[0,6,10,19,29,31].filter(id=>specimens[id].area<=profile.unlocked).slice(0,4);
      const choices=samples.length>1?samples:[0,2,4,5];
      return '<section class="shop-gacha-feature"><p class="shop-eyebrow">✦ スクイーズ ガチャ</p>'+
        '<h3>たからばこで ぷにぷにを みつけよう！</h3><p>もんだいに こたえると、カギが あくよ。</p>'+
        '<ul class="shop-squish-samples" aria-label="でてくる スクイーズの れい">'+choices.map(id=>'<li><canvas data-shop-toy="'+id+'" width="210" height="170" aria-hidden="true"></canvas><strong>'+specimens[id].name+'</strong></li>').join('')+'</ul>'+
        '<div class="shop-gacha-prices"><span>1こ：'+TREASURE_COST+'コイン・1もん</span><span>'+PAID_BATCH_COUNT+'こ：'+PAID_BATCH_COST+'コイン・九九1だん</span></div>'+(breakTickets(profile).available?'<p class="shop-access-tickets">🎟 10れんけん '+breakTickets(profile).available+'まい ・ もんだいなし</p>':'')+
        action('shop-gacha-open','たからばこへ')+'</section>';
    }
    const items=SHOP_ITEMS.filter(item=>item.category===tab&&!item.rewardOnly);
    const gemGuide=items.some(item=>item.currency==='gems'&&Number.isFinite(shopPrice(profile,item))&&(tab==='boost'||!owned(item)))?
      '<div class="shop-gem-guide"><span>'+currencyIcon('gems')+format(GEM_EXCHANGE.coins)+'コイン → '+format(GEM_EXCHANGE.gems)+'ジェム</span>'+
      action('shop-gem-guide-open','ジェムこうかんへ','quiet')+'</div>':'';
    const filtering=ownedOnly.has(tab), shown=filtering?items.filter(owned):items;
    const shelf=tab==='boost'?'':'<p class="shop-stock-count"><strong>'+items.length+'しゅるい</strong> ／ もっている '+items.filter(owned).length+'</p>'+
      '<label class="shop-filter"><input id="shop-owned-filter" type="checkbox"'+(filtering?' checked':'')+'>もっている ものだけ</label>';
    return '<div class="shop-shelf-intro"><p class="shop-tab-note" id="shop-tab-note">'+notes[tab]+'</p>'+shelf+'</div>'+
      (filtering?'':gemGuide)+(tab==='outfit'?['いろちがい','あたらしい ふく'].map((label,i)=>{const group=shown.filter(item=>!!item.costume===!!i);return group.length?'<h3 class="outfit-heading">'+label+'</h3><div class="shop-product-grid">'+group.map(product).join('')+'</div>':'';}).join(''):'<div class="shop-product-grid">'+shown.map(product).join('')+'</div>')+
      (shown.length?'':'<p class="shop-empty">この うりばでは まだ なにも もっていないよ。<br>「もっている ものだけ」を はずすと ぜんぶ みられるよ。</p>');
  }
  function open(before,tab='outfit',msg='',focus=''){
    if(!tabs.some(t=>t.id===tab))tab='outfit';
    const active=tabs.find(t=>t.id===tab);
    openPanel('shop','<section class="shop-shell'+(lessMotion?.()?' shop-quiet':'')+'" aria-label="もちおうの おみせ">'+
      '<div class="shop-hero"><div class="shop-hero-type"><p class="shop-eyebrow"><span aria-hidden="true">✦</span> おしろの しょうてん</p>'+
      heading('もちおうの おみせ')+'</div>'+renderWallet()+'</div>'+
      '<nav class="shop-tabs" aria-label="うりば">'+tabs.map(t=>
        '<button type="button" class="shop-tab" id="shop-tab-'+t.id+'" aria-pressed="'+(t.id===tab)+'" aria-controls="shop-products">'+icon(t.symbol)+
        '<span>'+t.label+'</span></button>').join('')+'</nav>'+announce(msg)+
      (tab==='outfit'?'<div class="shop-current"><span>いまの きせかえ</span><strong>'+
        safeAttr(SHOP_ITEMS.find(item=>item.id===profile.shop.equipped.outfit)?.name??'いつもの ねこ')+
        '</strong>'+action('shop-gacha-shortcut','スクイーズ ガチャ','quiet')+'</div>':'')+
      '<section id="shop-products" aria-labelledby="shop-tab-'+active.id+'">'+tabBody(tab)+'</section>'+
      '<div class="shop-bottom">'+button('shop-back',backText(before))+'</div></section>');
    const route=(nextTab)=>open(before,nextTab,'','shop-tab-'+nextTab);
    on('shop-back',()=>goBack(before));
    tabs.forEach((t,i)=>{
      on('shop-tab-'+t.id,()=>route(t.id));
      el('shop-tab-'+t.id)?.addEventListener('keydown',event=>{
        const shift=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
        if(!shift&&event.key!=='Home'&&event.key!=='End')return;
        event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+shift+tabs.length)%tabs.length;
        route(tabs[next].id);
      });
    });
    el('shop-owned-filter')?.addEventListener('change',event=>{
      if(event.currentTarget.checked)ownedOnly.add(tab);else ownedOnly.delete(tab);
      open(before,tab,'','shop-owned-filter');
    });
    if(el('shop-gem-guide-open'))on('shop-gem-guide-open',()=>route('gem'));
    if(tab==='gem'&&el('shop-exchange'))on('shop-exchange',()=>confirmPurchase(before,tab));
    if(el('shop-gacha-shortcut'))on('shop-gacha-shortcut',()=>route('gacha'));
    if(tab==='gacha'){
      on('shop-gacha-open',()=>openGacha(before,()=>open(before,'gacha','','shop-gacha-open')));
      for(const canvas of document.querySelectorAll('[data-shop-toy]'))drawSpecimen(canvas,specimens[Number(canvas.dataset.shopToy)],{tiny:true});
    }
    if(notes[tab]) for(const item of SHOP_ITEMS.filter(item=>item.category===tab&&!item.rewardOnly)){
      if(el('shop-try-'+item.id))on('shop-try-'+item.id,()=>fittingRoom(before,item));
      if(el('shop-buy-'+item.id))on('shop-buy-'+item.id,()=>confirmPurchase(before,tab,item));
      if(el('shop-equip-'+item.id))on('shop-equip-'+item.id,()=>{
        const success=apply(()=>equipShopItem(profile,item.id),item);
        open(before,tab,success?item.name+(soldier(item)?'を はいちしたよ。':'を そうびしたよ。'):(soldier(item)?'はいちを かえられなかったよ。':'そうびを かえられなかったよ。'),'shop-name-'+item.id);

      });
      if(el('shop-remove-'+item.id))on('shop-remove-'+item.id,()=>{
        const success=apply(()=>unequipShopRole(profile,item.category),item);
        open(before,tab,success?item.name+'を はずしたよ。':'はいちを かえられなかったよ。','shop-name-'+item.id);
      });
      const canvas=document.querySelector('canvas[data-shop-preview="'+item.id+'"]');
      if(canvas&&paintPreview){
        try {
          const didPaint=paintPreview(canvas,item);
          if(didPaint!==false){canvas.hidden=false;const fallback=document.querySelector('[data-shop-fallback="'+item.id+'"]');if(fallback)fallback.hidden=true;}
        } catch {/* the shop remains usable with its CSS illustration */}
      }
    }
    // Shop focus returns to where the action started, without jumping over the balance.
    if(focus){
      const target=el(focus);
      if(target){if(target.tagName==='H3')target.tabIndex=-1;target.focus({preventScroll:true});}
    }
  }
  function fittingRoom(before,item){
    const wearing=SHOP_ITEMS.find(x=>x.id===profile.shop.equipped.outfit)??SHOP_ITEMS.find(x=>x.id==='classic');
    const price=shopPrice(profile,item), afford=balance(item.currency)>=price, has=owned(item);
    const picture=(toy,label,id)=>'<article><h3>'+label+'</h3><canvas id="'+id+'" width="440" height="270" aria-hidden="true"></canvas><strong>'+safeAttr(toy.name)+'</strong></article>';
    const buy=has?'この ふくを きる':afford?'この ふくを かう':'あと '+quantity(item.currency,price-balance(item.currency))+' ひつよう';
    openPanel('shop','<section class="shop-shell shop-confirm shop-fitting">'+heading('しちゃくしつ','みるだけなら おかねは へらないよ。')+renderWallet()+
      '<div class="shop-fitting-grid">'+picture(wearing,'いまの すがた','shop-fitting-current')+picture(item,'しちゃく','shop-fitting-next')+'</div>'+
      '<p class="shop-fitting-desc">'+safeAttr(item.description)+(has?'':' <strong>・ '+currencyName(item.currency)+' '+quantity(item.currency,price)+'</strong>')+'</p>'+
      '<div class="shop-confirm-actions">'+action('shop-cancel','うりばに もどる','quiet','autofocus')+action('shop-wear',buy,afford||has?'primary':'quiet',afford||has?'':'disabled')+'</div></section>');
    paintPreview?.(el('shop-fitting-current'),wearing);
    paintPreview?.(el('shop-fitting-next'),item);
    on('shop-cancel',()=>open(before,'outfit','','shop-try-'+item.id));
    on('shop-wear',()=>{
      if(!has){confirmPurchase(before,'outfit',item,()=>fittingRoom(before,item));return;}
      const ok=apply(()=>equipShopItem(profile,item.id),item);
      open(before,'outfit',ok?item.name+'に きがえたよ！':'きがえられなかったよ。','shop-name-'+item.id);
    });
  }
  function apply(change,item){
    if(saving)return false;
    saving=true;
    const prior=JSON.stringify(profile.shop),coins=profile.treasure.coins;
    try {
      if(change()!==true)return false;
      onChanged?.(item);
      if(save()!==false)return true;
    } catch {/* rollback on a save failure */}
    finally {saving=false;}
    profile.shop=JSON.parse(prior);
    profile.treasure.coins=coins;
    onChanged?.(item);
    return false;
  }
  function confirmPurchase(before,tab,item,onCancel=null){
    const currency=item?.currency??'coins', price=item?shopPrice(profile,item):GEM_EXCHANGE.coins;
    if(!Number.isFinite(price)||balance(currency)<price){open(before,tab,'コインか ジェムが たりないよ。','shop-tab-'+tab);return;}
    const focus=item?'shop-buy-'+item.id:'shop-exchange';
    const name=item?.name??'ジェムとの こうかん';
    const verb=item?(item.category==='boost'?'レベルアップ':'かう'):'こうかんする';
    const exchange=item?'':'<div><dt>もらう ジェム</dt><dd data-money="gems">'+currencyIcon('gems')+quantity('gems',GEM_EXCHANGE.gems)+'</dd></div>';
    openPanel('shop','<section class="shop-shell shop-confirm">'+heading('これで いい？')+renderWallet()+'<div class="shop-confirm-card">'+
      '<h3>'+safeAttr(name)+'</h3><dl><div><dt>つかう '+currencyName(currency)+'</dt><dd data-money="'+currency+'">'+currencyIcon(currency)+quantity(currency,price)+'</dd></div>'+
      '<div><dt>あとで のこる</dt><dd>'+quantity(currency,balance(currency)-price)+'</dd></div>'+exchange+'</dl></div>'+
      '<div class="shop-confirm-actions">'+action('shop-cancel','やめる','quiet','autofocus')+
      action('shop-confirm',verb)+'</div></section>');
    on('shop-cancel',()=>onCancel?onCancel():open(before,tab,'',focus));
    on('shop-confirm',()=>{
      const didBuy=apply(()=>item?buyShopItem(profile,item.id):exchangeShopGems(profile,1),item);
      const nextFocus=didBuy&&item?(['boost','furniture'].includes(item.category)?'shop-name-'+item.id:'shop-equip-'+item.id):focus;
      const msg=didBuy?item?(item.category==='boost'?item.name+'が レベルアップ！':item.name+'を かったよ。 '+(item.category==='furniture'?'おうちで かざれるよ。':soldier(item)?'ここで はいちできるよ。':item.category==='weapon'?'くんれんじょうで そうびできるよ。':'ここで そうびできるよ。')):
        'ジェムが '+quantity('gems',GEM_EXCHANGE.gems)+' ふえたよ。':'できなかったよ。 おかねは へっていないよ。';
      open(before,tab,msg,nextFocus);

    });
  }
  return {open};
}
