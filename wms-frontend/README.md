# wms-frontend

WMS 進貨單查詢看板 —— 用來測試後端 `WebApplication_TEST1` API 的 React 前端練習專案。

輸入進貨單號,呼叫後端 API,把單頭與商品明細顯示在畫面上。

## 技術

| 項目 | 版本 |
| --- | --- |
| React | 19 |
| Vite | 8 |
| 語言 | JavaScript(未使用 TypeScript) |
| Lint | oxlint |
| 狀態管理 | React 內建 `useState`(未使用 Redux / Zustand) |
| HTTP | 瀏覽器內建 `fetch`(未使用 axios) |

沒有引入 UI 套件與路由,樣式以 inline style 為主。

## 執行方式

需要 Node.js 18 以上。

```bash
npm install
npm run dev
```

開發伺服器預設在 <http://localhost:5173>。

其他指令:

```bash
npm run build      # 打包到 dist/
npm run preview    # 預覽打包結果
npm run lint       # 執行 oxlint
```

### 需要先啟動後端

這個前端不能獨立運作,必須搭配後端 API。啟動前確認三件事:

1. **後端有在跑**,且監聽 `https://localhost:7150`(`WebApplication_TEST1` 的 https profile)。
2. **後端 CORS 允許 `http://localhost:5173`** —— 後端 `Program.cs` 的 `AllowReactApp` policy 已設定。
   若前端啟動時 Vite 顯示的是別的 port(5173 被佔用時會自動遞增),後端要一併調整,否則請求會被 CORS 擋掉。
3. **.NET 開發憑證已信任**,否則瀏覽器會直接拒絕連線:

   ```bash
   dotnet dev-certs https --trust
   ```

   這是「後端明明有開卻連不到」最常見的原因,而且瀏覽器給的錯誤訊息不明顯。

## 使用的 API

只呼叫一支端點:

```
GET https://localhost:7150/api/Storage/asn-record/{進貨單號}
```

回傳格式(ASP.NET Core 預設輸出 camelCase):

```json
[
  {
    "asnNumber": "單號",
    "date": "2026-01-01T00:00:00",
    "client": "貨主代碼",
    "products": [
      { "code": "商品代碼", "qty": 100 }
    ]
  }
]
```

找不到單號時後端回 404,前端目前只會把錯誤印在 console。

## 檔案結構

```
wms-frontend/
├── index.html            掛載點,內含 <div id="root">
├── vite.config.js        僅註冊 @vitejs/plugin-react
├── .oxlintrc.json        lint 規則
└── src/
    ├── main.jsx          React 進入點,以 StrictMode 包住 App
    ├── App.jsx           ⭐ 全部邏輯都在這裡(101 行)
    ├── App.css           Vite 樣板殘留,目前未使用
    ├── index.css         全域樣式與 CSS 變數
    └── assets/           Vite 樣板圖檔,目前未使用
```

實際自行撰寫的程式只有 `src/App.jsx`,其餘為 `npm create vite` 產生的骨架。

## App.jsx 做的事

三個狀態:

| 狀態 | 用途 |
| --- | --- |
| `inputAsn` | 輸入框當下的文字(controlled component) |
| `loading` | 是否正在請求中,用來 disable 按鈕與切換按鈕文字 |
| `asnData` | API 回傳的進貨單陣列 |

`fetchAsnData()` 的流程:

1. 檢查 `inputAsn` 是否為空,空的話 `alert` 後中止
2. `setLoading(true)`
3. `fetch` 呼叫後端
4. 檢查 `response.ok` —— `fetch` 不會因為 HTTP 404/500 而 reject,只有網路層失敗才會,所以這個檢查是必要的
5. `response.json()` 解析後存進 `asnData`,觸發重新渲染
6. `finally` 裡 `setLoading(false)` —— 放在 `finally` 才能保證發生例外時按鈕不會卡在 disabled

渲染部分是兩層條件渲染搭配兩層 `map`:外層每張進貨單畫一個卡片(單號、貨主、日期),內層把商品明細畫成表格橫列。

## 已知問題

這是練習專案,以下問題已知且尚未修正:

- **商品明細永遠顯示「這張單沒有明細資料」。** `App.jsx` 讀取的是 `record.asnRecProducts`、`product.productCode`、`product.quantity`,
  但後端實際回傳的欄位名稱是 `products`、`code`、`qty`。單頭三個欄位名稱正確,所以卡片會出現、明細區塊永遠是空的。
- **錯誤不會顯示在畫面上。** `catch` 區塊只有 `console.error`,使用者無論遇到 API 掛掉、單號不存在或憑證問題,
  看到的都是同一句「尚未載入資料」。
- **API 網址硬編碼**在 `App.jsx` 第 19 行,換環境需要改程式碼。應改用 Vite 環境變數(`import.meta.env.VITE_API_BASE_URL`)。
- **`console.log` 會把整包回應印進瀏覽器 console**,正式環境應移除。
- **`useState` 的 `useEffect` import 未使用**,`npm run lint` 會警告。
- **樣式其實沒生效。** `App.jsx` 使用的 `.container` 與 `.result-area` 在 CSS 中都沒有定義;
  `App.css` 裡定義的 `.counter`、`.hero`、`#next-steps`、`#docs`、`#spacer`、`.ticks` 全是樣板殘留且未被使用。
  目前畫面完全依賴 inline style。
- **`key={index}`** 使用陣列索引作為 React key,屬於反模式。此處資料為唯讀重繪不會出錯,但改用單號更正確。

## 注意事項

若日後改為呼叫需要驗證的 API,**不可把 API 金鑰放進前端**。`VITE_` 開頭的環境變數會被打包進 JS 檔,
任何人開啟 DevTools 都能看到。瀏覽器端的 SPA 在架構上無法保存機密,需改用使用者登入取得短期 token,
或在前端與 API 之間放一層自己的後端代理。
