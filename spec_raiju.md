# 開発者向け仕様書：雷獣
## 1. 概要
YouTubeチャンネル「雷獣」の情報を表示し，メンバーの一覧・詳細表示・追加・編集・削除を行うWebアプリケーションである．
動画は代表的なものを固定した．

- プログラム：`app5.js`
- リソース名の先頭：`/raiju`
- メンバーの項目は，ほかの2チャンネルの「役割」（`role`）の代わりに「学歴」（`edu`）とした．メンバーの特徴をよく表す項目にするためである．
- データは変数に記録しており，サーバを再起動すると初期状態に戻る．

## 2. データ構造

### 2.1 チャンネル情報（`raiju_channel`）
オブジェクト．表示のみで，変更しない．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| name | 文字列 | チャンネル名 | 雷獣 |
| genre | 文字列 | ジャンル | コメディ，エンターテインメント |
| start | 文字列 | 開設日 | 2020年08月25日 |
| subscribers | 文字列 | 登録者数（調べた日付つき） | 50.3万人（2026年12月26日現在） |

### 2.2 メンバー（`raiju_member`）
配列．各要素が1人分のデータ．追加・編集・削除の対象．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| id | 数値 | メンバーを区別する番号（重複しない） | 1 |
| name | 文字列 | 名前 | ベテランち |
| edu | 文字列 | 学歴 | 東京大学医学部医学科（在学中） |

### 2.3 動画（`raiju_video`）
配列．各要素が1本分のデータ．

| 項目名 | 型 | 内容 | 例 |
|---|---|---|---|
| id | 数値 | 動画を区別する番号 | 1 |
| title | 文字列 | タイトル | 【神童】灘中にトップ合格した怪物・ネギに、首席への軌跡を全て聞きました |
| date | 文字列 | 投稿日 | 2023年12月9日 |
| link | 文字列 | YouTubeのURL | https://youtu.be/UHiVqlVbPAY |

## 3. ページ遷移

### 3.1 リソース名とHTTPメソッド
`:number`は配列の番号（0から始まる）を表す．

| 機能 | メソッド | リソース名 | 表示・処理 |
|---|---|---|---|
| チャンネルのトップ | GET | `/raiju` | `raiju.ejs` |
| メンバー一覧 | GET | `/raiju/member` | `raiju_member.ejs` |
| メンバー追加フォーム | GET | `/raiju/member/create` | `/public/raiju_member_new.html` へリダイレクト |
| メンバー詳細 | GET | `/raiju/member/:number` | `raiju_member_detail.ejs` |
| メンバー削除 | GET | `/raiju/member/delete/:number` | 削除後，`/raiju/member` へリダイレクト |
| メンバー追加の登録 | POST | `/raiju/member` | 追加後，`/raiju/member` へリダイレクト |
| メンバー編集フォーム | GET | `/raiju/member/edit/:number` | `raiju_member_edit.ejs` |
| メンバー更新 | POST | `/raiju/member/update/:number` | 更新後，`/raiju/member` へリダイレクト |
| 動画一覧 | GET | `/raiju/video` | `raiju_video.ejs` |

### 3.2 ページ遷移図
```mermaid
graph TD
  top["/raiju<br>チャンネルのトップ"] -->|メンバー一覧| list["/raiju/member<br>メンバー一覧"]
  top -->|動画一覧| video["/raiju/video<br>動画一覧"]
  list -->|名前をクリック| detail["/raiju/member/:number<br>メンバー詳細"]
  list -->|追加| new["/public/raiju_member_new.html<br>追加フォーム"]
  new -->|追加ボタン POST /raiju/member| list
  detail -->|編集| edit["/raiju/member/edit/:number<br>編集フォーム"]
  edit -->|更新ボタン POST /raiju/member/update/:number| list
  detail -->|削除 /raiju/member/delete/:number| list
  detail -->|一覧に戻る| list
  list -->|チャンネルトップページ| top
  video -->|チャンネルトップページ| top
  video -->|見る| yt["YouTube（新しいタブ）"]
```

変更結果をすぐに確認できるようにするため，いずれも追加，削除，編集の後にメンバー一覧（`/raiju/member`）を表示する．


## 4. リソースごとの機能の詳細

### `GET /raiju`
`raiju_channel`を`raiju.ejs`に渡し，チャンネル情報と，メンバー一覧・動画一覧へのリンクを表示する．

### `GET /raiju/member`
`raiju_member`を`raiju_member.ejs`に渡し，名前と学歴を表で表示する．名前は詳細ページへのリンクになっている．

### `GET /raiju/member/create`
追加フォーム（`/public/raiju_member_new.html`）へリダイレクトする．
`/raiju/member/:number`より前に定義する必要がある．後に書くと`create`が番号として扱われるためである．

### `GET /raiju/member/:number`
`raiju_member[number]`を取り出し，番号（`id`）と一緒に`raiju_member_detail.ejs`に渡す．詳細ページには編集・削除・一覧に戻るのリンクがある．

### `GET /raiju/member/delete/:number`
`splice`で`raiju_member`から指定した番号の要素を取り除き，一覧へリダイレクトする．

### `POST /raiju/member`
フォームから送られた`name`と`edu`を受け取り，`raiju_member`に追加する．
IDは「今あるIDの最大値＋1」とする．`length + 1`にすると，削除した後に追加したときIDが重複するためである．

### `GET /raiju/member/edit/:number`
`raiju_member[number]`を`raiju_member_edit.ejs`に渡し，今の値が入った編集フォームを表示する．

### `POST /raiju/member/update/:number`
フォームから送られた`name`と`edu`で`raiju_member[number]`を上書きし，一覧へリダイレクトする．

### `GET /raiju/video`
`raiju_video`を`raiju_video.ejs`に渡し，タイトル・投稿日・YouTubeへのリンクを表で表示する．
YouTubeへのリンクには，YouTubeを見た後に元のページへ戻りやすくするために`target="_blank"`を使用した．
