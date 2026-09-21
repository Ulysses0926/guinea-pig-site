// 鼠鼠迴轉食堂：60 秒限時，左鍵吃、右鍵踢。美工全部為手寫 SVG。
(function(){
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = 800, H = 500;
  canvas.width = W; canvas.height = H;

  const CFG = {
    roundTime: 60, countdown: 1.5,
    stunMild: 0.5, stunSevere: 1.0,
    badChance: 0.36, badChanceAdv: 0.44, suppChance: 0.08, comboCap: 10,
    slotX: [400, 560, 700, 830], beltY: 385, mouth: {x:400, y:247}
  };
  const BEST_KEY = 'gp_sushi_best_60';

  // ---------- 美工：食物（viewBox 100x100） ----------
  const SKB = 'stroke="#7A4E2E" stroke-linecap="round" stroke-linejoin="round"';
  const SK = SKB+' stroke-width="4"', SK3 = SKB+' stroke-width="3"';
  const ART = {
    hay:
      [[22,22,-21.8],[36,16,-10.4],[50,13,0],[64,16,10.4],[78,22,21.8]].map(p=>
        '<path d="M50 92 L'+p[0]+' '+p[1]+'" stroke="#7A4E2E" stroke-width="9" stroke-linecap="round"/>'+
        '<path d="M50 92 L'+p[0]+' '+p[1]+'" stroke="#B7C468" stroke-width="4" stroke-linecap="round"/>').join('')+
      [[22,22,-21.8],[36,16,-10.4],[50,13,0],[64,16,10.4],[78,22,21.8]].map(p=>
        '<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="5.5" ry="12" transform="rotate('+p[2]+' '+p[0]+' '+p[1]+')" fill="#8FA04A" '+SK3+'/>').join('')+
      '<rect x="37" y="60" width="26" height="10" rx="4" fill="#C05040" '+SK3+'/>',
    pepper:
      '<path d="M50 30 C30 22 14 36 18 58 C21 80 34 90 42 86 C47 90 53 90 58 86 C66 90 79 80 82 58 C86 36 70 22 50 30Z" fill="#E0523A" '+SK+'/>'+
      '<path d="M42 84 C37 68 38 50 44 36 M58 84 C63 68 62 50 56 36" fill="none" stroke="#A8321F" stroke-width="2.5" stroke-linecap="round"/>'+
      '<path d="M45 31 C45 20 50 14 58 11 L63 18 C57 20 56 25 56 31Z" fill="#6FA04E" '+SK3+'/>'+
      '<ellipse cx="29" cy="50" rx="4" ry="10" fill="#FFF" opacity=".55"/>',
    lettuce:
      '<path d="M50 92 C30 88 16 66 20 40 C18 30 26 28 28 20 C36 22 40 12 50 10 C60 12 64 22 72 20 C74 28 82 30 80 40 C84 66 70 88 50 92Z" fill="#8CC26A" '+SK+'/>'+
      '<path d="M50 88 C38 82 30 62 34 40 C40 30 44 26 50 22 C56 26 60 30 66 40 C70 62 62 82 50 88Z" fill="#B9DD8E"/>'+
      '<path d="M50 90 L50 30 M50 70 L38 56 M50 70 L62 56 M50 52 L40 40 M50 52 L60 40" fill="none" stroke="#F2F7E0" stroke-width="4" stroke-linecap="round"/>',
    cucumber:
      '<g transform="rotate(-25 50 50)"><rect x="10" y="34" width="76" height="26" rx="13" fill="#5E9C4A" '+SK+'/>'+
      '<path d="M22 42 H74" stroke="#8CC26A" stroke-width="4" stroke-linecap="round"/>'+
      '<circle cx="30" cy="52" r="1.8" fill="#3E7030"/><circle cx="46" cy="53" r="1.8" fill="#3E7030"/><circle cx="62" cy="52" r="1.8" fill="#3E7030"/></g>'+
      '<circle cx="68" cy="72" r="17" fill="#5E9C4A" '+SK+'/><circle cx="68" cy="72" r="12" fill="#E4F5C4"/>'+
      '<ellipse cx="68" cy="66" rx="1.6" ry="3" fill="#B5D08A"/><ellipse cx="62" cy="75" rx="1.6" ry="3" transform="rotate(60 62 75)" fill="#B5D08A"/><ellipse cx="74" cy="75" rx="1.6" ry="3" transform="rotate(-60 74 75)" fill="#B5D08A"/>',
    carrot:
      '<path d="M34 30 C24 22 18 12 22 5 C31 10 38 20 40 28Z" fill="#6FA04E" '+SK3+'/>'+
      '<path d="M30 34 C18 32 9 26 7 18 C18 17 28 22 34 30Z" fill="#7DB35A" '+SK3+'/>'+
      '<path d="M28 30 C40 20 56 26 61 38 C68 56 82 78 90 94 C72 86 48 72 33 59 C22 50 20 38 28 30Z" fill="#F08A3C" '+SK+'/>'+
      '<path d="M44 34 l7 7 M38 50 l8 5 M58 56 l7 5 M60 74 l7 3" stroke="#C0621F" stroke-width="2.5" stroke-linecap="round"/>',
    broccoli:
      '<path d="M41 58 L38 90 Q50 96 62 90 L59 58Z" fill="#9CC76A" '+SK+'/>'+
      '<circle cx="30" cy="48" r="16" fill="#4E8C3E" '+SK+'/><circle cx="70" cy="48" r="16" fill="#4E8C3E" '+SK+'/>'+
      '<circle cx="50" cy="34" r="21" fill="#5A9A48" '+SK+'/><circle cx="40" cy="58" r="12" fill="#4E8C3E" '+SK+'/><circle cx="60" cy="58" r="12" fill="#4E8C3E" '+SK+'/>'+
      '<circle cx="44" cy="28" r="3" fill="#8CC26A"/><circle cx="56" cy="36" r="2.5" fill="#8CC26A"/><circle cx="28" cy="44" r="2.5" fill="#8CC26A"/><circle cx="72" cy="46" r="2.5" fill="#8CC26A"/>',
    apple:
      '<path d="M50 34 C40 24 18 28 18 54 C18 76 34 92 44 90 C48 90 49 88 50 88 C51 88 52 90 56 90 C66 92 82 76 82 54 C82 28 60 24 50 34Z" fill="#D9473A" '+SK+'/>'+
      '<path d="M50 34 C50 26 52 20 56 15" fill="none" '+SK+'/>'+
      '<path d="M57 22 C64 11 76 13 80 16 C75 27 64 29 57 22Z" fill="#6FA04E" '+SK3+'/>'+
      '<ellipse cx="31" cy="50" rx="5" ry="10" transform="rotate(15 31 50)" fill="#FFF" opacity=".5"/>',
    strawberry:
      '<path d="M50 93 C34 83 16 61 20 41 C24 27 40 27 50 33 C60 27 76 27 80 41 C84 61 66 83 50 93Z" fill="#E5484D" '+SK+'/>'+
      [[36,48],[50,46],[64,48],[30,62],[43,62],[57,62],[70,62],[40,75],[52,76],[62,74]].map(p=>'<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="1.8" ry="2.8" fill="#FCE08A"/>').join('')+
      '<path d="M50 36 L36 30 L43 24 L38 13 L50 20 L62 13 L57 24 L64 30Z" fill="#6FA04E" '+SK3+'/>',
    vitc:
      '<circle cx="50" cy="52" r="35" fill="#F7A63C" '+SK+'/><circle cx="50" cy="52" r="27" fill="none" stroke="#FFD58A" stroke-width="3"/>'+
      '<path d="M62 40 A16 16 0 1 0 62 64" fill="none" stroke="#FFF8F0" stroke-width="8" stroke-linecap="round"/>'+
      '<path d="M82 14 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5Z" fill="#FFD58A" stroke="#7A4E2E" stroke-width="2" stroke-linejoin="round"/>',
    probiotic:
      '<rect x="28" y="32" width="44" height="58" rx="9" fill="#DCEBF5" '+SK+'/>'+
      '<rect x="33" y="14" width="34" height="18" rx="5" fill="#4E7AB0" '+SK+'/>'+
      '<path d="M40 18 V28 M50 18 V28 M60 18 V28" stroke="#2F5788" stroke-width="2.5" stroke-linecap="round"/>'+
      '<rect x="28" y="46" width="44" height="30" fill="#FFF8F0" stroke="#7A4E2E" stroke-width="3"/>'+
      '<rect x="34" y="52" width="16" height="7" rx="3.5" fill="#F28AB0"/><rect x="50" y="63" width="16" height="7" rx="3.5" fill="#6FB6D9"/><circle cx="60" cy="55" r="3.5" fill="#8CC26A"/><circle cx="40" cy="67" r="3.5" fill="#F7A63C"/>',
    chocolate:
      '<g transform="rotate(-12 50 50)"><rect x="22" y="12" width="56" height="54" rx="5" fill="#6B3E26" '+SK+'/>'+
      '<rect x="28" y="18" width="19" height="15" rx="2" fill="#855234"/><rect x="53" y="18" width="19" height="15" rx="2" fill="#855234"/>'+
      '<rect x="28" y="38" width="19" height="12" rx="2" fill="#855234"/><rect x="53" y="38" width="19" height="12" rx="2" fill="#855234"/>'+
      '<rect x="18" y="56" width="64" height="34" rx="4" fill="#C05040" '+SK+'/>'+
      '<polygon points="18,62 22,50 30,58 38,50 46,58 54,50 62,58 70,50 78,58 82,50 82,63 18,63" fill="#E8E2D6" '+SK3+'/>'+
      '<rect x="30" y="70" width="40" height="9" rx="4.5" fill="#F4C9A0"/></g>',
    onion:
      '<path d="M50 24 C47 14 50 10 46 5 M50 24 C53 16 55 12 59 8" fill="none" stroke="#7A4E2E" stroke-width="7" stroke-linecap="round"/>'+
      '<path d="M50 24 C47 14 50 10 46 5 M50 24 C53 16 55 12 59 8" fill="none" stroke="#8CC26A" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M50 22 C46 30 22 40 20 62 C20 80 36 90 50 90 C64 90 80 80 80 62 C78 40 54 30 50 22Z" fill="#B86F9E" '+SK+'/>'+
      '<path d="M50 27 C40 44 36 66 44 88 M50 27 C60 44 64 66 56 88 M38 40 C28 54 28 72 34 82 M62 40 C72 54 72 72 66 82" fill="none" stroke="#8A4A78" stroke-width="2.5" stroke-linecap="round"/>'+
      '<path d="M44 90 l-2 6 M50 91 v6 M56 90 l2 6" stroke="#7A4E2E" stroke-width="2.5" stroke-linecap="round"/>'+
      '<ellipse cx="32" cy="58" rx="3.5" ry="8" fill="#FFF" opacity=".4"/>',
    potato:
      '<path d="M60 22 C58 12 64 8 70 6 C72 14 70 20 66 25Z" fill="#9CC76A" '+SK3+'/>'+
      '<path d="M24 40 C30 20 58 16 74 28 C90 40 88 70 72 82 C56 92 30 88 20 70 C14 58 18 48 24 40Z" fill="#C9A06A" '+SK+'/>'+
      '<ellipse cx="38" cy="44" rx="4" ry="2.5" fill="#9C7444"/><ellipse cx="62" cy="40" rx="3.5" ry="2.2" fill="#9C7444"/><ellipse cx="54" cy="62" rx="4" ry="2.5" fill="#9C7444"/><ellipse cx="32" cy="66" rx="3.5" ry="2.2" fill="#9C7444"/><ellipse cx="72" cy="60" rx="3.5" ry="2.2" fill="#9C7444"/>',
    avocado:
      '<path d="M50 10 C38 10 34 26 30 40 C22 52 18 66 24 78 C30 90 42 94 50 94 C58 94 70 90 76 78 C82 66 78 52 70 40 C66 26 62 10 50 10Z" fill="#4E7A3A" '+SK+'/>'+
      '<path d="M50 10 C38 10 34 26 30 40 C22 52 18 66 24 78 C30 90 42 94 50 94 C58 94 70 90 76 78 C82 66 78 52 70 40 C66 26 62 10 50 10Z" fill="#CFE085" transform="translate(50 56) scale(.8) translate(-50 -56)"/>'+
      '<circle cx="50" cy="68" r="14" fill="#8A5636" '+SK3+'/><ellipse cx="45" cy="63" rx="3" ry="5" transform="rotate(30 45 63)" fill="#FFF" opacity=".4"/>',
    candy:
      '<g transform="rotate(-20 50 50)"><path d="M32 50 L8 32 Q15 50 8 68Z" fill="#F9C2D6" '+SK+'/><path d="M68 50 L92 32 Q85 50 92 68Z" fill="#F9C2D6" '+SK+'/>'+
      '<circle cx="50" cy="50" r="21" fill="#F28AB0" '+SK+'/>'+
      '<path d="M50 50 C50 40 62 38 64 48 C66 60 50 68 40 60 C30 50 38 34 52 33" fill="none" stroke="#FFF8F0" stroke-width="4" stroke-linecap="round"/></g>',
    bread:
      '<path d="M22 40 C12 36 14 16 32 18 C40 10 60 10 68 18 C86 16 88 36 78 40 L78 84 Q78 88 74 88 L26 88 Q22 88 22 84Z" fill="#D9974E" '+SK+'/>'+
      '<path d="M22 40 C12 36 14 16 32 18 C40 10 60 10 68 18 C86 16 88 36 78 40 L78 84 Q78 88 74 88 L26 88 Q22 88 22 84Z" fill="#FBE6B8" transform="translate(50 50) scale(.8) translate(-50 -50)"/>'+
      '<circle cx="42" cy="46" r="2.5" fill="#EBCB8E"/><circle cx="58" cy="58" r="3" fill="#EBCB8E"/><circle cx="44" cy="68" r="2.5" fill="#EBCB8E"/><circle cx="60" cy="40" r="2" fill="#EBCB8E"/>'
    ,tomato:
      '<ellipse cx="50" cy="58" rx="35" ry="31" fill="#E0452F" '+SK+'/>'+
      '<path d="M50 32 L36 26 L43 36 L30 40 L45 42 L50 52 L55 42 L70 40 L57 36 L64 26Z" fill="#5E9C4A" '+SK3+'/>'+
      '<path d="M50 32 C50 24 52 20 56 16" fill="none" '+SK+'/>'+
      '<ellipse cx="29" cy="58" rx="5" ry="10" transform="rotate(12 29 58)" fill="#FFF" opacity=".5"/>',
    cilantro:
      '<path d="M50 94 C50 74 48 60 50 44 M50 78 C42 68 34 62 26 56 M50 72 C58 64 66 58 74 52" fill="none" stroke="#7A4E2E" stroke-width="7" stroke-linecap="round"/>'+
      '<path d="M50 94 C50 74 48 60 50 44 M50 78 C42 68 34 62 26 56 M50 72 C58 64 66 58 74 52" fill="none" stroke="#8CC26A" stroke-width="3" stroke-linecap="round"/>'+
      [[50,30],[24,44],[76,40]].map(c=>
        [[-10,4],[10,4],[0,-9]].map(d=>'<circle cx="'+(c[0]+d[0])+'" cy="'+(c[1]+d[1])+'" r="10.5" fill="#5FA64A" '+SK3+'/>').join('')+
        '<circle cx="'+c[0]+'" cy="'+(c[1]+1)+'" r="8" fill="#5FA64A"/>'+
        '<path d="M'+c[0]+' '+(c[1]+10)+' V'+(c[1]-6)+'" stroke="#8CC26A" stroke-width="2" stroke-linecap="round"/>').join(''),
    kiwi:
      '<ellipse cx="50" cy="54" rx="37" ry="33" fill="#8A6238" '+SK+'/>'+
      '<ellipse cx="50" cy="54" rx="31" ry="27" fill="#A7CF5A"/>'+
      '<ellipse cx="50" cy="54" rx="11" ry="9" fill="#F2F7E0"/>'+
      Array.from({length:12},(_,i)=>{const a=i*Math.PI/6, x=(50+Math.cos(a)*19).toFixed(1), y=(54+Math.sin(a)*16).toFixed(1); return '<ellipse cx="'+x+'" cy="'+y+'" rx="1.7" ry="3" transform="rotate('+(i*30+90)+' '+x+' '+y+')" fill="#2B1D12"/>';}).join(''),
    dandelion:
      '<path d="M30 94 L26 80 L12 78 L24 68 L10 60 L25 54 L14 42 L29 40 L24 26 L34 30 L36 8 L44 30 L52 28 L46 42 L58 46 L46 56 L58 64 L44 70 L52 82 L38 80Z" fill="#6FA04E" '+SK3+'/>'+
      '<path d="M32 90 L36 16" stroke="#C9E3A8" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M72 94 C72 80 74 66 78 54" fill="none" stroke="#7A4E2E" stroke-width="7" stroke-linecap="round"/><path d="M72 94 C72 80 74 66 78 54" fill="none" stroke="#9CC76A" stroke-width="3" stroke-linecap="round"/>'+
      '<circle cx="78" cy="44" r="15" fill="#F7C948" '+SK3+'/>'+
      Array.from({length:10},(_,i)=>{const a=i*Math.PI/5; return '<path d="M78 44 L'+(78+Math.cos(a)*12).toFixed(1)+' '+(44+Math.sin(a)*12).toFixed(1)+'" stroke="#D99A1F" stroke-width="2" stroke-linecap="round"/>';}).join('')+
      '<circle cx="78" cy="44" r="4" fill="#D99A1F"/>',
    blueberry:
      '<path d="M44 30 C50 16 64 14 74 18 C70 30 58 36 44 30Z" fill="#6FA04E" '+SK3+'/>'+
      [[34,62,19],[66,60,19],[50,40,17]].map(c=>'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="#4E63A8" '+SK+'/>'+
        '<path d="M'+(c[0]-5)+' '+(c[1]-3)+' l5 -4 l5 4 l-2 6 h-6Z" fill="#2F3F78"/>'+
        '<ellipse cx="'+(c[0]-8)+'" cy="'+(c[1]-6)+'" rx="3" ry="5" transform="rotate(30 '+(c[0]-8)+' '+(c[1]-6)+')" fill="#FFF" opacity=".35"/>').join(''),
    iceberg:
      '<path d="M50 14 C62 10 74 18 78 26 C90 32 92 48 86 58 C90 72 78 88 64 88 C56 94 42 94 36 88 C20 88 10 72 14 58 C8 46 12 30 24 26 C28 16 40 10 50 14Z" fill="#CFE8A8" '+SK+'/>'+
      '<path d="M50 20 C40 34 38 56 46 84 M50 20 C62 32 66 56 58 84 M30 32 C24 46 24 64 32 78 M70 32 C78 46 78 64 70 78 M50 20 C50 40 52 60 52 86" fill="none" stroke="#A9CC7A" stroke-width="2.5" stroke-linecap="round"/>'+
      '<path d="M22 40 C18 44 20 50 16 54 M80 40 C84 46 80 52 84 58" fill="none" stroke="#F2F7E0" stroke-width="3" stroke-linecap="round"/>',
    chili:
      '<path d="M30 26 C44 22 60 34 70 52 C78 66 86 80 92 92 C74 88 56 78 44 64 C34 52 26 40 24 32 C24 28 26 26 30 26Z" fill="#D9382A" '+SK+'/>'+
      '<path d="M22 34 C16 28 18 18 28 20 C34 20 36 26 32 30Z" fill="#5E9C4A" '+SK3+'/>'+
      '<path d="M22 22 C18 16 14 12 8 10" fill="none" '+SK+'/>'+
      '<path d="M40 38 C50 46 58 58 64 68" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" opacity=".45"/>',
    seeds:
      [[34,40,-25],[64,44,20],[48,70,5]].map(c=>'<g transform="rotate('+c[2]+' '+c[0]+' '+c[1]+')">'+
        '<path d="M'+c[0]+' '+(c[1]-24)+' C'+(c[0]+14)+' '+(c[1]-8)+' '+(c[0]+12)+' '+(c[1]+16)+' '+c[0]+' '+(c[1]+20)+' C'+(c[0]-12)+' '+(c[1]+16)+' '+(c[0]-14)+' '+(c[1]-8)+' '+c[0]+' '+(c[1]-24)+'Z" fill="#3A332C" '+SK3+'/>'+
        '<path d="M'+(c[0]-4)+' '+(c[1]-12)+' C'+(c[0]-6)+' '+c[1]+' '+(c[0]-5)+' '+(c[1]+10)+' '+(c[0]-3)+' '+(c[1]+15)+' M'+(c[0]+4)+' '+(c[1]-12)+' C'+(c[0]+6)+' '+c[1]+' '+(c[0]+5)+' '+(c[1]+10)+' '+(c[0]+3)+' '+(c[1]+15)+'" fill="none" stroke="#E8E2D6" stroke-width="2.5" stroke-linecap="round"/></g>').join(''),
    cheese:
      '<path d="M10 62 L70 24 L92 46 L92 80 L10 80Z" fill="#F7C948" '+SK+'/>'+
      '<path d="M10 62 L70 24 L92 46Z" fill="#FBE08A" '+SK3+'/>'+
      '<circle cx="34" cy="70" r="6" fill="#D99A1F"/><circle cx="62" cy="66" r="4.5" fill="#D99A1F"/><circle cx="78" cy="72" r="5" fill="#D99A1F"/><ellipse cx="62" cy="42" rx="6" ry="3.5" fill="#E8B93A"/>',
    garlic:
      '<path d="M50 8 C46 18 50 24 44 30 C26 38 14 54 18 72 C20 84 32 92 50 92 C68 92 80 84 82 72 C86 54 74 38 56 30 C52 24 56 18 50 8Z" fill="#F5EFE2" '+SK+'/>'+
      '<path d="M44 32 C34 48 32 70 40 90 M56 32 C66 48 68 70 60 90 M50 30 V91" fill="none" stroke="#C9B8D0" stroke-width="2.5" stroke-linecap="round"/>'+
      '<path d="M24 60 C22 70 26 80 32 86" fill="none" stroke="#D9C7E0" stroke-width="4" stroke-linecap="round"/>'+
      '<path d="M42 92 l-3 5 M50 93 v5 M58 92 l3 5" stroke="#7A4E2E" stroke-width="2.5" stroke-linecap="round"/>',
    scallion:
      [[-16,'#5E9C4A'],[0,'#6FB055'],[16,'#5E9C4A']].map(d=>'<g transform="rotate('+(d[0]*0.9)+' 50 86)">'+
        '<path d="M44 86 L45 40 L47 8 L53 8 L55 40 L56 86 C56 94 44 94 44 86Z" fill="'+d[1]+'" '+SK3+'/>'+
        '<path d="M44 86 L44.6 60 H55.4 L56 86 C56 94 44 94 44 86Z" fill="#F5F3E6" '+SK3+'/>'+
        '<path d="M47 94 v4 M50 95 v4 M53 94 v4" stroke="#7A4E2E" stroke-width="2" stroke-linecap="round"/></g>').join('')+
      '<rect x="32" y="52" width="36" height="9" rx="4" fill="#C05040" '+SK3+'/>'
  };

  // cat: g 可吃 / s 保健品 / m 輕度錯誤（麻痺 0.5s）/ x 嚴重錯誤（麻痺 1s）
  const FOODS = [
    {id:'hay',n:'提摩西草',cat:'g',sc:10,w:22,tip:'主食！需無限量供應來磨牙'},
    {id:'pepper',n:'甜椒',cat:'g',sc:10,w:15,tip:'維生素C之王！每日可給'},
    {id:'lettuce',n:'蘿蔓生菜',cat:'g',sc:10,w:14,tip:'選蘿蔓生菜，別選冰山生菜'},
    {id:'cucumber',n:'小黃瓜',cat:'g',sc:10,w:12,tip:'水分多，夏天適量補水'},
    {id:'carrot',n:'紅蘿蔔',cat:'g',sc:10,w:12,tip:'糖分高，當點心少量給'},
    {id:'broccoli',n:'花椰菜',cat:'g',sc:10,w:10,tip:'富含維C，但吃多易脹氣'},
    {id:'apple',n:'蘋果',cat:'g',sc:10,w:8,tip:'記得去籽！籽含氰化物'},
    {id:'strawberry',n:'草莓',cat:'g',sc:10,w:7,tip:'糖分高，偶爾當獎勵'},
    {id:'vitc',n:'維他命C',cat:'s',sc:20,w:5,tip:'天竺鼠無法自行合成維C！'},
    {id:'probiotic',n:'益生菌',cat:'s',sc:20,w:3,tip:'幫助腸道菌群健康'},
    {id:'chocolate',n:'巧克力',cat:'x',sc:5,w:8,tip:'含可可鹼，劇毒！'},
    {id:'onion',n:'洋蔥',cat:'x',sc:5,w:7,tip:'破壞紅血球，可致命！'},
    {id:'potato',n:'馬鈴薯',cat:'m',sc:5,w:8,tip:'含龍葵鹼，生食有毒'},
    {id:'avocado',n:'酪梨',cat:'m',sc:5,w:7,tip:'含 persin，天竺鼠不能代謝'},
    {id:'candy',n:'糖果',cat:'m',sc:5,w:9,tip:'糖鹽添加物通通不行'},
    {id:'bread',n:'麵包',cat:'m',sc:5,w:9,tip:'穀物難消化，容易脹氣'},
    // 進階難度：容易和能吃的搞混
    {id:'tomato',n:'番茄',cat:'g',sc:10,w:10,adv:true,tip:'果肉可少量給；綠色蒂頭和莖葉有毒要去掉'},
    {id:'cilantro',n:'香菜',cat:'g',sc:10,w:10,adv:true,tip:'富含維C，多數天竺鼠很愛'},
    {id:'kiwi',n:'奇異果',cat:'g',sc:10,w:8,adv:true,tip:'維C高但偏酸偏甜，偶爾一小片'},
    {id:'dandelion',n:'蒲公英葉',cat:'g',sc:10,w:9,adv:true,tip:'可以吃！但要確定沒噴農藥，鈣偏高別天天給'},
    {id:'blueberry',n:'藍莓',cat:'g',sc:10,w:8,adv:true,tip:'糖分高，一次一兩顆當獎勵'},
    {id:'iceberg',n:'冰山生菜',cat:'m',sc:5,w:11,adv:true,tip:'幾乎沒營養、水分太多，容易拉肚子'},
    {id:'chili',n:'辣椒',cat:'m',sc:5,w:10,adv:true,tip:'辣椒素會刺激腸胃，和甜椒不一樣！'},
    {id:'seeds',n:'葵瓜子',cat:'m',sc:5,w:9,adv:true,tip:'那是倉鼠零食！太油又容易噎到'},
    {id:'cheese',n:'起司',cat:'m',sc:5,w:8,adv:true,tip:'天竺鼠不能消化乳製品'},
    {id:'garlic',n:'大蒜',cat:'x',sc:5,w:9,adv:true,tip:'和洋蔥同屬蔥科，會破壞紅血球！'},
    {id:'scallion',n:'青蔥',cat:'x',sc:5,w:9,adv:true,tip:'蔥、韭菜、蒜苗都是蔥科，通通有毒'}
  ];
  // 難度：normal＝原本 16 種；adv＝再加 11 種容易搞混的，壞食物比例較高
  let mode='normal', POOL=null;
  function setMode(m){
    mode=m==='adv'?'adv':'normal';
    const list=FOODS.filter(f=>mode==='adv'||!f.adv);
    POOL={ good:list.filter(f=>f.cat==='g'), supp:list.filter(f=>f.cat==='s'), bad:list.filter(f=>f.cat==='m'||f.cat==='x') };
  }
  setMode('normal');

  // ---------- 美工：主角（viewBox 300x230） ----------
  function pigSVG(pose){
    const P=SKB+' stroke-width="5"', P4=SKB+' stroke-width="4"';
    const happyEyes='<path d="M72 118 q10 -13 20 0 M148 118 q10 -13 20 0" fill="none" '+P+'/>';
    const dotEyes='<circle cx="82" cy="115" r="9" fill="#2B1D12"/><circle cx="158" cy="115" r="9" fill="#2B1D12"/><circle cx="85" cy="112" r="3" fill="#FFF"/><circle cx="161" cy="112" r="3" fill="#FFF"/>';
    const nose='<ellipse cx="120" cy="138" rx="9" ry="6" fill="#E58A8A" stroke="#7A4E2E" stroke-width="3"/>';
    const blush='<ellipse cx="66" cy="146" rx="13" ry="7" fill="#F4A8A0" opacity=".65"/><ellipse cx="174" cy="146" rx="13" ry="7" fill="#F4A8A0" opacity=".65"/>';
    const restPaws='<ellipse cx="90" cy="206" rx="17" ry="11" fill="#FFF8F0" '+P4+'/><ellipse cx="150" cy="206" rx="17" ry="11" fill="#FFF8F0" '+P4+'/>';
    let eyes=dotEyes, mouth, paws=restPaws, tint='', extra='', cheeks=blush;
    if(pose==='eat'){
      eyes=happyEyes;
      mouth='<ellipse cx="120" cy="160" rx="16" ry="14" fill="#8A3A30" '+P4+'/><ellipse cx="120" cy="167" rx="9" ry="5" fill="#E58A8A"/><rect x="113" y="147" width="14" height="8" rx="2" fill="#FFF" stroke="#7A4E2E" stroke-width="2"/>';
    }else if(pose==='chew'){
      eyes=happyEyes;
      cheeks='<circle cx="62" cy="150" r="21" fill="#F2B277" '+P4+'/><circle cx="178" cy="150" r="21" fill="#F2B277" '+P4+'/><ellipse cx="60" cy="152" rx="10" ry="6" fill="#F4A8A0" opacity=".7"/><ellipse cx="180" cy="152" rx="10" ry="6" fill="#F4A8A0" opacity=".7"/>';
      mouth='<path d="M108 152 q6 7 12 0 q6 7 12 0" fill="none" '+P4+'/>';
    }else if(pose==='sick'){
      eyes='<path d="M70 105 l20 10 l-20 10 M170 105 l-20 10 l20 10" fill="none" '+P+'/>';
      tint='<ellipse cx="120" cy="92" rx="92" ry="46" fill="#8FBF6A" opacity=".55" clip-path="url(#b)"/>';
      mouth='<path d="M100 158 q7 -9 13 0 t13 0 t13 0" fill="none" '+P4+'/>';
      cheeks='';
      paws='<ellipse cx="102" cy="196" rx="19" ry="11" transform="rotate(-18 102 196)" fill="#FFF8F0" '+P4+'/><ellipse cx="138" cy="196" rx="19" ry="11" transform="rotate(18 138 196)" fill="#FFF8F0" '+P4+'/>';
      extra='<path d="M120 176 m0 0 a4 4 0 1 1 -5 -4 a8 8 0 1 1 12 8 a13 13 0 1 1 -19 -13" fill="none" stroke="#C05040" stroke-width="3.5" stroke-linecap="round"/>'+
            '<path d="M52 176 l10 6 l-10 6 l10 6 M188 176 l-10 6 l10 6 l-10 6" fill="none" stroke="#C05040" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'+
            '<path d="M196 52 c6 9 9 13 9 18 a9 9 0 0 1 -18 0 c0 -5 3 -9 9 -18Z" fill="#9CCBE8" stroke="#7A4E2E" stroke-width="3"/>'+
            '<path d="M36 40 c5 7 7 10 7 14 a7 7 0 0 1 -14 0 c0 -4 2 -7 7 -14Z" fill="#9CCBE8" stroke="#7A4E2E" stroke-width="3"/>';
    }else if(pose==='kick'){
      eyes=dotEyes+'<path d="M66 98 l26 9 M174 98 l-26 9" fill="none" '+P+'/>';
      mouth='<ellipse cx="120" cy="156" rx="6" ry="7" fill="#8A3A30" stroke="#7A4E2E" stroke-width="3"/>';
      paws='<ellipse cx="150" cy="206" rx="17" ry="11" fill="#FFF8F0" '+P4+'/>'+
           '<g transform="rotate(-24 20 196)"><ellipse cx="14" cy="196" rx="30" ry="15" fill="#FFF8F0" '+P4+'/><path d="M-10 190 v12 M0 187 v14" stroke="#7A4E2E" stroke-width="3" stroke-linecap="round"/></g>'+
           '<path d="M-24 160 h-16 M-22 176 h-22 M-26 222 h-16" stroke="#C05040" stroke-width="5" stroke-linecap="round"/>';
    }else{
      mouth='<path d="M120 144 v8 M120 152 q-8 9 -16 2 M120 152 q8 9 16 2" fill="none" '+P4+'/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 0 360 230" width="720" height="460">'+
      '<defs><clipPath id="b"><ellipse cx="120" cy="130" rx="100" ry="80"/></clipPath></defs>'+
      '<ellipse cx="34" cy="74" rx="21" ry="16" transform="rotate(-28 34 74)" fill="#C98A5A" '+P+'/><ellipse cx="206" cy="74" rx="21" ry="16" transform="rotate(28 206 74)" fill="#C98A5A" '+P+'/>'+
      '<ellipse cx="120" cy="130" rx="100" ry="80" fill="#E8A25C"/>'+
      '<g clip-path="url(#b)"><ellipse cx="196" cy="104" rx="52" ry="62" fill="#B8703A"/><ellipse cx="120" cy="124" rx="36" ry="78" fill="#FFF8F0"/><ellipse cx="120" cy="212" rx="70" ry="36" fill="#FFF8F0"/></g>'+
      tint+
      '<ellipse cx="120" cy="130" rx="100" ry="80" fill="none" '+P+'/>'+
      '<path d="M104 56 q6 -12 16 -4 q8 -10 16 2" fill="none" '+P4+'/>'+
      cheeks+eyes+nose+mouth+extra+paws+'</svg>';
  }

  const IMG = {};
  function loadSVG(key, svg){
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    IMG[key] = im;
  }
  FOODS.forEach(f=>loadSVG(f.id,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="300" height="300">'+ART[f.id]+'</svg>'));
  ['idle','eat','chew','sick','kick'].forEach(p=>loadSVG('pig_'+p,pigSVG(p)));

  // ---------- 狀態 ----------
  let paused=false;
  let S=null, animId=null, lt=0, gameTabActive=false, eatLog=[], best=0;
  const bestKey=()=>BEST_KEY+(mode==='adv'?'_adv':'');
  function loadBest(){ best=0; try{ best=parseInt(localStorage.getItem(bestKey()),10)||0; }catch(e){} }
  loadBest();

  const $=id=>document.getElementById(id);
  const elTime=$('gameTime'), elBar=$('gameTimeBar'), elScore=$('gameScore'), elBest=$('gameBest'),
        elTip=$('gameTip'), btnEat=$('btnEat'), btnKick=$('btnKick');

  function wRand(arr){
    let tot=arr.reduce((s,i)=>s+i.w,0), r=Math.random()*tot;
    for(const i of arr){r-=i.w;if(r<=0)return i;}
    return arr[arr.length-1];
  }
  function pickFood(prevId){
    for(let k=0;k<6;k++){
      const r=Math.random();
      const bc = mode==='adv' ? CFG.badChanceAdv : CFG.badChance;
      const f = r<CFG.suppChance ? wRand(POOL.supp) : r<CFG.suppChance+bc ? wRand(POOL.bad) : wRand(POOL.good);
      if(f.id!==prevId) return f;
    }
    return wRand(POOL.good);
  }
  function pushItem(x){
    const last=S.queue[S.queue.length-1];
    S.queue.push({food:pickFood(last&&last.food.id), x:x});
  }
  function initS(){
    const s={running:false,over:false,countdown:CFG.countdown,time:CFG.roundTime,score:0,combo:0,maxCombo:0,
      queue:[],fx:[],floats:[],stun:0,stunDur:0,pose:'idle',poseT:0,belt:0,beltTarget:0,shake:0,
      stats:{eatOk:0,kickOk:0,eatBad:0,kickBad:0}};
    return s;
  }

  // ---------- 音樂與音效（WebAudio 即時合成，柔和音色；只在開始遊戲後發聲） ----------
  const MUTE_KEY='gp_sushi_mute';
  const Snd=(function(){
    let ac=null, master=null, music=null, sfx=null, noiseBuf=null;
    let timer=null, nextT=0, step=0, bpm=108, muted=false;
    try{ muted=localStorage.getItem(MUTE_KEY)==='1'; }catch(e){}
    const hz=m=>440*Math.pow(2,(m-69)/12);
    // 8 小節循環，8 分音符一格；0＝休止
    const MEL=[[76,0,79,76,84,0,79,0],[81,0,84,81,76,0,72,0],[77,0,81,77,84,0,81,0],[79,0,83,79,86,83,79,0],
               [76,79,84,0,88,0,84,79],[81,84,88,0,84,0,81,0],[77,81,86,0,81,0,77,74],[79,0,83,0,86,83,79,0]];
    const BASS=[48,45,41,43,48,45,50,43];
    const CHORD=[[60,64,67],[57,60,64],[57,60,65],[59,62,67],[60,64,67],[57,60,64],[57,62,65],[59,62,67]];

    function ensure(){
      if(ac) return true;
      const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
      ac=new AC();
      const lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=5200; lp.Q.value=0.3;
      master=ac.createGain(); master.gain.value=muted?0:0.9;
      master.connect(lp); lp.connect(ac.destination);
      music=ac.createGain(); music.gain.value=0.55; music.connect(master);
      sfx=ac.createGain(); sfx.gain.value=0.8; sfx.connect(master);
      noiseBuf=ac.createBuffer(1,ac.sampleRate*0.3,ac.sampleRate);
      const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
      return true;
    }
    function tone(dest,type,f,t,peak,decay,attack){
      const o=ac.createOscillator(), a=ac.createGain();
      o.type=type; o.frequency.setValueAtTime(f,t);
      a.gain.setValueAtTime(0.0001,t); a.gain.linearRampToValueAtTime(peak,t+(attack||0.006));
      a.gain.exponentialRampToValueAtTime(0.0001,t+decay);
      o.connect(a); a.connect(dest); o.start(t); o.stop(t+decay+0.05);
      return o;
    }
    // 拇指琴：正弦基音＋很短的高泛音敲擊感
    function kalimba(dest,m,t,vol){ const f=hz(m); tone(dest,'sine',f,t,0.30*vol,0.75); tone(dest,'sine',f*3,t,0.06*vol,0.12); tone(dest,'sine',f*5.4,t,0.025*vol,0.05); }
    function bass(m,t){ const f=hz(m); tone(music,'sine',f,t,0.34,0.42,0.012); tone(music,'triangle',f*2,t,0.07,0.2,0.012); }
    function comp(ch,t){ ch.forEach(m=>tone(music,'triangle',hz(m),t,0.035,0.22,0.01)); }
    function noise(dest,t,peak,decay,type,freq){
      const s=ac.createBufferSource(); s.buffer=noiseBuf;
      const f=ac.createBiquadFilter(); f.type=type; f.frequency.value=freq;
      const a=ac.createGain(); a.gain.setValueAtTime(peak,t); a.gain.exponentialRampToValueAtTime(0.0001,t+decay);
      s.connect(f); f.connect(a); a.connect(dest); s.start(t); s.stop(t+decay+0.02);
    }
    function thump(dest,t,peak){ const o=tone(dest,'sine',130,t,peak,0.16,0.004); o.frequency.exponentialRampToValueAtTime(48,t+0.14); }

    function schedule(){
      if(!ac) return;
      while(nextT<ac.currentTime+0.14){
        const bar=Math.floor(step/8)%8, s=step%8, t=nextT;
        const n=MEL[bar][s]; if(n) kalimba(music,n,t,1);
        if(s===0||s===4) bass(BASS[bar],t); else if(s===6) bass(BASS[bar]+7,t);
        if(s===2||s===6) comp(CHORD[bar],t);
        noise(music,t,(s%2?0.05:0.028),0.045,'highpass',6000);         // 沙鈴
        if(s===2||s===6) tone(music,'sine',820,t,0.07,0.06,0.002);      // 木魚
        if(s===0||s===4) thump(music,t,0.22);
        nextT+=60/bpm/2; step++;
      }
    }
    return {
      unlock(){ if(!ensure()) return; if(ac.state==='suspended') ac.resume(); },
      startMusic(){
        if(!ensure()) return; this.stopMusic(true);
        bpm=108; step=0; nextT=ac.currentTime+0.06;
        music.gain.cancelScheduledValues(ac.currentTime); music.gain.setValueAtTime(0.55,ac.currentTime);
        timer=setInterval(schedule,25); schedule();
      },
      stopMusic(silent){
        if(timer){ clearInterval(timer); timer=null; }
        if(ac&&!silent){ const t=ac.currentTime; music.gain.cancelScheduledValues(t); music.gain.setValueAtTime(music.gain.value,t); music.gain.linearRampToValueAtTime(0.0001,t+0.25); }
      },
      get playing(){ return !!timer; },
      hurry(){ bpm=132; },
      pause(){ if(ac&&ac.state==='running') ac.suspend(); },
      resume(){ if(ac&&ac.state==='suspended') ac.resume(); },
      tick(hi){ if(!ensure()) return; tone(sfx,'sine',hi?1046:784,ac.currentTime,0.18,0.18,0.003); },
      eat(supp){ if(!ac) return; const t=ac.currentTime; kalimba(sfx,supp?91:88,t,0.9); kalimba(sfx,supp?96:91,t+0.07,0.9); },
      kick(ok){ if(!ac) return; const t=ac.currentTime; noise(sfx,t,0.22,0.16,'bandpass',1400); thump(sfx,t,0.4); if(ok) kalimba(sfx,84,t+0.06,0.7); },
      bad(severe){ if(!ac) return; const t=ac.currentTime;
        [[58,0],[55,0.16]].concat(severe?[[51,0.34],[46,0.54]]:[]).forEach(x=>{ tone(sfx,'triangle',hz(x[0]),t+x[1],0.26,0.3,0.01); tone(sfx,'sine',hz(x[0])*1.03,t+x[1],0.12,0.3,0.01); }); },
      finish(){ if(!ac) return; const t=ac.currentTime+0.3; [72,76,79,84].forEach((m,i)=>kalimba(sfx,m,t+i*0.13,1)); },
      get muted(){ return muted; },
      _dbg(){ return {ac,master}; },
      setMuted(v){ muted=!!v; try{ localStorage.setItem(MUTE_KEY,muted?'1':'0'); }catch(e){}
        if(ac){ const t=ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(muted?0:0.9,t,0.03); } }
    };
  })();

  function addFloat(t,c,big){ S.floats.push({t,c,age:0,dur:0.9,big:!!big,x:610+(Math.random()-.5)*50}); }
  function setPose(p,t){ S.pose=p; S.poseT=t; }

  function act(type){
    if(!S||!S.running||paused||S.countdown>0||S.stun>0) return;
    const it=S.queue.shift(), f=it.food;
    const isBad=f.cat==='m'||f.cat==='x';
    let cls, effect;
    if(type==='eat'){
      S.fx.push({food:f,type:'eat',t:0,dur:0.16});
      if(isBad){
        const d=f.cat==='x'?CFG.stunSevere:CFG.stunMild;
        S.stun=d; S.stunDur=d; S.combo=0; S.shake=0.25; S.stats.eatBad++;
        setPose('sick',d); Snd.bad(f.cat==='x');
        cls='eat-log-bad'; effect=(f.cat==='x'?'☠️ 吃到劇毒，麻痺 1 秒':'⚠️ 吃錯，麻痺 0.5 秒');
      }else{
        const gain=f.sc+Math.min(S.combo,CFG.comboCap);
        S.score+=gain; S.combo++; S.stats.eatOk++;
        setPose('eat',0.3);
        addFloat('+'+gain,f.cat==='s'?'#4E7AB0':'#5E8C4A'); Snd.eat(f.cat==='s');
        cls=f.cat==='s'?'eat-log-sup':'eat-log-good'; effect='✅ 吃對 +'+gain;
      }
    }else{
      S.fx.push({food:f,type:'kick',t:0,dur:0.55});
      setPose('kick',0.22);
      if(isBad){
        const gain=f.sc+Math.min(S.combo,CFG.comboCap);
        S.score+=gain; S.combo++; S.stats.kickOk++;
        addFloat('踢得好 +'+gain,'#D68A3C'); Snd.kick(true);
        cls='eat-log-good'; effect='✅ 踢掉 +'+gain;
      }else{
        S.combo=0; S.stats.kickBad++;
        addFloat('可惜！這個能吃','#8A6238'); Snd.kick(false);
        cls='eat-log-sup'; effect='💨 踢掉了能吃的';
      }
    }
    if(S.combo>S.maxCombo) S.maxCombo=S.combo;
    S.beltTarget+=1;
    pushItem(CFG.slotX[CFG.slotX.length-1]+140);
    elTip.textContent=f.n+'：'+f.tip;
    elTip.className='game-tip '+(isBad?'bad':'good');
    eatLog.unshift({n:f.n,cls,effect,tip:f.tip});
    if(eatLog.length>40) eatLog.pop();
    updateLog(); updateHUD();
  }

  function updateLog(){
    const ul=$('eatLogList');
    if(!eatLog.length){ul.innerHTML='<li class="eat-log-empty">還沒處理任何食物</li>';return;}
    ul.innerHTML=eatLog.map(l=>'<li class="'+l.cls+'">'+l.n+'　'+l.effect+'<br><span style="font-size:12px;color:#7A4E2E;font-weight:400">'+l.tip+'</span></li>').join('');
  }

  function updateHUD(){
    elTime.textContent='⏱ '+Math.max(0,S.time).toFixed(1);
    elBar.style.width=Math.max(0,S.time/CFG.roundTime*100)+'%';
    elBar.className='stamina-bar'+(S.time<=5?' low':'');
    elScore.textContent='🏆 '+S.score;
    elBest.textContent='👑 '+Math.max(best,S.score);
    const st=S.stun>0||S.countdown>0||!S.running;
    btnEat.classList.toggle('stunned',st); btnKick.classList.toggle('stunned',st);
  }

  function update(dt){
    if(!S.running) return;
    S.queue.forEach((it,i)=>{ const tx=CFG.slotX[Math.min(i,CFG.slotX.length-1)]; it.x+=(tx-it.x)*Math.min(1,dt*16); });
    if(S.countdown>0){
      const before=S.countdown; S.countdown-=dt;
      if(before>0.5&&S.countdown<=0.5) Snd.tick(true);
      if(S.countdown<=0) Snd.startMusic();
      updateHUD(); return;
    }
    S.time-=dt;
    if(S.time<=10&&!S.hurried){ S.hurried=true; Snd.hurry(); }
    if(S.stun>0) S.stun=Math.max(0,S.stun-dt);
    if(S.shake>0) S.shake=Math.max(0,S.shake-dt);
    if(S.poseT>0){
      S.poseT-=dt;
      if(S.pose==='eat'&&S.poseT<0.18) S.pose='chew';
      if(S.poseT<=0) S.pose='idle';
    }
    S.belt+=(S.beltTarget-S.belt)*Math.min(1,dt*16);
    for(let i=S.fx.length-1;i>=0;i--){ S.fx[i].t+=dt; if(S.fx[i].t>S.fx[i].dur) S.fx.splice(i,1); }
    for(let i=S.floats.length-1;i>=0;i--){ S.floats[i].age+=dt; if(S.floats[i].age>S.floats[i].dur) S.floats.splice(i,1); }
    if(S.time<=0){ S.time=0; S.running=false; S.over=true; showOver(); }
    updateHUD();
  }

  // ---------- 繪製 ----------
  function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  function drawScene(){
    ctx.fillStyle='#FFF3E0'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#FBE6CC';
    for(let i=0;i<8;i++) for(let j=0;j<3;j++){ ctx.beginPath(); ctx.arc(50+i*100+(j%2)*50,120+j*80,7,0,Math.PI*2); ctx.fill(); }
    // 門簾
    ctx.fillStyle='#7A4E2E'; ctx.fillRect(0,0,W,14);
    for(let i=0;i<5;i++){
      const x=i*160+6;
      ctx.fillStyle='#C05040'; rr(x,10,148,62,12); ctx.fill();
      ctx.fillStyle='#FFF8F0'; ctx.beginPath(); ctx.arc(x+74,44,15,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#C05040'; ctx.beginPath(); ctx.arc(x+68,40,2.6,0,Math.PI*2); ctx.arc(x+80,40,2.6,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x+74,48,3.4,2.4,0,0,Math.PI*2); ctx.fill();
    }
  }

  function drawBelt(){
    const y=CFG.beltY;
    ctx.fillStyle='#8A6238'; ctx.fillRect(0,y-62,W,14);            // 吧台後緣
    ctx.fillStyle='#5C4A3A'; ctx.fillRect(0,y-48,W,96);             // 輸送帶
    ctx.fillStyle='#6E5A48';
    const off=((S?S.belt:0)*150)%75;
    for(let x=-75;x<W+150;x+=75){ rr(x-off+8,y-42,59,84,8); ctx.fill(); }
    ctx.fillStyle='#B07A4A'; ctx.fillRect(0,y+48,W,H-y-48);         // 吧台前板
    ctx.fillStyle='#9C6A3E'; ctx.fillRect(0,y+48,W,8);
    // 主角面前的取餐框
    ctx.strokeStyle='rgba(255,216,138,.95)'; ctx.lineWidth=5; ctx.setLineDash([14,10]);
    rr(400-84,y-56,168,112,22); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth=1;
  }

  function drawPlate(x,y,s){
    ctx.fillStyle='rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x,y+30*s,62*s,15*s,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#FFF8F0'; ctx.strokeStyle='#7A4E2E'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(x,y+24*s,62*s,17*s,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#E6C9A8'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(x,y+23*s,44*s,10*s,0,0,Math.PI*2); ctx.stroke(); ctx.lineWidth=1;
  }
  function drawFood(f,x,y,size,rot,alpha){
    const im=IMG[f.id]; if(!im||!im.naturalWidth) return;
    ctx.save(); ctx.globalAlpha=alpha==null?1:alpha; ctx.translate(x,y); if(rot) ctx.rotate(rot);
    ctx.drawImage(im,-size/2,-size/2,size,size); ctx.restore();
  }

  function drawQueue(){
    for(let i=S.queue.length-1;i>=0;i--){
      const it=S.queue[i];
      const k=Math.max(0,Math.min(1,(it.x-400)/160)), s=1-0.3*k;
      drawPlate(it.x,CFG.beltY,s);
      drawFood(it.food,it.x,CFG.beltY-22*s,112*s,0,1);
    }
    const a=S.queue[0];
    if(a&&Math.abs(a.x-400)<40){
      ctx.font='bold 24px "Noto Sans TC",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      const tw=ctx.measureText(a.food.n).width+36;
      ctx.fillStyle='#FFF8F0'; ctx.strokeStyle='#7A4E2E'; ctx.lineWidth=3;
      rr(400-tw/2,449,tw,38,19); ctx.fill(); ctx.stroke(); ctx.lineWidth=1;
      ctx.fillStyle='#7A4E2E'; ctx.fillText(a.food.n,400,469);
    }
  }

  function drawPig(){
    const im=IMG['pig_'+S.pose]; if(!im||!im.naturalWidth) return;
    let dx=0, dy=0;
    if(S.stun>0) dx=Math.sin(performance.now()/28)*7;
    else if(S.pose==='chew') dy=Math.sin(performance.now()/40)*3;
    else if(S.pose==='idle') dy=Math.sin(performance.now()/420)*2.5;
    // viewBox -60..300 x 0..230，縮放 1.25；身體中心 x=120 對到畫面 400
    ctx.drawImage(im,400-(120+60)*1.25+dx,52+dy,360*1.25,230*1.25);
  }

  function drawFx(){
    for(const e of S.fx){
      const p=e.t/e.dur;
      if(e.type==='eat'){
        const x=400, y=(CFG.beltY-22)+(CFG.mouth.y-(CFG.beltY-22))*p;
        drawFood(e.food,x,y,112*(1-0.75*p),0,1);
      }else{
        const x=400-620*p, y=(CFG.beltY-22)-520*p+560*p*p;
        drawFood(e.food,x,y,112,-p*9,1-p*0.3);
        if(p<0.35){
          ctx.strokeStyle='#C05040'; ctx.lineWidth=6; ctx.lineCap='round';
          for(let k=0;k<3;k++){ const a=-2.6+k*0.5; ctx.beginPath(); ctx.moveTo(360+Math.cos(a)*30,CFG.beltY-30+Math.sin(a)*30); ctx.lineTo(360+Math.cos(a)*58,CFG.beltY-30+Math.sin(a)*58); ctx.stroke(); }
          ctx.lineWidth=1;
        }
      }
    }
  }

  function drawStun(){
    if(S.stun<=0) return;
    ctx.fillStyle='rgba(120,160,90,.16)'; ctx.fillRect(0,0,W,H);
    const w=200, cx=136, p=S.stun/S.stunDur;
    ctx.fillStyle='#FFF8F0'; ctx.strokeStyle='#7A4E2E'; ctx.lineWidth=3;
    rr(cx-w/2-12,150,w+24,84,16); ctx.fill(); ctx.stroke(); ctx.lineWidth=1;
    ctx.font='bold 22px "Noto Sans TC",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle='#C05040'; ctx.fillText(S.stunDur>=CFG.stunSevere?'劇毒！肚子好痛':'吃錯了！肚子痛',cx,172);
    ctx.font='bold 17px "Noto Sans TC",sans-serif'; ctx.fillStyle='#7A4E2E';
    ctx.fillText('麻痺中 '+S.stun.toFixed(1)+' 秒・按鍵無效',cx,198);
    ctx.fillStyle='#EBD9C4'; rr(cx-w/2,214,w,10,5); ctx.fill();
    ctx.fillStyle='#C05040'; rr(cx-w/2,214,Math.max(10,w*p),10,5); ctx.fill();
  }

  function drawFloats(){
    for(const f of S.floats){
      const p=f.age/f.dur;
      ctx.globalAlpha=1-p*p;
      ctx.font='bold '+(f.big?30:34)+'px "Baloo 2","Noto Sans TC",sans-serif';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.lineWidth=6; ctx.strokeStyle='#FFF8F0'; ctx.lineJoin='round';
      const y=250-p*46;
      ctx.strokeText(f.t,f.x,y); ctx.fillStyle=f.c; ctx.fillText(f.t,f.x,y);
      ctx.globalAlpha=1; ctx.lineWidth=1;
    }
    if(S.combo>=3){
      ctx.font='bold 26px "Baloo 2","Noto Sans TC",sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.lineWidth=5; ctx.strokeStyle='#FFF8F0'; ctx.strokeText('連擊 ×'+S.combo,24,110);
      ctx.fillStyle='#D68A3C'; ctx.fillText('連擊 ×'+S.combo,24,110); ctx.lineWidth=1;
    }
  }

  function drawCountdown(){
    if(!(S.countdown>0)) return;
    ctx.fillStyle='rgba(255,244,232,.55)'; ctx.fillRect(0,0,W,H);
    ctx.font='bold 72px "Baloo 2","Noto Sans TC",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineWidth=10; ctx.strokeStyle='#FFF8F0'; ctx.lineJoin='round';
    const t=S.countdown>0.5?'預備…':'開始！';
    ctx.strokeText(t,400,230); ctx.fillStyle='#C05040'; ctx.fillText(t,400,230); ctx.lineWidth=1;
  }

  function render(){
    ctx.save();
    if(S&&S.shake>0){ const k=S.shake*30; ctx.translate((Math.random()-.5)*k,(Math.random()-.5)*k); }
    drawScene();
    if(S){ drawPig(); drawBelt(); drawQueue(); drawFx(); drawStun(); drawFloats(); drawCountdown(); }
    else{
      const im=IMG.pig_idle; if(im&&im.naturalWidth) ctx.drawImage(im,400-180*1.25,52,450,287.5);
      drawBelt();
    }
    ctx.restore();
  }

  function loop(ts){
    if(!gameTabActive){ animId=null; return; }
    const dt=Math.min(0.1,(ts-lt)/1000); lt=ts;
    if(S&&S.running&&!paused) update(dt);
    render();
    animId=requestAnimationFrame(loop);
  }

  let overAt=0;
  function startGame(m){
    if(performance.now()-overAt<700) return; // 時間到瞬間仍在連按，避免誤觸重玩
    if(m==='normal'||m==='adv'){ setMode(m); loadBest(); }
    Snd.unlock(); Snd.tick(false);
    S=initS(); S.running=true; eatLog=[];
    CFG.slotX.forEach((x,i)=>pushItem(x+60*i+200));
    $('gameStart').classList.add('hidden');
    $('gameOver').classList.add('hidden');
    $('gameHud').style.display='flex';
    elTip.textContent='看清楚轉盤送來的食物：能吃就吃，不能吃就踢掉！'; elTip.className='game-tip';
    updateHUD(); updateLog(); lt=performance.now();
    if(!animId) animId=requestAnimationFrame(loop);
  }

  function showOver(){
    Snd.stopMusic(); Snd.finish();
    overAt=performance.now();
    const isNew=S.score>best;
    if(isNew){ best=S.score; try{ localStorage.setItem(bestKey(),String(best)); }catch(e){} }
    $('finalScore').textContent=(mode==='adv'?'🔥 進階　':'')+'🏆 '+S.score+' 分';
    $('finalBest').textContent=isNew?'🎉 刷新最高分！':'👑 最高分 '+best+' 分';
    const st=S.stats;
    $('finalStats').textContent='吃對 '+st.eatOk+'・踢對 '+st.kickOk+'・吃錯 '+st.eatBad+'・踢錯 '+st.kickBad+'・最高連擊 '+S.maxCombo;
    $('gameOver').classList.remove('hidden');
    $('gameHud').style.display='none';
    updateHUD();
  }

  // ---------- 輸入：左＝吃、右＝踢 ----------
  document.addEventListener('keydown',e=>{
    if(!gameTabActive||!S||!S.running) return;
    const eat=e.code==='ArrowLeft'||e.code==='KeyA', kick=e.code==='ArrowRight'||e.code==='KeyD';
    if(!eat&&!kick) return;
    e.preventDefault();
    if(e.repeat) return;
    act(eat?'eat':'kick');
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    if(!S||!S.running) return;
    e.preventDefault();
    if(e.pointerType==='mouse'){
      if(e.button===0) act('eat'); else if(e.button===2) act('kick');
    }else{
      const r=canvas.getBoundingClientRect();
      act(e.clientX-r.left<r.width/2?'eat':'kick');
    }
  });
  function bindBtn(el,type){
    el.addEventListener('pointerdown',e=>{ e.preventDefault(); act(type); el.classList.add('pressed'); setTimeout(()=>el.classList.remove('pressed'),90); });
    el.addEventListener('contextmenu',e=>e.preventDefault());
  }
  bindBtn(btnEat,'eat'); bindBtn(btnKick,'kick');

  $('btnStart').addEventListener('click',()=>startGame('normal'));
  $('btnStartAdv').addEventListener('click',()=>startGame('adv'));
  $('btnRestart').addEventListener('click',()=>startGame());
  $('btnChangeMode').addEventListener('click',()=>{
    if(performance.now()-overAt<700) return;
    $('gameOver').classList.add('hidden'); $('gameStart').classList.remove('hidden');
  });
  elBest.textContent='👑 '+best;

  function checkGameTab(){
    const wasActive=gameTabActive;
    gameTabActive=$('tab-game').classList.contains('active');
    if(gameTabActive&&!wasActive){ lt=performance.now(); if(!animId) animId=requestAnimationFrame(loop); if(!paused) Snd.resume(); }
    if(!gameTabActive&&wasActive) Snd.pause();
  }
  document.querySelectorAll('.tab-btn').forEach(b=>b.addEventListener('click',()=>setTimeout(checkGameTab,10)));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) Snd.pause(); else if(gameTabActive&&!paused) Snd.resume();
    if(!document.hidden&&gameTabActive){ lt=performance.now(); if(!animId) animId=requestAnimationFrame(loop); }
  });
  checkGameTab();

  // ---------- 說明頁：開啟時暫停 ----------
  const helpModal=$('helpModal');
  function buildHelpFoods(){
    const groups=[
      {cls:'',t:'✅ 可以吃（吃 +10）',f:FOODS.filter(f=>f.cat==='g')},
      {cls:'supp',t:'💊 保健品（吃 +20）',f:FOODS.filter(f=>f.cat==='s')},
      {cls:'mild',t:'⚠️ 不能吃：吃到麻痺 0.5 秒（踢掉 +5）',f:FOODS.filter(f=>f.cat==='m')},
      {cls:'severe',t:'☠️ 劇毒：吃到麻痺 1 秒（踢掉 +5）',f:FOODS.filter(f=>f.cat==='x')}
    ];
    $('helpFoods').innerHTML=groups.map(gr=>'<div class="food-group '+gr.cls+'"><div class="food-group-title">'+gr.t+'</div>'+
      gr.f.map(f=>'<div class="food-row"><img src="'+IMG[f.id].src+'" alt=""><div><b>'+f.n+(f.adv?' <i class="adv-tag">進階</i>':'')+'</b><span>'+f.tip+'</span></div></div>').join('')+'</div>').join('');
  }
  function openHelp(){
    if(!$('helpFoods').firstChild) buildHelpFoods();
    paused=true; Snd.pause(); helpModal.classList.remove('hidden'); helpModal.scrollTop=0;
    document.body.style.overflow='hidden';
  }
  function closeHelp(){
    helpModal.classList.add('hidden'); document.body.style.overflow='';
    paused=false; lt=performance.now(); if(gameTabActive) Snd.resume();
  }
  document.querySelectorAll('[data-help]').forEach(b=>b.addEventListener('click',openHelp));
  $('helpClose').addEventListener('click',closeHelp);
  $('helpOk').addEventListener('click',closeHelp);
  helpModal.addEventListener('click',e=>{ if(e.target===helpModal) closeHelp(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!helpModal.classList.contains('hidden')) closeHelp(); });

  const btnMute=$('btnMute');
  function paintMute(){ btnMute.textContent=Snd.muted?'🔇':'🔊'; btnMute.setAttribute('aria-label',Snd.muted?'開啟聲音':'靜音'); btnMute.setAttribute('aria-pressed',String(Snd.muted)); }
  btnMute.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); Snd.setMuted(!Snd.muted); paintMute(); });
  paintMute();

  // 供本機自動驗證用
  window.__gpGame={foods:FOODS,img:IMG,get mode(){return mode;},get pool(){return POOL;},snd:Snd,act,get state(){return S;},cfg:CFG,start:startGame};
})();
