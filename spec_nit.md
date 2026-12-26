# 開発者向け仕様書：ニートと居候とたかさき
## 1. 概要
YouTubeチャンネル「ニートと居候とたかさき」の情報を表示し，メンバーの一覧・詳細表示・追加・編集・削除を行うWebアプリケーションである．
動画は代表的なものを固定した．

- プログラム：`app5.js`
- リソース名の先頭：`/nit`
- データは変数に記録しており，サーバを再起動すると初期状態に戻る．

## 2. データ構造

### 2.1 チャンネル情報（`nit_channel`）
オブジェクト．表示のみで，変更しない．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| name | 文字列 | チャンネル名 | ニートと居候とたかさき |
| genre | 文字列 | ジャンル | 日常系Vlog，コメディ |
| start | 文字列 | 開設日 | 2021年08月31日 |
| subscribers | 文字列 | 登録者数（調べた日付つき） | 62.4万人（2026年12月26日現在） |

### 2.2 メンバー（`nit_member`）
配列．各要素が1人分のデータ．追加・編集・削除の対象．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| id | 数値 | メンバーを区別する番号（重複しない） | 1 |
| name | 文字列 | 名前 | たかさき |
| role | 文字列 | 役割 | たかさき |

### 2.3 動画（`nit_video`）
配列．各要素が1本分のデータ．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| id | 数値 | 動画を区別する番号 | 1 |
| title | 文字列 | タイトル | SKRYUが来た |
| date | 文字列 | 投稿日 | 2023年6月12日 |
| link | 文字列 | YouTubeのURL | https://youtu.be/_xM7Ez2dW1s |

## 3. ページ遷移

### 3.1 リソース名とHTTPメソッド
`:number`は配列の番号（0から始まる）を表す．

| 機能 | メソッド | リソース名 | 表示・処理 |
|---|---|---|---|
| チャンネルのトップ | GET | `/nit` | `nit.ejs` |
| メンバー一覧 | GET | `/nit/member` | `nit_member.ejs` |
| メンバー追加フォーム | GET | `/nit/member/create` | `/public/nit_member_new.html` へリダイレクト |
| メンバー詳細 | GET | `/nit/member/:number` | `nit_member_detail.ejs` |
| メンバー削除 | GET | `/nit/member/delete/:number` | 削除後，`/nit/member` へリダイレクト |
| メンバー追加の登録 | POST | `/nit/member` | 追加後，`/nit/member` へリダイレクト |
| メンバー編集フォーム | GET | `/nit/member/edit/:number` | `nit_member_edit.ejs` |
| メンバー更新 | POST | `/nit/member/update/:number` | 更新後，`/nit/member` へリダイレクト |
| 動画一覧 | GET | `/nit/video` | `nit_video.ejs` |

### 3.2 ページ遷移図
```mermaid
graph TD
  top["/nit<br>チャンネルのトップ"] -->|メンバー一覧| list["/nit/member<br>メンバー一覧"]
  top -->|動画一覧| video["/nit/video<br>動画一覧"]
  list -->|名前をクリック| detail["/nit/member/:number<br>メンバー詳細"]
  list -->|追加| new["/public/nit_member_new.html<br>追加フォーム"]
  new -->|追加ボタン POST /nit/member| list
  detail -->|編集| edit["/nit/member/edit/:number<br>編集フォーム"]
  edit -->|更新ボタン POST /nit/member/update/:number| list
  detail -->|削除 /nit/member/delete/:number| list
  detail -->|一覧に戻る| list
  list -->|チャンネルトップページ| top
  video -->|チャンネルトップページ| top
  video -->|見る| yt["YouTube（新しいタブ）"]
```

変更結果をすぐに確認できるようにするため，いずれも追加，削除，編集の後にメンバー一覧（`/nit/member`）を表示する．


## 4. リソースごとの機能の詳細

### `GET /nit`
`nit_channel`を`nit.ejs`に渡し，チャンネル情報と，メンバー一覧・動画一覧へのリンクを表示する．

### `GET /nit/member`
`nit_member`を`nit_member.ejs`に渡し，名前と役割を表で表示する．名前は詳細ページへのリンクになっている．

### `GET /nit/member/create`
追加フォーム（`/public/nit_member_new.html`）へリダイレクトする．
`/nit/member/:number`より前に定義する必要がある．後に書くと`create`が番号として扱われるためである．

### `GET /nit/member/:number`
`nit_member[number]`を取り出し，番号（`id`）と一緒に`nit_member_detail.ejs`に渡す．詳細ページには編集・削除・一覧に戻るのリンクがある．

### `GET /nit/member/delete/:number`
`splice`で`nit_member`から指定した番号の要素を取り除き，一覧へリダイレクトする．

### `POST /nit/member`
フォームから送られた`name`と`role`を受け取り，`nit_member`に追加する．
IDは「今あるIDの最大値＋1」とする．`length + 1`にすると，削除した後に追加したときIDが重複するためである．

### `GET /nit/member/edit/:number`
`nit_member[number]`を`nit_member_edit.ejs`に渡し，今の値が入った編集フォームを表示する．

### `POST /nit/member/update/:number`
フォームから送られた`name`と`role`で`nit_member[number]`を上書きし，一覧へリダイレクトする．

### `GET /nit/video`
`nit_video`を`nit_video.ejs`に渡し，タイトル・投稿日・YouTubeへのリンクを表で表示する．

## 5. 授業で使っていない技術
| 技術 | 概要 | 採用理由 |
|---|---|---|
| `target="_blank"` | リンク先を新しいタブで開くHTMLの属性 | YouTubeを見た後に元のページへ戻りやすくするため |
