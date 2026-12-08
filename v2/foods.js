// 由 ../game.js（舊版迴轉食堂）的手寫 SVG 食物抽出來，給 v2 的配菜盤、早餐輸送帶用。舊版不動；要改圖改 ../game.js 再重抽。
window.GP_FOODS = (function(){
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
  const svg = id => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + ART[id] + '</svg>';
  const byId = {}; FOODS.forEach(f => byId[f.id] = f);
  return { ART, FOODS, byId, svg };
})();
