const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { createClient } = require('@supabase/supabase-js');
const pino = require('pino');
const puppeteer = require('puppeteer');
const readlineSync = require('readline-sync');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

const SUPABASE_URL = "https://oqkmxnrtynckvcqujaek.supabase.co"
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9xa214bnJ0eW5ja3ZjcXVqYWVrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzkxNzY4NiwiZXhwIjoyMDk5NDkzNjg2fQ.MkDjcFNWoxluoVmJu7HyxET1o5VJv95vDZd8Mgb8TlA"
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// --- HTML to Image Generator ---
async function generateNoticeImage(data) {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  // FIXED: Changed __process.cwd() to process.cwd()
  const logoPath = path.join(process.cwd(), 'logo.png');
  let logoSrc = '';
  if (fs.existsSync(logoPath)) {
    const logoBase64 = fs.readFileSync(logoPath).toString('base64');
    logoSrc = `data:image/png;base64,${logoBase64}`;
  }

  // HTML Template mirroring the provided image structure
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="ur" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap');
            body { font-family: 'Noto Nastaliq Urdu', serif; width: 800px; padding: 20px; background: white; margin: 0 auto; color: black; }
            .header { display: flex; justify-content: space-between; align-items: center; border: 1px solid #ccc; padding: 10px; margin-bottom: 20px; }
            .header-text { text-align: center; flex-grow: 1; }
            .header-text h1 { margin: 0; font-size: 28px; }
            .header-text p { margin: 5px 0 0; font-size: 14px; }
            .details-container { display: flex; justify-content: space-between; font-family: Arial, sans-serif; font-size: 14px; margin-bottom: 20px; direction: ltr; }
            .left-col, .right-col { width: 48%; }
            .data-table { width: 100%; border-collapse: collapse; }
            .data-table td { padding: 4px; border: 1px solid #000; }
            .bold { font-weight: bold; }
            .yellow-banner { background-color: yellow; text-align: center; padding: 15px; font-size: 36px; font-weight: bold; margin: 20px 0; border: 1px solid #ccc;}
            .red-text { color: red; }
            .paragraph { font-size: 16px; line-height: 2; margin-bottom: 15px; text-align: justify; }
            .list-item { display: flex; margin-bottom: 10px; align-items: center;}
            .list-number { margin-left: 10px; font-family: Arial; }
            .info-box { border: 1px solid #ccc; padding: 15px; background: #f9f9f9; margin-top: 20px; font-size: 14px; line-height: 1.8;}
            .footer { margin-top: 30px; text-align: left; }
            .footer h3 { color: red; margin-bottom: 5px; text-align: center; }
            .footer p { margin: 2px 0; font-weight: bold;}
            .notice-container {
  display: flex;
  justify-content: center; /* یہ دونوں چیزوں کو اسکرین کے درمیان میں رکھے گا */
  align-items: center;
  direction: ltr; /* تاکہ باکس بائیں اور تحریر دائیں جانب نظر آئے */
  margin: 40px auto;
  font-family: 'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', serif;
}

.yellow-banner {
  background-color: #ffcc00; /* پیلا رنگ */
  color: #000;
  padding: 15px 30px;
  font-size: 24px;
  font-weight: bold;
  border: 2px solid #000;
  border-radius: 8px;
  direction: rtl; /* اردو کے درست بہاؤ کے لیے */
}

.notice-text {
  margin-left: 20px; /* پیلے باکس اور تحریر کے درمیان فاصلہ */
  display: flex;
  flex-direction: column;
  direction: rtl; /* اردو کے لیے Right-to-Left */
  text-align: right;
}

.akhri-moqa {
  font-size: 28px;
  font-weight: bold;
  text-decoration: underline; /* "آخری موقع" کے نیچے لائن */
  color: #d32f2f; /* توجہ کے لیے گہرا سرخ (آپ چاہیں تو سیاہ #000 کر سکتے ہیں) */
}

.adaigi-text {
  font-size: 20px;
  color: #333;
  margin-top: 5px; /* دونوں لائنوں کے درمیان تھوڑا سا فاصلہ */
}                
</style>
    </head>
    <body>
        <div class="header">
            <div class="header-text">
                <h1>پاکستان ٹیلی کمیونیکیشن کمپنی لمیٹڈ</h1>
                <p>کریڈٹ منیجمنٹ سینٹر، 2 اے گالف روڈ، جی او آر 1، لاہور</p>
            </div>
            <img src="${logoSrc}" alt="PTCL Logo" width="120">
        </div>

        <div class="details-container">
            <div class="left-col">
                <div class="bold">${data.name || ''}</div>
                <div>${data.address || ''}</div>
                <div>Ph# ${data.contact || ''}</div>
                <div>CNIC: ${data.nic || ''}</div>
            </div>
            <div class="right-col">
                <table class="data-table">
                    <tr><td class="bold">Account ID:</td><td>${data.ac_id || ''}</td></tr>
                    <tr><td class="bold">Issue Date:</td><td>${new Date().toLocaleDateString()}</td></tr>
                    <tr><td class="bold">Def Tele No:</td><td class="bold">${data.default_tel_no || ''}</td></tr>
                    <tr><td class="bold">Disconnection Date:</td><td>${data.disconnection_date || ''}</td></tr>
                </table>
            </div>
        </div>

        <div class="notice-container">
  <!-- Yellow Box -->
  <div class="yellow-banner">آخری نوٹس</div>
  
  <!-- Text to the right -->
  <div class="notice-text">
    <div class="akhri-moqa">آخری موقع</div>
    <div class="adaigi-text">نوٹس برائے ادائیگی</div>
  </div>
</div>
        <div class="paragraph">
            آپ کو بذریعہ نوٹس مطلع کیا جاتا ہے کہ پاکستان ٹیلی کمیونیکیشن کمپنی کے ریکارڈ کے مطابق آپ کے مذکورہ ڈیفالٹر ٹیلی فون کے واجبات مبلغ 
            <span class="bold" style="font-family: Arial; text-decoration: underline;">Rs. ${data.def_amount || '0'}</span> 
            ادا نہیں ہوئے اور آپ کا ٹیلیفون عدم ادائیگی کی وجہ سے مستقل بند ہوچکا ہے
        </div>

        <div style="font-size: 32px; color: red; font-weight: bold; text-align: right; margin-bottom: 10px;">لہذا</div>

        <div class="list-item paragraph">
            <div class="list-number">-1</div>
            <div>آپ سے درخواست ہے کہ براہ کرم اپنے <span class="bold" style="font-family: Arial; text-decoration: underline;">${new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString()}</span> تک جمع کرادیں، واجبات کی عدم ادائیگی کی صورت میں، کمپنی ٹیلی فون اور اس سے منسلک خدمات منقطع کرنے کا حق محفوظ رکھتی ہے۔</div>
        </div>
        
        <div class="list-item paragraph">
            <div class="list-number">-2</div>
            <div class="red-text bold" style="font-size: 20px;">اگر آپ نے بقایاجات کی ادائیگی کردی ہو تو فوراً دفتر ھذا کو اطلاع دیں</div>
        </div>

        <div class="list-item paragraph">
            <div class="list-number">-3</div>
            <div>مزید یہ کہ کمپنی قابل اطلاق قواعد و ضوابط کے مطابق کارروائی کر سکتی ہے۔</div>
        </div>

        <div class="info-box">
            <div style="text-align: right; color: red; font-weight: bold; font-size: 20px; float: right; margin-left: 10px;">نوٹ</div>
            <div>یہ نوٹس درج ذیل برانچوں میں ادا کریں۔</div>
            <div style="font-family: Arial; direction: ltr; text-align: left; margin: 10px 0;">
                1- Joint Shop Ufone/PTCL. PCPM Machines, UPTCL App/Mobile App, Online PTCL Bill/Web Payment through Debit & Credit Card, U-Bank/U-Paisa, Jazzcash, Easypaisa,
            </div>
            <div>2- یہ بل تمام بینکوں کی تمام آن لائن برانچوں میں بل میں دی گئی <span class="bold">اکاؤنٹ آئی ڈی</span> کے ساتھ ادا کیا جا سکتا ہے۔</div>
            <div>3- مسلم کمرشل بینک اکاؤنٹ 658401000466 -0442 پی ٹی سی ایل ٹی بی ڈی مین کنکشن</div>
            <div>4- بل کی ادائیگی کے بعد موڈم ڈیوائس ADSL, VDSL, IPTV, GPON دفتر ہذا میں جمع کروائیں</div>
            <div>5- بل کی ادائیگی کے بعد سروس کی بحالی کے لیے whatsapp# ${data.inspector_number} پر رابطہ کریں۔</div>
            
            <div style="font-family: Arial; margin-top: 15px; border: 1px solid #000; display: inline-block; padding: 5px;">
                <span class="bold">Account ID:</span> <span style="text-decoration: underline;">${data.ac_id || ''}</span>
            </div>
        </div>

        <div class="footer">
            <h3>مزید معلومات کے لیے رابطہ کریں۔</h3>
            <p>${data.inspector || 'سید شہزاد حسین'}</p>
            <p>ریکوری انسپکٹر پی ٹی سی ایل</p>
            <p>کریڈٹ منیجمنٹ سینٹر 2-A گالف روڈ، 1-GOR، لاہور.</p>
            <p style="font-family: Arial;">Cell ${data.inspector_number || ''}</p>
        </div>
    </body>
    </html>
    `;

  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

  const bodyHandle = await page.$('body');
  const boundingBox = await bodyHandle.boundingBox();
  await page.setViewport({ width: 840, height: Math.ceil(boundingBox.height + 40) });

  const imageBuffer = await page.screenshot({ type: 'jpeg', quality: 90 });

  await browser.close();
  return imageBuffer;
}

// --- WhatsApp Connection & Session Management ---
async function connectToWhatsApp(inspectorName) {
  const sessionDir = `./auth_info_${inspectorName.replace(/\s+/g, '_')}`;
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: 'silent' })
  });

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log(`\nScan this QR code to authenticate Inspector: ${inspectorName}`);
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
      const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('Connection closed due to ', lastDisconnect.error, ', reconnecting ', shouldReconnect);
      if (shouldReconnect) connectToWhatsApp(inspectorName);
    } else if (connection === 'open') {
      console.log(`\n✅ WhatsApp connected securely for Inspector: ${inspectorName}`);
      processPendingMessages(sock, inspectorName);
    }
  });

  sock.ev.on('creds.update', saveCreds);
  return sock;
}

// --- Database Polling & Execution ---
async function processPendingMessages(sock, inspectorName) {
  console.log(`Fetching pending notices for ${inspectorName}...`);

  const { data: messagesToSend, error } = await supabase
    .from('messages')
    .select(`
            id,
            message_type,
            defaulters!inner(
                sr_no, ac_id, name, address, default_tel_no, e_code, disconnection_date, 
                exchange_name, def_amount, nic, contact, inspector, inspector_number
            )
        `)
    .eq('sent_status', 'false')
    .eq('defaulters.inspector', inspectorName);

  if (error) {
    console.error('Error fetching data from Supabase:', error);
    return;
  }

  if (!messagesToSend || messagesToSend.length === 0) {
    console.log('No pending notices to send for this inspector.');
    process.exit(0);
  }

  console.log(`Found ${messagesToSend.length} pending notices. Processing...`);

  for (const msg of messagesToSend) {
    const defaulterData = msg.defaulters;

    try {
      // 1. Generate the Image
      console.log(`Generating image for ${defaulterData.name} (AC: ${defaulterData.ac_id})...`);
      const imageBuffer = await generateNoticeImage(defaulterData);

      // FIXED: Added check for empty contact numbers to prevent crashes
      if (!defaulterData.contact) {
        console.log(`⚠️ Skipping ${defaulterData.name} (AC: ${defaulterData.ac_id}): No contact number found.`);
        continue; // Skip to the next iteration
      }

      // 2. Format Phone Number
      let rawContact = defaulterData.contact.replace(/\D/g, '');
      if (rawContact.startsWith('0')) rawContact = '92' + rawContact.substring(1);
      const jid = `${rawContact}@s.whatsapp.net`;

      // 3. Send Message via WhatsApp
      console.log(`Sending WhatsApp message to ${jid}...`);
      await sock.sendMessage(jid, {
        image: imageBuffer,
        caption: `محترم ${defaulterData.name}،\nیہ آپ کے ٹیلیفون نمبر ${defaulterData.default_tel_no} کے واجبات کا آخری نوٹس ہے۔ براہ کرم جلد از جلد ادائیگی یقینی بنائیں۔`
      });

      // 4. Update Database Status
      await supabase
        .from('messages')
        .update({ sent_status: 'true' })
        .eq('id', msg.id);

      console.log(`✅ Notice sent and logged for ${defaulterData.name}`);

      // Artificial delay to prevent ban
      await new Promise(resolve => setTimeout(resolve, 5000));

    } catch (err) {
      console.error(`❌ Failed to process notice for ${defaulterData.name}:`, err);
    }
  }

  console.log('All pending notices processed.');
  process.exit(0);
}

// --- Initialization ---
async function start() {
  const { data: inspectorsData, error } = await supabase
    .from('defaulters')
    .select('inspector');

  if (error) {
    console.error('Failed to fetch inspectors:', error);
    return;
  }

  const uniqueInspectors = [...new Set(inspectorsData.map(d => d.inspector).filter(Boolean))];

  if (uniqueInspectors.length === 0) {
    console.log("No inspectors found in the database.");
    return;
  }

  console.log("\n--- Available Inspectors ---");
  uniqueInspectors.forEach((inspector, index) => {
    console.log(`${index + 1}. ${inspector}`);
  });

  const choiceIndex = readlineSync.questionInt('\nEnter the number of the inspector to login and send notices for: ') - 1;

  if (choiceIndex >= 0 && choiceIndex < uniqueInspectors.length) {
    const selectedInspector = uniqueInspectors[choiceIndex];
    console.log(`\nInitializing session for: ${selectedInspector}`);
    await connectToWhatsApp(selectedInspector);
  } else {
    console.log("Invalid selection. Exiting.");
  }
}

start();
