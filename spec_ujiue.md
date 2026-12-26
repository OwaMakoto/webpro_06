# 開発者向け仕様書：うじとうえだ
## 1. 概要
YouTubeチャンネル「うじとうえだ」の情報を表示し，メンバーの一覧・詳細表示・追加・編集・削除を行うWebアプリケーションである．
動画は代表的なものを固定した．

- プログラム：`app5.js`
- リソース名の先頭：`/ujiue`
- データは変数に記録しており，サーバを再起動すると初期状態に戻る．

## 2. データ構造

### 2.1 チャンネル情報（`ujiue_channel`）
オブジェクト．表示のみで，変更しない．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| name | 文字列 | チャンネル名 | うじとうえだ |
| genre | 文字列 | ジャンル | バラエティ，旅行系 |
| start | 文字列 | 開設日 | 2024年08月29日 |
| subscribers | 文字列 | 登録者数（調べた日付つき） | 110万人（2026年12月26日現在） |

### 2.2 メンバー（`ujiue_member`）
配列．各要素が1人分のデータ．追加・編集・削除の対象．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| id | 数値 | メンバーを区別する番号（重複しない） | 1 |
| name | 文字列 | 名前 | 氏原 |
| role | 文字列 | 役割 | 演者 |

### 2.3 動画（`ujiue_video`）
配列．各要素が1本分のデータ．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| id | 数値 | 動画を区別する番号 | 1 |
| title | 文字列 | タイトル | 【福岡】タイムスケジュールのＡＭとＰＭを入れ替えて旅行してみた。 |
| date | 文字列 | 投稿日 | 2025年5月25日 |
| link | 文字列 | YouTubeのURL | https://youtu.be/CQgi7qbHalc |

## 3. ページ遷移

### 3.1 リソース名とHTTPメソッド
`:number`は配列の番号（0から始まる）を表す．

| 機能 | メソッド | リソース名 | 表示・処理 |
|---|---|---|---|
| チャンネルのトップ | GET | `/ujiue` | `ujiue.ejs` |
| メンバー一覧 | GET | `/ujiue/member` | `ujiue_member.ejs` |
| メンバー追加フォーム | GET | `/ujiue/member/create` | `/public/ujiue_member_new.html` へリダイレクト |
| メンバー詳細 | GET | `/ujiue/member/:number` | `ujiue_member_detail.ejs` |
| メンバー削除 | GET | `/ujiue/member/delete/:number` | 削除後，`/ujiue/member` へリダイレクト |
| メンバー追加の登録 | POST | `/ujiue/member` | 追加後，`/ujiue/member` へリダイレクト |
| メンバー編集フォーム | GET | `/ujiue/member/edit/:number` | `ujiue_member_edit.ejs` |
| メンバー更新 | POST | `/ujiue/member/update/:number` | 更新後，`/ujiue/member` へリダイレクト |
| 動画一覧 | GET | `/ujiue/video` | `ujiue_video.ejs` |

### 3.2 ページ遷移図
```mermaid
graph TD
  top["/ujiue<br>チャンネルのトップ"] -->|メンバー一覧| list["/ujiue/member<br>メンバー一覧"]
  top -->|動画一覧| video["/ujiue/video<br>動画一覧"]
  list -->|名前をクリック| detail["/ujiue/member/:number<br>メンバー詳細"]
  list -->|追加| new["/public/ujiue_member_new.html<br>追加フォーム"]
  new -->|追加ボタン POST /ujiue/member| list
  detail -->|編集| edit["/ujiue/member/edit/:number<br>編集フォーム"]
  edit -->|更新ボタン POST /ujiue/member/update/:number| list
  detail -->|削除 /ujiue/member/delete/:number| list
  detail -->|一覧に戻る| list
  list -->|チャンネルトップページ| top
  video -->|チャンネルトップページ| top
  video -->|見る| yt["YouTube（新しいタブ）"]
```

変更結果をすぐに確認できるようにするため，いずれも追加，削除，編集の後にメンバー一覧（`/ujiue/member`）を表示する．


## 4. リソースごとの機能の詳細

### `GET /ujiue`
`ujiue_channel`を`ujiue.ejs`に渡し，チャンネル情報と，メンバー一覧・動画一覧へのリンクを表示する．

### `GET /ujiue/member`
`ujiue_member`を`ujiue_member.ejs`に渡し，名前と役割を表で表示する．名前は詳細ページへのリンクになっている．

### `GET /ujiue/member/create`
追加フォーム（`/public/ujiue_member_new.html`）へリダイレクトする．
`/ujiue/member/:number`より前に定義する必要がある．後に書くと`create`が番号として扱われるためである．

### `GET /ujiue/member/:number`
`ujiue_member[number]`を取り出し，番号（`id`）と一緒に`ujiue_member_detail.ejs`に渡す．詳細ページには編集・削除・一覧に戻るのリンクがある．

### `GET /ujiue/member/delete/:number`
`splice`で`ujiue_member`から指定した番号の要素を取り除き，一覧へリダイレクトする．

### `POST /ujiue/member`
フォームから送られた`name`と`role`を受け取り，`ujiue_member`に追加する．
IDは「今あるIDの最大値＋1」とする．`length + 1`にすると，削除した後に追加したときIDが重複するためである．

### `GET /ujiue/member/edit/:number`
`ujiue_member[number]`を`ujiue_member_edit.ejs`に渡し，今の値が入った編集フォームを表示する．

### `POST /ujiue/member/update/:number`
フォームから送られた`name`と`role`で`ujiue_member[number]`を上書きし，一覧へリダイレクトする．

### `GET /ujiue/video`
`ujiue_video`を`ujiue_video.ejs`に渡し，タイトル・投稿日・YouTubeへのリンクを表で表示する．

## 5. 授業で使っていない技術
| 技術 | 概要 | 採用理由 |
|---|---|---|
| `target="_blank"` | リンク先を新しいタブで開くHTMLの属性 | YouTubeを見た後に元のページへ戻りやすくするため |
