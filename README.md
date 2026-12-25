# 期末展 互動電子邀請函（第二版）
- `index.html` 最上方 `window.CONFIG`：展期（days）、地點、介紹文字、參觀資訊問答都在這裡改。`logo.png` 是標準字（白色去背）。
- `portraits.js`：每位同學一行 `{ src: "portraits/學號.webp", name: "姓名" }`，照片放進 `portraits/`（去背、寬約 900px）。
- 輪播從隨機一位同學開始，左右箭頭、左右滑、點畫面兩側都能切換。
- 上線：把整個資料夾拖到 Netlify Drop 或放 GitHub Pages，取得網址後放進 Gmail。
- 票號：每位來賓隨機拿到 No.0001–9999（同一台手機再打開會沿用同一號）。`apps-script.gs` 目前沒有使用。
- ABOUT 頭貼混搭：`CONFIG.bands` 是切條的高度（頭髮/眼睛/鼻子/嘴巴/身體，佔圖片高度 %）。所有同學的頭貼要用同樣取景（眼睛、嘴巴在差不多的高度），混搭才會對齊。
- 展場介紹：`CONFIG.venueText` 先是佔位，之後換成文字或圖片。校園地圖是 `campus-map.webp`。

## 寄信設定（EmailJS，免費方案每月約 200 封）
1. 到 https://www.emailjs.com 註冊（免費）。
2. Email Services → Add New Service → 選 Gmail → Connect Account，登入要當寄件人的 Gmail（建議個人帳號，學校帳號可能被擋）→ Create Service，記下 **Service ID**。
3. Email Templates → Create New Template：
   - Subject：例如「{{to_name}}，歪果 Why Go? 邀請您蒞臨」
   - To Email：填 `{{to_email}}`
   - From Name：例如「歪果 Why Go? 114級聯合展覽」
   - Content：切到 Code 模式，貼上 `email-template.html` 的內容，把【文案待補】換成正式文案 → Save，記下 **Template ID**。
4. Account → General，記下 **Public Key**。
5. 打開 index.html，把三個值填進 `CONFIG.emailjs`：
   `emailjs: { publicKey: "…", serviceId: "service_…", templateId: "template_…" }`
6. 網站上線後，把正式網址填進 `CONFIG.inviteUrl`（信裡的按鈕會連到這裡並帶入收件人名字）。
7. Account → Security 可把網站網域加入白名單，避免別人盜用額度。

## 串接專屬邀請函（ticket/）
- `ticket/` 是切水果的專屬邀請函，和主網站一起上傳到 Netlify 即可（整個 invitation-v2 資料夾拖進 Netlify Drop）。
- 信件裡：名字 → `{{site_link}}`（主網站 ?name=），按鈕 → `{{invite_link}}`（ticket/?name=姓名&no=票號）。
- 若專屬邀請函放在別的網址，把 CONFIG.ticketUrl 填成那個網址（結尾不用加 ?name）。

## 依序票號（Supabase）
- 在 Supabase 新專案的 SQL Editor 執行 supabase.sql 一次。
- 把 Project URL 與 Publishable key（或 anon key）填進 CONFIG.supabase。
- 名單在 Table Editor → tickets。免費專案一週沒人使用會暫停，到後台按 Restore 即可；暫停期間網站自動改用隨機號碼。
