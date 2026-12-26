"use strict";
const express = require("express");
const app = express();


app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});


let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];

app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db1', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  res.render('db1', { data: station });
});

let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE02", name:"八丁堀駅", change:"日比谷線", passengers:31071, distance:1.2 },
  { id:3, code:"JE05", name:"新木場駅", change:"有楽町線，りんかい線", passengers:67206, distance:7.4 },
  { id:4, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156,distance:12.7 },
  { id:5, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:6, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:7, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];

app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('keiyo2', {data: station2} );
});

app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_detail', {id: number, data: detail} );
});

app.get("/keiyo2/delete/:number", (req, res) => {
  // 本来は削除の確認ページを表示する
  // 本来は削除する番号が存在するか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  station2.splice( req.params.number, 1 );
  res.redirect('/keiyo2' );
});

app.post("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const id = station2.length + 1;
  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change;
  const passengers = req.body.passengers;
  const distance = req.body.distance;
  station2.push( { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance } );
  console.log( station2 );
  res.render('keiyo2', {data: station2} );
});

app.get("/keiyo2/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_edit', {id: number, data: detail} );
});

app.post("/keiyo2/update/:number", (req, res) => {
  // 本来は変更する番号が存在するか，各項目が正しいか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  station2[req.params.number].code = req.body.code;
  station2[req.params.number].name = req.body.name;
  station2[req.params.number].change = req.body.change;
  station2[req.params.number].passengers = req.body.passengers;
  station2[req.params.number].distance = req.body.distance;
  console.log( station2 );
  res.redirect('/keiyo2' );
});



let nit_member = [
  { id:1, name:"たかさき", role:"たかさき"},
  { id:2, name:"野尻", role:"ニート"},
  { id:3, name:"南", role:"居候"},
  { id:4, name:"木島", role:"密着者"},
];

let nit_video = [
  {id:1, title:"SKRYUが来た", date:"2023年6月12日", link:"https://youtu.be/_xM7Ez2dW1s?si=Do2BJKMkvIvHy7gK"},
  {id:2, title:"【神回】ニートと居候とたかさきとブチギレ氏原さんでナポリタンを作ろう", date:"2024年7月27日", link:"https://youtu.be/OAo2Bh3jdyU?si=_Bc4GnBFPYyqQguW"},

];

let nit_channel = { name:"ニートと居候とたかさき", genre:"日常系Vlog，コメディ", start:"2021年08月31日", subscribers:"62.4万人（2026年12月26日現在）" };

app.get("/nit", (req, res) => {
  //ニートと居候とたかさき
  res.render('nit', { data: nit_channel });
});

app.get("/nit/member", (req, res) => {
  //ニートと居候とたかさき
    res.render('nit_member', {data: nit_member} );
});

app.get("/nit/video", (req, res) => {
  res.render('nit_video', { data: nit_video });
});

app.get("/nit/member/create", (req, res) => {
  res.redirect('/public/nit_member_new.html');
});

app.get("/nit/member/:number", (req, res) => {
  const number = req.params.number;
  const detail = nit_member[ number ];
  res.render('nit_member_detail', { id: number, data: detail });
});

app.get("/nit/member/delete/:number", (req, res) => {
  nit_member.splice( req.params.number, 1 );   // その番号の人を配列から消す
  res.redirect('/nit/member');
});

app.get("/nit/member/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = nit_member[ number ];
  res.render('nit_member_edit', { id: number, data: detail });
});

app.post("/nit/member/update/:number", (req, res) => {
  const number = req.params.number;
  nit_member[ number ].name = req.body.name;
  nit_member[ number ].role = req.body.role;
  res.redirect('/nit/member');
});

app.post("/nit/member", (req, res) => {
  let id = 1;
  for( let row of nit_member ) {
    if( row.id >= id ) id = row.id + 1;
  }
  const name = req.body.name;
  const role = req.body.role;
  nit_member.push( { id: id, name: name, role: role } );
  res.redirect('/nit/member');
});



let ujiue_member = [
  { id:1, name:"氏原", role:"演者"},
  { id:2, name:"上田", role:"ディレクター兼編集者兼撮影者"},
  { id:3, name:"サカモト", role:"演者"},
];

let ujiue_video = [
  {id:1, title:"【神回すぎ】深夜の酔った勢いで京都に行って、クソしんどい旅行プランをこなしてみた。", date:"2025年4月13日", link:"https://youtu.be/Pt-7k8EmwRs?si=9Q_CSYjoQU_sMlCW"},
  {id:2, title:"【福岡】タイムスケジュールのＡＭとＰＭを入れ替えて旅行してみた。", date:"2025年5月25日", link:"https://youtu.be/CQgi7qbHalc?si=3OlYr9USyJA8L5pH"},

];

let ujiue_channel = { name:"うじとうえだ", genre:"バラエティ，旅行系", start:"2024年08月29日", subscribers:"110万人（2026年12月26日現在）" };

app.get("/ujiue", (req, res) => {
  //うじとうえだ
  res.render('ujiue', { data: ujiue_channel });
});

app.get("/ujiue/member", (req, res) => {
  res.render('ujiue_member', { data: ujiue_member });
});

app.get("/ujiue/video", (req, res) => {
  res.render('ujiue_video', { data: ujiue_video });
});

app.get("/ujiue/member/create", (req, res) => {
  res.redirect('/public/ujiue_member_new.html');
});

app.get("/ujiue/member/:number", (req, res) => {
  const number = req.params.number;
  const detail = ujiue_member[ number ];
  res.render('ujiue_member_detail', { id: number, data: detail });
});

app.get("/ujiue/member/delete/:number", (req, res) => {
  ujiue_member.splice( req.params.number, 1 );   // その番号の人を配列から消す
  res.redirect('/ujiue/member');
});

app.get("/ujiue/member/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = ujiue_member[ number ];
  res.render('ujiue_member_edit', { id: number, data: detail });
});

app.post("/ujiue/member/update/:number", (req, res) => {
  const number = req.params.number;
  ujiue_member[ number ].name = req.body.name;
  ujiue_member[ number ].role = req.body.role;
  res.redirect('/ujiue/member');
});

app.post("/ujiue/member", (req, res) => {
  let id = 1;
  for( let row of ujiue_member ) {
    if( row.id >= id ) id = row.id + 1;
  }
  const name = req.body.name;
  const role = req.body.role;
  ujiue_member.push( { id: id, name: name, role: role } );
  res.redirect('/ujiue/member');
});


let raiju_member = [
  { id:1, name:"ベテランち", edu:"東京大学医学部医学科（在学中）"},
  { id:2, name:"かべ", edu:"一橋大学商学部商学科（卒業）"},
  { id:3, name:"今井チャンネル", edu:"東京大学理科二類（除籍）"},
  { id:4, name:"アイデア官僚", edu:"一橋大学経済学部経済学科（卒業）"},
  { id:5, name:"喋ってなんぼ駒井", edu:"東京大学教養学部教養学科超域文化科学分科文化人類学コース（卒業）"},

];

let raiju_video = [
  {id:1, title:"【魔境】ベールに包まれた超エリート進学塾「鉄緑会」の実態を、元東大理3受験生がすべて教えます。", date:"2024年5月8日", link:"https://youtu.be/-2AZAWXt-Tk?si=otuxyhCjD54r4y2M"},
  {id:2, title:"【神童】灘中にトップ合格した怪物・ネギに、首席への軌跡を全て聞きました", date:"2023年12月9日", link:"https://youtu.be/UHiVqlVbPAY?si=efYJPII98UseiO3J"},

];

let raiju_channel = { name:"雷獣", genre:"コメディ，エンターテインメント", start:"2020年08月25日", subscribers:"50.3万人（2026年12月26日現在）" };


app.get("/raiju", (req, res) => {
  //雷獣
  res.render('raiju', {data: raiju_channel} );
});

app.get("/raiju/member", (req, res) => {
  res.render('raiju_member', { data: raiju_member });
});

app.get("/raiju/video", (req, res) => {
  res.render('raiju_video', { data: raiju_video });
});

app.get("/raiju/member/create", (req, res) => {
  res.redirect('/public/raiju_member_new.html');
});

app.get("/raiju/member/:number", (req, res) => {
  const number = req.params.number;
  const detail = raiju_member[ number ];
  res.render('raiju_member_detail', { id: number, data: detail });
});

app.get("/raiju/member/delete/:number", (req, res) => {
  raiju_member.splice( req.params.number, 1 );   // その番号の人を配列から消す
  res.redirect('/raiju/member');
});

app.get("/raiju/member/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = raiju_member[ number ];
  res.render('raiju_member_edit', { id: number, data: detail });
});

app.post("/raiju/member/update/:number", (req, res) => {
  const number = req.params.number;
  raiju_member[ number ].name = req.body.name;
  raiju_member[ number ].edu = req.body.edu;
  res.redirect('/raiju/member');
});

app.post("/raiju/member", (req, res) => {
  let id = 1;
  for( let row of raiju_member ) {
    if( row.id >= id ) id = row.id + 1;
  }
  const name = req.body.name;
  const edu = req.body.edu;
  raiju_member.push( { id: id, name: name, edu: edu } );
  res.redirect('/raiju/member');
});





app.listen(8080, () => console.log("Example app listening on port 8080!"));
