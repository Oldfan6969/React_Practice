import { useState, useEffect } from 'react'
import './App.css'

function App() {
  // 建立一個狀態 (State) 來儲存從 API 拿回來的進貨單資料
  const [asnData, setAsnData] = useState([]);
  // 建立一個狀態來處理「載入中」的畫面
  const [loading, setLoading] = useState(false);
  const [inputAsn, setInputAsn] = useState('');

  const fetchAsnData = async () => {
    if (!inputAsn) {
      alert("請先輸入進貨單號！");
      return;
    }
    setLoading(true); // 開始載入
    try {
      // ⭐ 請把這裡換成你的實際 API 網址，記得確認 Port 號
      const apiUrl = `https://localhost:7150/api/Storage/asn-record/${inputAsn}`; 
      
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`API 請求失敗: ${response.status}`);
      }

      // 將回傳的 JSON 轉成 JavaScript 物件
      const data = await response.json();
      
      // 把資料存進狀態裡 (如果你的 API 是回傳陣列，這裡 data 就是陣列)
      setAsnData(data);
      console.log("成功拿到的資料：", data); // 把資料印在瀏覽器的 Console 中方便檢查

    } catch (error) {
      console.error("抓取資料時發生錯誤：", error);
    } finally {
      setLoading(false); // 結束載入
    }
  };

  return (
<div className="container">
      <h1>WMS 進貨單查詢看板</h1>
      
      {/* 點擊這個按鈕就會去打 API */}
      <button onClick={fetchAsnData} disabled={loading}>
        {loading ? '資料讀取中...' : '載入進貨單資料'}
      </button>
      <input 
          type="text" 
          placeholder="請輸入單號..." 
          value={inputAsn} // 綁定狀態
          onChange={(e) => setInputAsn(e.target.value)} // 只要打字就更新狀態
          style={{ padding: '8px', marginRight: '10px', fontSize: '16px' }}
        />
      <div className="result-area" style={{ marginTop: '20px', textAlign: 'left' }}>
        {asnData.length > 0 ? (
          // 使用 map 迴圈把拿到的進貨單一筆一筆畫出來
          asnData.map((record, index) => (
            <div key={index} style={{ border: '1px solid #ccc', padding: '15px', marginBottom: '20px', borderRadius: '8px' }}>
              
              {/* 主檔資訊區塊 */}
              <h3>進貨單號：{record.asnNumber}</h3>
              <p><strong>客戶代號：</strong> {record.client}</p>
              <p><strong>單據日期：</strong> {new Date(record.date).toLocaleDateString()}</p>
              
              <hr style={{ margin: '15px 0' }} />
              
              {/* 明細表格區塊 */}
              <h4>商品明細：</h4>
              {record.asnRecProducts && record.asnRecProducts.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f9f9f9', borderBottom: '2px solid #ddd' }}>
                      <th style={{ padding: '8px' }}>商品代碼</th>
                      <th style={{ padding: '8px' }}>進貨數量</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* 再用一個 map 把明細檔畫成表格的橫列 */}
                    {record.asnRecProducts.map((product, detailIndex) => (
                    <tr key={detailIndex} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '8px' }}>{product.productCode}</td>
                        <td style={{ padding: '8px' }}>{product.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>這張單沒有明細資料。</p>
              )}
            </div>
          ))
        ) : (
          <p>尚未載入資料，請點擊上方按鈕。</p>
        )}
      </div>
    </div>
  )
}

export default App