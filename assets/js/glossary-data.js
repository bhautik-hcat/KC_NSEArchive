// -----------------------------------------------------------------------
// GLOSSARY CONTENT (ENGLISH + GUJARATI)
// -----------------------------------------------------------------------
// Keys are section ids in the terminal page
const GLOSSARY_SECTIONS = {
  'market-overview': 'Market Overview',
  'nse-indices': 'NSE Indices',
  'security-terminal': 'Security Deep-Dive',
  'bhavcopy-screener': 'Bhavcopy Screener',
  'fii-dii': 'FII / DII Flows',
  'deals': 'Bulk & Block Deals',
  'fo': 'Futures & Options'
};

// A term without "usage" is general vocabulary that the terminal does not show
const GLOSSARY_TERMS = [
  // ---- Market basics ------------------------------------------------
  {
    id: 'nse', term: 'NSE', category: 'abbreviation', fullForm: 'National Stock Exchange of India', gu: 'નેશનલ સ્ટોક એક્સચેન્જ',
    definition: { en: 'One of India’s main exchanges, where shares and derivatives are bought and sold.', gu: 'ભારતનું મુખ્ય એક્સચેન્જ, જ્યાં શેર અને ડેરિવેટિવ્ઝની ખરીદી અને વેચાણ થાય છે.' },
    example: { en: 'A company “listed on NSE” can be traded there.', gu: '“NSE પર લિસ્ટેડ” કંપનીના શેર ત્યાં ખરીદી-વેચી શકાય છે.' },
    usage: { en: 'All data in this terminal comes from NSE files.', gu: 'આ ટર્મિનલનો બધો ડેટા NSE ની ફાઇલોમાંથી આવે છે.' },
    sections: ['market-overview'], related: ['eod', 'bhavcopy']
  },
  {
    id: 'eod', term: 'EOD', category: 'abbreviation', fullForm: 'End of Day', gu: 'દિવસના અંતનો ડેટા',
    definition: { en: 'Data published after the market closes. It does not change during the day like live prices.', gu: 'બજાર બંધ થયા પછી પ્રકાશિત થતો ડેટા. તે લાઇવ ભાવની જેમ દિવસ દરમિયાન બદલાતો નથી.' },
    example: { en: 'Monday’s EOD price is available on Monday evening.', gu: 'સોમવારનો EOD ભાવ સોમવારે સાંજે મળે છે.' },
    usage: { en: 'The terminal is built on EOD files, not live quotes.', gu: 'આ ટર્મિનલ લાઇવ ભાવ પર નહીં, EOD ફાઇલો પર આધારિત છે.' },
    sections: ['market-overview', 'security-terminal'], related: ['bhavcopy', 'session']
  },
  {
    id: 'bhavcopy', term: 'Bhavcopy', category: 'term', gu: 'ભાવપત્રક',
    definition: { en: 'NSE’s daily file listing prices, volume and delivery for every traded security.', gu: 'NSE ની દૈનિક ફાઇલ, જેમાં દરેક ટ્રેડ થયેલી સિક્યુરિટીના ભાવ, વોલ્યુમ અને ડિલિવરી હોય છે.' },
    example: { en: 'To see how all stocks closed yesterday, open yesterday’s bhavcopy.', gu: 'ગઈકાલે બધા શેર કયા ભાવે બંધ થયા તે જોવા ગઈકાલની ભાવકોપી ખોલો.' },
    usage: { en: 'It is the main data source for the screener and the security view.', gu: 'સ્ક્રીનર અને સિક્યુરિટી વ્યૂનો મુખ્ય ડેટા આ ફાઇલમાંથી આવે છે.' },
    sections: ['market-overview', 'bhavcopy-screener'], related: ['eod', 'symbol', 'series']
  },
  {
    id: 'session', term: 'Trading Session', category: 'term', aliases: ['DATE1', 'Session date'], gu: 'ટ્રેડિંગ સત્ર',
    definition: { en: 'One trading day on the exchange.', gu: 'એક્સચેન્જ પરનો એક ટ્રેડિંગ દિવસ.' },
    example: { en: '“20-session average” means the average of the last 20 trading days, not 20 calendar days.', gu: '“20 સત્રની સરેરાશ” એટલે છેલ્લા 20 ટ્રેડિંગ દિવસની સરેરાશ, કેલેન્ડરના 20 દિવસ નહીં.' },
    usage: { en: 'The session date is read from the bhavcopy, so a holiday shows the previous session.', gu: 'સત્રની તારીખ ભાવકોપીમાંથી લેવાય છે, તેથી રજાના દિવસે અગાઉનું સત્ર દેખાય છે.' },
    sections: ['market-overview', 'bhavcopy-screener'], related: ['eod', 'bhavcopy']
  },
  {
    id: 'symbol', term: 'Symbol', category: 'term', aliases: ['SYMBOL', 'Ticker', 'Security'], gu: 'શેરનું ટૂંકું નામ',
    definition: { en: 'The short code that identifies a security on the exchange.', gu: 'એક્સચેન્જ પર સિક્યુરિટીને ઓળખવા માટેનો ટૂંકો કોડ.' },
    example: { en: 'A company “ABC Industries Limited” might trade as ABC.', gu: '“ABC Industries Limited” નામની કંપની ABC સિમ્બોલથી ટ્રેડ થઈ શકે.' },
    usage: { en: 'Type a symbol to open its security view or to search the screener.', gu: 'સિક્યુરિટી વ્યૂ ખોલવા કે સ્ક્રીનરમાં શોધવા સિમ્બોલ લખો.' },
    sections: ['security-terminal', 'bhavcopy-screener', 'deals', 'fo'], related: ['series', 'isin']
  },
  {
    id: 'series', term: 'Series', category: 'term', aliases: ['SERIES'], gu: 'સિરીઝ',
    definition: { en: 'A code showing what kind of security it is and how it trades.', gu: 'સિક્યુરિટી કયા પ્રકારની છે અને તેનું ટ્રેડિંગ કેવી રીતે થાય છે તે બતાવતો કોડ.' },
    example: { en: 'EQ is a normal equity share. RR and IV are trust units.', gu: 'EQ એટલે સામાન્ય ઇક્વિટી શેર. RR અને IV એટલે ટ્રસ્ટ યુનિટ.' },
    usage: { en: 'Most screener tabs show only the EQ series.', gu: 'સ્ક્રીનરની મોટાભાગની ટેબ ફક્ત EQ સિરીઝ બતાવે છે.' },
    sections: ['security-terminal', 'bhavcopy-screener'], related: ['eq', 'reit', 'invit', 't2t']
  },
  {
    id: 'eq', term: 'EQ', category: 'abbreviation', fullForm: 'Equity series', gu: 'ઇક્વિટી સિરીઝ',
    definition: { en: 'The main series for ordinary company shares, which allows both intraday and delivery trades.', gu: 'કંપનીના સામાન્ય શેરની મુખ્ય સિરીઝ, જેમાં ઇન્ટ્રાડે અને ડિલિવરી બંને ટ્રેડ થઈ શકે છે.' },
    example: { en: 'Shares of most large companies trade in the EQ series.', gu: 'મોટાભાગની મોટી કંપનીઓના શેર EQ સિરીઝમાં ટ્રેડ થાય છે.' },
    usage: { en: 'Advances, declines and most screener tabs count only EQ.', gu: 'એડવાન્સ, ડિક્લાઇન અને મોટાભાગની સ્ક્રીનર ટેબમાં ફક્ત EQ ગણાય છે.' },
    sections: ['market-overview', 'bhavcopy-screener'], related: ['series', 'equity']
  },
  {
    id: 'equity', term: 'Equity (Share)', category: 'term', aliases: ['Stock', 'Share'], gu: 'શેર',
    definition: { en: 'A small unit of ownership in a company.', gu: 'કંપનીની માલિકીનો એક નાનો ભાગ.' },
    example: { en: 'If a company has 100 shares and you hold 1, you own 1% of it.', gu: 'કંપનીના 100 શેર હોય અને તમારી પાસે 1 હોય, તો તમે 1% માલિક છો.' },
    usage: { en: 'The security view and screener show data for individual shares.', gu: 'સિક્યુરિટી વ્યૂ અને સ્ક્રીનર દરેક શેરનો ડેટા બતાવે છે.' },
    sections: ['security-terminal', 'bhavcopy-screener'], related: ['eq', 'face-value']
  },
  {
    id: 'isin', term: 'ISIN', category: 'abbreviation', fullForm: 'International Securities Identification Number', gu: 'આંતરરાષ્ટ્રીય ઓળખ નંબર',
    definition: { en: 'A 12-character code that uniquely identifies a security worldwide.', gu: '12 અક્ષરનો કોડ, જે દુનિયાભરમાં સિક્યુરિટીની અલગ ઓળખ આપે છે.' },
    example: { en: 'Indian share ISINs begin with IN.', gu: 'ભારતીય શેરના ISIN “IN” થી શરૂ થાય છે.' },
    usage: { en: 'Shown under the company name in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં કંપનીના નામ નીચે દેખાય છે.' },
    sections: ['security-terminal'], related: ['symbol']
  },
  {
    id: 'face-value', term: 'Face Value', category: 'term', gu: 'મૂળ કિંમત',
    definition: { en: 'The original value given to a share in company records. It is not the market price.', gu: 'કંપનીના રેકોર્ડમાં શેરની નક્કી કરેલી મૂળ કિંમત. તે બજાર ભાવ નથી.' },
    example: { en: 'A share with face value ₹10 may trade at ₹500.', gu: '₹10 ફેસ વેલ્યુ વાળો શેર ₹500 પર ટ્રેડ થઈ શકે.' },
    usage: { en: 'Shown with the listing details in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં લિસ્ટિંગ વિગતો સાથે દેખાય છે.' },
    sections: ['security-terminal'], related: ['equity']
  },
  {
    id: 'reit', term: 'REIT', category: 'abbreviation', fullForm: 'Real Estate Investment Trust', aliases: ['RR'], gu: 'રિયલ એસ્ટેટ રોકાણ ટ્રસ્ટ',
    definition: { en: 'A trust that owns income-earning property and lets investors buy units of it.', gu: 'ભાડાની આવક આપતી મિલકતો ધરાવતું ટ્રસ્ટ, જેના યુનિટ રોકાણકારો ખરીદી શકે છે.' },
    example: { en: 'Buying REIT units gives a share of office rent without buying an office.', gu: 'REIT ના યુનિટ ખરીદવાથી ઓફિસ ખરીદ્યા વિના ભાડાની આવકમાં ભાગ મળે છે.' },
    usage: { en: 'Listed under the REIT/InvIT screener tab.', gu: 'સ્ક્રીનરની REIT/InvIT ટેબમાં દેખાય છે.' },
    sections: ['bhavcopy-screener'], related: ['invit', 'series']
  },
  {
    id: 'invit', term: 'InvIT', category: 'abbreviation', fullForm: 'Infrastructure Investment Trust', aliases: ['IV'], gu: 'ઇન્ફ્રાસ્ટ્રક્ચર રોકાણ ટ્રસ્ટ',
    definition: { en: 'A trust that owns infrastructure such as roads or power lines and passes income to unit holders.', gu: 'રસ્તા કે વીજ લાઇન જેવી માળખાકીય મિલકતો ધરાવતું ટ્રસ્ટ, જે આવક યુનિટ ધારકોને આપે છે.' },
    example: { en: 'Toll collected on a road can be paid out to InvIT unit holders.', gu: 'રસ્તા પરથી મળતો ટોલ InvIT યુનિટ ધારકોને વહેંચાઈ શકે છે.' },
    usage: { en: 'Listed under the REIT/InvIT screener tab.', gu: 'સ્ક્રીનરની REIT/InvIT ટેબમાં દેખાય છે.' },
    sections: ['bhavcopy-screener'], related: ['reit', 'series']
  },
  {
    id: 't2t', term: 'T2T', category: 'abbreviation', fullForm: 'Trade-to-Trade', gu: 'ફક્ત ડિલિવરી વાળું ટ્રેડિંગ',
    definition: { en: 'A segment where every trade must be settled by delivery. Intraday buying and selling cannot be netted off.', gu: 'એવો વિભાગ જેમાં દરેક સોદો ડિલિવરીથી પૂરો કરવો પડે. ઇન્ટ્રાડે ખરીદ-વેચાણ સામસામે કાપી શકાતું નથી.' },
    example: { en: 'If you buy a T2T share today, you must pay in full and take delivery.', gu: 'આજે T2T શેર ખરીદો તો પૂરી રકમ ચૂકવી ડિલિવરી લેવી પડે.' },
    usage: { en: 'The delivery split shows “N/A (T2T / Non-EQ)” when NSE gives no delivery figure.', gu: 'NSE ડિલિવરી આંકડો ન આપે ત્યારે “N/A (T2T / Non-EQ)” દેખાય છે.' },
    sections: ['security-terminal'], related: ['delivery-percentage', 'intraday']
  },

  // ---- Price and trading --------------------------------------------
  {
    id: 'ohlc', term: 'OHLC', category: 'abbreviation', fullForm: 'Open, High, Low, Close', gu: 'ખુલ્લો, ઊંચો, નીચો અને બંધ ભાવ',
    definition: { en: 'The four prices that summarise a session.', gu: 'એક સત્રનો સાર આપતા ચાર ભાવ.' },
    example: { en: 'Open ₹100, High ₹108, Low ₹98, Close ₹105.', gu: 'ઓપન ₹100, હાઈ ₹108, લો ₹98, ક્લોઝ ₹105.' },
    usage: { en: 'Used to draw the daily candle in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં દૈનિક કેન્ડલ દોરવા વપરાય છે.' },
    sections: ['security-terminal'], related: ['open-price', 'high-price', 'low-price', 'close-price', 'candlestick']
  },
  {
    id: 'open-price', term: 'Open', category: 'term', aliases: ['OPEN_PRICE', 'Open Index Value'], gu: 'ખુલતો ભાવ',
    definition: { en: 'The first price of the session.', gu: 'સત્રનો પહેલો ભાવ.' },
    example: { en: 'Yesterday’s close was ₹100 and today’s open is ₹103: the stock opened higher.', gu: 'ગઈકાલે બંધ ₹100 અને આજે ઓપન ₹103: શેર ઊંચો ખુલ્યો.' },
    usage: { en: 'Shown in the price strip of the security view.', gu: 'સિક્યુરિટી વ્યૂની ભાવ પટ્ટીમાં દેખાય છે.' },
    sections: ['security-terminal'], related: ['ohlc', 'prev-close']
  },
  {
    id: 'high-price', term: 'High', category: 'term', aliases: ['HIGH_PRICE', 'High Index Value'], gu: 'સૌથી ઊંચો ભાવ',
    definition: { en: 'The highest price reached during the session.', gu: 'સત્ર દરમિયાનનો સૌથી ઊંચો ભાવ.' },
    example: { en: 'Trades happened between ₹98 and ₹108, so the High is ₹108.', gu: '₹98 થી ₹108 વચ્ચે સોદા થયા, તેથી હાઈ ₹108 છે.' },
    usage: { en: 'Shown in the price strip and daily chart.', gu: 'ભાવ પટ્ટી અને દૈનિક ચાર્ટમાં દેખાય છે.' },
    sections: ['security-terminal'], related: ['ohlc', 'low-price', 'week-52-high']
  },
  {
    id: 'low-price', term: 'Low', category: 'term', aliases: ['LOW_PRICE', 'Low Index Value'], gu: 'સૌથી નીચો ભાવ',
    definition: { en: 'The lowest price reached during the session.', gu: 'સત્ર દરમિયાનનો સૌથી નીચો ભાવ.' },
    example: { en: 'Trades happened between ₹98 and ₹108, so the Low is ₹98.', gu: '₹98 થી ₹108 વચ્ચે સોદા થયા, તેથી લો ₹98 છે.' },
    usage: { en: 'Shown in the price strip and daily chart.', gu: 'ભાવ પટ્ટી અને દૈનિક ચાર્ટમાં દેખાય છે.' },
    sections: ['security-terminal'], related: ['ohlc', 'high-price', 'week-52-low']
  },
  {
    id: 'last-price', term: 'Last Traded Price', category: 'term', aliases: ['LAST_PRICE', 'LTP'], gu: 'છેલ્લો સોદા ભાવ',
    definition: { en: 'The price of the final trade of the session. It can differ from the official close.', gu: 'સત્રના છેલ્લા સોદાનો ભાવ. તે સત્તાવાર બંધ ભાવથી અલગ હોઈ શકે.' },
    example: { en: 'Last trade ₹105.40, official close ₹105.00.', gu: 'છેલ્લો સોદો ₹105.40, સત્તાવાર ક્લોઝ ₹105.00.' },
    usage: { en: 'Shown as “Last Traded” in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં “Last Traded” તરીકે દેખાય છે.' },
    sections: ['security-terminal'], related: ['close-price']
  },
  {
    id: 'close-price', term: 'Close (Official Close Price)', category: 'term', aliases: ['CLOSE_PRICE', 'Closing Index Value'], gu: 'બંધ ભાવ',
    definition: { en: 'The official price the exchange gives a security for the session, based on trading near the close.', gu: 'સત્રના અંત ભાગના સોદાઓના આધારે એક્સચેન્જ જાહેર કરે તે સત્તાવાર ભાવ.' },
    example: { en: 'Daily gain or loss is measured from one close to the next.', gu: 'દૈનિક નફો કે ઘટાડો એક ક્લોઝથી બીજા ક્લોઝ સુધી માપાય છે.' },
    usage: { en: 'The large price in the security view and the Close column in tables.', gu: 'સિક્યુરિટી વ્યૂનો મોટો ભાવ અને ટેબલનો Close કોલમ.' },
    sections: ['security-terminal', 'bhavcopy-screener', 'nse-indices', 'fo'], related: ['prev-close', 'change-percentage', 'last-price']
  },
  {
    id: 'prev-close', term: 'Previous Close', category: 'term', aliases: ['PREV_CLOSE', 'Prev Close'], gu: 'અગાઉનો બંધ ભાવ',
    definition: { en: 'The closing price of the session before this one.', gu: 'આ સત્રની પહેલાંના સત્રનો બંધ ભાવ.' },
    example: { en: 'Previous close ₹100 and close ₹105 means a ₹5 rise.', gu: 'અગાઉનો ક્લોઝ ₹100 અને આજનો ₹105 એટલે ₹5 નો વધારો.' },
    usage: { en: 'The base for Change and Change %.', gu: 'Change અને Change % ની ગણતરીનો આધાર.' },
    sections: ['security-terminal'], related: ['close-price', 'change-percentage']
  },
  {
    id: 'change-percentage', term: 'Change / Change %', category: 'term', aliases: ['Chg %', 'Points Change', 'Change(%)'], gu: 'ભાવમાં ફેરફાર',
    definition: { en: 'Change is Close minus Previous Close. Change % is that difference as a percentage of Previous Close.', gu: 'Change એટલે ક્લોઝમાંથી અગાઉનો ક્લોઝ બાદ કરતાં મળતો તફાવત. Change % એ તફાવતને અગાઉના ક્લોઝના ટકામાં બતાવે છે.' },
    example: { en: '₹100 to ₹105 is +₹5, or +5%.', gu: '₹100 થી ₹105 એટલે +₹5, અથવા +5%.' },
    usage: { en: 'Green means a rise and red means a fall.', gu: 'લીલો રંગ વધારો અને લાલ રંગ ઘટાડો બતાવે છે.' },
    sections: ['security-terminal', 'bhavcopy-screener', 'nse-indices', 'fo'], related: ['prev-close', 'gainers', 'losers']
  },
  {
    id: 'vwap', term: 'VWAP', category: 'abbreviation', fullForm: 'Volume-Weighted Average Price', aliases: ['AVG_PRICE', 'Session VWAP'], gu: 'વોલ્યુમ આધારિત સરેરાશ ભાવ',
    definition: { en: 'The average price of all trades in the session, giving larger trades more weight.', gu: 'સત્રના બધા સોદાનો સરેરાશ ભાવ, જેમાં મોટા સોદાને વધુ વજન મળે છે.' },
    example: { en: '100 shares at ₹10 and 300 at ₹12 give a VWAP of ₹11.50.', gu: '₹10 પર 100 અને ₹12 પર 300 શેર હોય તો VWAP ₹11.50 થાય.' },
    usage: { en: 'Taken directly from NSE’s average price and shown in the security view.', gu: 'NSE ના સરેરાશ ભાવમાંથી સીધું લેવાય છે અને સિક્યુરિટી વ્યૂમાં દેખાય છે.' },
    sections: ['security-terminal', 'bhavcopy-screener'], related: ['closed-above-vwap', 'volume']
  },
  {
    id: 'closed-above-vwap', term: 'Closed Above VWAP', category: 'term', gu: 'VWAP થી ઉપર બંધ',
    definition: { en: 'The session ended higher than its average traded price.', gu: 'સત્ર તેના સરેરાશ સોદા ભાવથી ઊંચા ભાવે બંધ થયું.' },
    example: { en: 'VWAP ₹100 and close ₹103.', gu: 'VWAP ₹100 અને ક્લોઝ ₹103.' },
    usage: { en: 'Screener tab: EQ stocks with close above VWAP and turnover of at least ₹5 Cr.', gu: 'સ્ક્રીનર ટેબ: VWAP થી ઉપર બંધ અને ઓછામાં ઓછું ₹5 કરોડ ટર્નઓવર ધરાવતા EQ શેર.' },
    sections: ['bhavcopy-screener'], related: ['vwap', 'turnover']
  },
  {
    id: 'candlestick', term: 'Candlestick', category: 'term', aliases: ['Daily chart'], gu: 'કેન્ડલસ્ટિક',
    definition: { en: 'A chart shape showing open, high, low and close. The body spans open to close and the lines show high and low.', gu: 'ઓપન, હાઈ, લો અને ક્લોઝ બતાવતો ચાર્ટ આકાર. બોડી ઓપનથી ક્લોઝ અને રેખાઓ હાઈ-લો બતાવે છે.' },
    example: { en: 'A green candle means the close was at or above the open.', gu: 'લીલી કેન્ડલ એટલે ક્લોઝ ઓપન જેટલો અથવા વધુ.' },
    usage: { en: 'Drawn in the security view with the VWAP and previous close.', gu: 'સિક્યુરિટી વ્યૂમાં VWAP અને અગાઉના ક્લોઝ સાથે દોરાય છે.' },
    sections: ['security-terminal'], related: ['ohlc', 'bullish', 'bearish']
  },
  {
    id: 'volume', term: 'Volume', category: 'term', aliases: ['TTL_TRD_QNTY', 'Traded Quantity', 'Day Volume'], gu: 'વોલ્યુમ',
    definition: { en: 'The number of shares or contracts traded.', gu: 'ટ્રેડ થયેલા શેર કે કોન્ટ્રાક્ટની સંખ્યા.' },
    example: { en: 'If A sells 500 shares to B, volume rises by 500.', gu: 'A, B ને 500 શેર વેચે તો વોલ્યુમ 500 વધે છે.' },
    usage: { en: 'Shown in the security view, screener, F&O and participant tables.', gu: 'સિક્યુરિટી વ્યૂ, સ્ક્રીનર, F&O અને પાર્ટિસિપન્ટ ટેબલમાં દેખાય છે.' },
    sections: ['security-terminal', 'bhavcopy-screener', 'fo', 'fii-dii'], related: ['turnover', 'volume-ratio', 'open-interest']
  },
  {
    id: 'average-volume', term: '20D Average Volume', category: 'term', aliases: ['20D Avg Vol'], gu: '20 દિવસનું સરેરાશ વોલ્યુમ',
    definition: { en: 'The simple average volume of the 20 trading sessions before the one shown.', gu: 'દર્શાવેલા સત્ર પહેલાંના 20 ટ્રેડિંગ સત્રના વોલ્યુમની સાદી સરેરાશ.' },
    example: { en: 'A total of 2,00,000 shares over 20 sessions averages 10,000.', gu: '20 સત્રમાં કુલ 2,00,000 શેર હોય તો સરેરાશ 10,000.' },
    usage: { en: 'Used by the delivery and volume spike tab.', gu: 'ડિલિવરી અને વોલ્યુમ સ્પાઇક ટેબમાં વપરાય છે.' },
    sections: ['bhavcopy-screener'], related: ['volume-ratio', 'volume-spike', 'session']
  },
  {
    id: 'volume-ratio', term: 'Volume × (Volume Ratio)', category: 'term', aliases: ['Vol ×'], gu: 'વોલ્યુમ ગુણોત્તર',
    definition: { en: 'This session’s volume divided by the 20-session average volume.', gu: 'આ સત્રના વોલ્યુમને 20 સત્રના સરેરાશ વોલ્યુમથી ભાગતાં મળતો આંક.' },
    example: { en: '30,000 today against an average of 10,000 is 3×.', gu: 'સરેરાશ 10,000 સામે આજે 30,000 એટલે 3×.' },
    usage: { en: 'A column in the spike tab.', gu: 'સ્પાઇક ટેબનો એક કોલમ.' },
    sections: ['bhavcopy-screener'], related: ['average-volume', 'volume-spike']
  },
  {
    id: 'volume-spike', term: 'Volume Spike', category: 'term', gu: 'વોલ્યુમમાં ઉછાળો',
    definition: { en: 'Unusually high trading compared with the recent average.', gu: 'તાજેતરની સરેરાશની સરખામણીએ અસામાન્ય રીતે વધુ ટ્રેડિંગ.' },
    example: { en: 'Average 10,000 shares and today 25,000 counts as a spike.', gu: 'સરેરાશ 10,000 અને આજે 25,000 શેર હોય તો સ્પાઇક ગણાય.' },
    usage: { en: 'At least 2× the 20-session average, for EQ stocks with turnover of at least ₹1 Cr.', gu: '₹1 કરોડ કે વધુ ટર્નઓવર વાળા EQ શેરમાં 20 સત્રની સરેરાશથી ઓછામાં ઓછું 2 ગણું.' },
    sections: ['bhavcopy-screener'], related: ['volume-ratio', 'delivery-spike']
  },
  {
    id: 'turnover', term: 'Turnover', category: 'term', aliases: ['TURNOVER_LACS', 'Value'], gu: 'કુલ લેવડદેવડની રકમ',
    definition: { en: 'The total rupee value of all trades.', gu: 'બધા સોદાની કુલ રૂપિયા કિંમત.' },
    example: { en: '1,00,000 shares at an average ₹200 is ₹2 crore of turnover.', gu: 'સરેરાશ ₹200 પર 1,00,000 શેર એટલે ₹2 કરોડ ટર્નઓવર.' },
    usage: { en: 'Shown in ₹ crore. The bhavcopy value in lakh is divided by 100.', gu: '₹ કરોડમાં દેખાય છે. ભાવકોપીના લાખના આંકડાને 100 થી ભાગવામાં આવે છે.' },
    sections: ['security-terminal', 'bhavcopy-screener'], related: ['volume', 'top-turnover', 'crore']
  },
  {
    id: 'crore', term: 'Crore (Cr) and Lakh', category: 'abbreviation', fullForm: '1 crore = 100 lakh = 1,00,00,000', aliases: ['₹ Cr', 'Lacs'], gu: 'કરોડ અને લાખ',
    definition: { en: 'Indian number units. One lakh is 1,00,000 and one crore is 100 lakh.', gu: 'ભારતીય સંખ્યા એકમ. એક લાખ એટલે 1,00,000 અને એક કરોડ એટલે 100 લાખ.' },
    example: { en: '₹2.5 Cr is ₹2,50,00,000.', gu: '₹2.5 Cr એટલે ₹2,50,00,000.' },
    usage: { en: 'Turnover, deal values and FII/DII figures are shown in crore.', gu: 'ટર્નઓવર, ડીલ વેલ્યુ અને FII/DII આંકડા કરોડમાં દેખાય છે.' },
    sections: ['security-terminal', 'bhavcopy-screener', 'fii-dii', 'deals'], related: ['turnover']
  },
  {
    id: 'trades', term: 'Number of Trades', category: 'term', aliases: ['NO_OF_TRADES', 'No. of Trades'], gu: 'સોદાની સંખ્યા',
    definition: { en: 'How many separate transactions took place.', gu: 'કેટલા અલગ-અલગ સોદા થયા.' },
    example: { en: 'One trade of 1,000 shares counts once; ten trades of 100 count ten times.', gu: '1,000 શેરનો એક સોદો એક ગણાય; 100 શેરના દસ સોદા દસ ગણાય.' },
    usage: { en: 'Shown in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં દેખાય છે.' },
    sections: ['security-terminal'], related: ['volume']
  },
  {
    id: 'advances-declines', term: 'Advances / Declines', category: 'term', aliases: ['Market breadth'], gu: 'વધેલા અને ઘટેલા શેર',
    definition: { en: 'How many stocks rose and how many fell. It shows how widely the market moved.', gu: 'કેટલા શેર વધ્યા અને કેટલા ઘટ્યા. બજારની ચાલ કેટલી વ્યાપક હતી તે બતાવે છે.' },
    example: { en: '1,200 advances and 600 declines means twice as many stocks rose as fell.', gu: '1,200 વધ્યા અને 600 ઘટ્યા એટલે ઘટેલા કરતાં બમણા શેર વધ્યા.' },
    usage: { en: 'Counted from the change % of EQ securities.', gu: 'EQ સિક્યુરિટીના Change % પરથી ગણાય છે.' },
    sections: ['market-overview'], related: ['change-percentage', 'eq']
  },
  {
    id: 'gainers', term: 'Gainers', category: 'term', gu: 'વધેલા શેર',
    definition: { en: 'Stocks with the largest percentage rise in the session.', gu: 'સત્રમાં ટકાવારી પ્રમાણે સૌથી વધુ વધેલા શેર.' },
    example: { en: 'A stock moving from ₹50 to ₹55 gained 10%.', gu: '₹50 થી ₹55 ગયેલો શેર 10% વધ્યો.' },
    usage: { en: 'Screener tab: EQ stocks with turnover of at least ₹1 Cr, highest change % first.', gu: 'સ્ક્રીનર ટેબ: ઓછામાં ઓછું ₹1 કરોડ ટર્નઓવર વાળા EQ શેર, સૌથી વધુ Change % પહેલા.' },
    sections: ['bhavcopy-screener'], related: ['losers', 'change-percentage']
  },
  {
    id: 'losers', term: 'Losers', category: 'term', gu: 'ઘટેલા શેર',
    definition: { en: 'Stocks with the largest percentage fall in the session.', gu: 'સત્રમાં ટકાવારી પ્રમાણે સૌથી વધુ ઘટેલા શેર.' },
    example: { en: 'A stock moving from ₹50 to ₹45 lost 10%.', gu: '₹50 થી ₹45 ગયેલો શેર 10% ઘટ્યો.' },
    usage: { en: 'Screener tab: EQ stocks with turnover of at least ₹1 Cr, lowest change % first.', gu: 'સ્ક્રીનર ટેબ: ઓછામાં ઓછું ₹1 કરોડ ટર્નઓવર વાળા EQ શેર, સૌથી ઓછું Change % પહેલા.' },
    sections: ['bhavcopy-screener'], related: ['gainers', 'change-percentage']
  },
  {
    id: 'top-turnover', term: 'Top Turnover (Institutional)', category: 'term', gu: 'સૌથી વધુ ટર્નઓવર',
    definition: { en: 'Stocks with the most money traded. High value does not by itself prove that institutions were involved.', gu: 'જેમાં સૌથી વધુ રકમના સોદા થયા તે શેર. મોટી રકમ એ સંસ્થાઓની ભાગીદારીનો પુરાવો નથી.' },
    example: { en: '₹900 Cr traded ranks above ₹400 Cr.', gu: '₹900 કરોડ વાળો શેર ₹400 કરોડ વાળાથી ઉપર આવે.' },
    usage: { en: 'Screener tab sorted by turnover, highest first.', gu: 'ટર્નઓવર પ્રમાણે, સૌથી વધુ પહેલા ગોઠવેલી સ્ક્રીનર ટેબ.' },
    sections: ['bhavcopy-screener'], related: ['turnover']
  },

  // ---- Delivery and 52-week -----------------------------------------
  {
    id: 'delivery-percentage', term: 'Delivery %', category: 'term', aliases: ['DELIV_PER', 'Deliv %'], gu: 'ડિલિવરી ટકાવારી',
    definition: { en: 'The share of traded volume that was actually taken into demat accounts.', gu: 'કુલ વોલ્યુમમાંથી કેટલો ભાગ ખરેખર ડીમેટ ખાતામાં ગયો.' },
    example: { en: '600 delivered out of 1,000 traded is 60%.', gu: '1,000 માંથી 600 ની ડિલિવરી એટલે 60%.' },
    usage: { en: 'Shown in the security view, sidebar, screener and trend chart.', gu: 'સિક્યુરિટી વ્યૂ, સાઇડબાર, સ્ક્રીનર અને ટ્રેન્ડ ચાર્ટમાં દેખાય છે.' },
    sections: ['security-terminal', 'bhavcopy-screener'], related: ['deliverable-quantity', 'intraday', 'high-delivery']
  },
  {
    id: 'deliverable-quantity', term: 'Deliverable Quantity', category: 'term', aliases: ['DELIV_QTY', 'Deliverable Qty'], gu: 'ડિલિવરી થયેલા શેર',
    definition: { en: 'The number of shares that changed ownership instead of being squared off the same day.', gu: 'તે જ દિવસે સામો સોદો કરવાને બદલે માલિકી બદલાઈ હોય તેવા શેરની સંખ્યા.' },
    example: { en: '1,000 traded and 400 squared off intraday leaves 600 deliverable.', gu: '1,000 ટ્રેડ થયા અને 400 ઇન્ટ્રાડેમાં કપાયા તો 600 ડિલિવરી.' },
    usage: { en: 'Shown with the delivery split in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં ડિલિવરી વિભાજન સાથે દેખાય છે.' },
    sections: ['security-terminal'], related: ['delivery-percentage', 'intraday']
  },
  {
    id: 'intraday', term: 'Intraday (Speculative)', category: 'term', aliases: ['Non-Delivery'], gu: 'ઇન્ટ્રાડે સોદા',
    definition: { en: 'Buying and selling the same shares within one day, so nothing is delivered.', gu: 'એક જ દિવસમાં ખરીદી અને વેચાણ કરવું, જેથી કોઈ ડિલિવરી થતી નથી.' },
    example: { en: 'Buy at 10 a.m. and sell the same shares at 2 p.m.', gu: 'સવારે 10 વાગ્યે ખરીદો અને બપોરે 2 વાગ્યે તે જ શેર વેચો.' },
    usage: { en: 'Calculated as volume minus deliverable quantity.', gu: 'વોલ્યુમમાંથી ડિલિવરી સંખ્યા બાદ કરીને ગણાય છે.' },
    sections: ['security-terminal'], related: ['delivery-percentage', 'square-off']
  },
  {
    id: 'high-delivery', term: 'High Delivery', category: 'term', gu: 'ઊંચી ડિલિવરી',
    definition: { en: 'A large part of the volume was taken as delivery.', gu: 'વોલ્યુમનો મોટો ભાગ ડિલિવરીમાં લેવાયો.' },
    example: { en: '70% delivery means 7 of every 10 traded shares were delivered.', gu: '70% ડિલિવરી એટલે દર 10 માંથી 7 શેરની ડિલિવરી.' },
    usage: { en: 'Screener tab: EQ stocks with delivery of at least 65% and turnover of at least ₹10 Cr.', gu: 'સ્ક્રીનર ટેબ: 65% કે વધુ ડિલિવરી અને ₹10 કરોડ કે વધુ ટર્નઓવર વાળા EQ શેર.' },
    sections: ['bhavcopy-screener'], related: ['delivery-percentage', 'turnover']
  },
  {
    id: 'delivery-vs-average', term: 'Delivery vs Average', category: 'term', aliases: ['Deliv vs Avg'], gu: 'સરેરાશ સામે ડિલિવરી',
    definition: { en: 'Today’s delivery % minus the 20-session average delivery %, in percentage points.', gu: 'આજની ડિલિવરી ટકાવારીમાંથી 20 સત્રની સરેરાશ ટકાવારી બાદ કરતાં મળતો તફાવત.' },
    example: { en: '70% today against a 45% average is +25 points.', gu: 'સરેરાશ 45% સામે આજે 70% એટલે +25 પોઇન્ટ.' },
    usage: { en: 'A column in the spike tab.', gu: 'સ્પાઇક ટેબનો એક કોલમ.' },
    sections: ['bhavcopy-screener'], related: ['delivery-spike', 'delivery-percentage']
  },
  {
    id: 'delivery-spike', term: 'Delivery Spike', category: 'term', gu: 'ડિલિવરીમાં ઉછાળો',
    definition: { en: 'Delivery % far above its recent average.', gu: 'ડિલિવરી ટકાવારી તાજેતરની સરેરાશથી ઘણી વધુ.' },
    example: { en: 'Average 40% and today 65% counts as a spike.', gu: 'સરેરાશ 40% અને આજે 65% હોય તો સ્પાઇક ગણાય.' },
    usage: { en: 'At least 20 percentage points above the 20-session average, for EQ stocks with turnover of at least ₹1 Cr. The tab can show volume spikes, delivery spikes or only stocks with both.', gu: '₹1 કરોડ કે વધુ ટર્નઓવર વાળા EQ શેરમાં 20 સત્રની સરેરાશથી ઓછામાં ઓછા 20 પોઇન્ટ વધુ. ટેબમાં વોલ્યુમ, ડિલિવરી અથવા બંને સ્પાઇક જોઈ શકાય છે.' },
    sections: ['bhavcopy-screener'], related: ['delivery-vs-average', 'volume-spike']
  },
  {
    id: 'week-52-high', term: '52-Week High', category: 'term', aliases: ['52W High', '52_Week_High', 'Adjusted_52_Week_High', '52_Week_High_Date'], gu: '52 અઠવાડિયાનો સૌથી ઊંચો ભાવ',
    definition: { en: 'The highest price of the past year. “Adjusted” figures correct for events such as splits and bonus shares.', gu: 'છેલ્લા એક વર્ષનો સૌથી ઊંચો ભાવ. “Adjusted” આંકડા સ્પ્લિટ અને બોનસ જેવી ઘટનાઓ માટે સુધારેલા હોય છે.' },
    example: { en: 'If a stock peaked at ₹250 in the last year, that is its 52-week high.', gu: 'છેલ્લા વર્ષમાં શેર ₹250 સુધી ગયો હોય તો તે 52 અઠવાડિયાનો હાઈ.' },
    usage: { en: 'The viewed session’s high is included, so a new high is counted.', gu: 'જોવાતા સત્રનો હાઈ પણ ગણાય છે, તેથી નવો હાઈ સામેલ થાય છે.' },
    sections: ['security-terminal', 'bhavcopy-screener'], related: ['week-52-low', 'near-52-week-high', 'new-high-low']
  },
  {
    id: 'week-52-low', term: '52-Week Low', category: 'term', aliases: ['52W Low', '52_Week_Low', 'Adjusted_52_Week_Low', '52_Week_Low_DT', '52_Week_Low_Date'], gu: '52 અઠવાડિયાનો સૌથી નીચો ભાવ',
    definition: { en: 'The lowest price of the past year.', gu: 'છેલ્લા એક વર્ષનો સૌથી નીચો ભાવ.' },
    example: { en: 'If a stock bottomed at ₹150 in the last year, that is its 52-week low.', gu: 'છેલ્લા વર્ષમાં શેર ₹150 સુધી નીચે ગયો હોય તો તે 52 અઠવાડિયાનો લો.' },
    usage: { en: 'Shown in the security view and in the near high/low screener tabs.', gu: 'સિક્યુરિટી વ્યૂ અને હાઈ/લો નજીકની સ્ક્રીનર ટેબમાં દેખાય છે.' },
    sections: ['security-terminal', 'bhavcopy-screener'], related: ['week-52-high', 'near-52-week-low', 'new-high-low']
  },
  {
    id: 'week-52-position', term: '52-Week Band Position', category: 'term', gu: '52 અઠવાડિયાની રેન્જમાં સ્થાન',
    definition: { en: 'Where the close sits between the 52-week low (0%) and high (100%).', gu: '52 અઠવાડિયાના લો (0%) અને હાઈ (100%) વચ્ચે ક્લોઝ ક્યાં છે.' },
    example: { en: 'Low ₹100, high ₹200, close ₹175 is 75%.', gu: 'લો ₹100, હાઈ ₹200, ક્લોઝ ₹175 એટલે 75%.' },
    usage: { en: 'Drawn as a bar in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં પટ્ટી રૂપે દોરાય છે.' },
    sections: ['security-terminal'], related: ['week-52-high', 'week-52-low']
  },
  {
    id: 'near-52-week-high', term: 'Near 52W High', category: 'term', gu: 'વાર્ષિક હાઈ નજીક',
    definition: { en: 'The close is within a few percent of the 52-week high.', gu: 'ક્લોઝ 52 અઠવાડિયાના હાઈથી થોડા ટકાની અંદર છે.' },
    example: { en: 'High ₹200 and close ₹192 is 4% below the high.', gu: 'હાઈ ₹200 અને ક્લોઝ ₹192 એટલે હાઈથી 4% નીચે.' },
    usage: { en: 'Screener tab: EQ stocks within 5% of the high with turnover of at least ₹1 Cr.', gu: 'સ્ક્રીનર ટેબ: હાઈથી 5% ની અંદર અને ₹1 કરોડ કે વધુ ટર્નઓવર વાળા EQ શેર.' },
    sections: ['bhavcopy-screener'], related: ['week-52-high']
  },
  {
    id: 'near-52-week-low', term: 'Near 52W Low', category: 'term', gu: 'વાર્ષિક લો નજીક',
    definition: { en: 'The close is within a few percent of the 52-week low.', gu: 'ક્લોઝ 52 અઠવાડિયાના લોથી થોડા ટકાની અંદર છે.' },
    example: { en: 'Low ₹100 and close ₹103 is 3% above the low.', gu: 'લો ₹100 અને ક્લોઝ ₹103 એટલે લોથી 3% ઉપર.' },
    usage: { en: 'Screener tab: EQ stocks within 5% of the low with turnover of at least ₹1 Cr.', gu: 'સ્ક્રીનર ટેબ: લોથી 5% ની અંદર અને ₹1 કરોડ કે વધુ ટર્નઓવર વાળા EQ શેર.' },
    sections: ['bhavcopy-screener'], related: ['week-52-low']
  },
  {
    id: 'new-high-low', term: 'NEW (New 52-Week High or Low)', category: 'term', gu: 'નવો વાર્ષિક હાઈ કે લો',
    definition: { en: 'This session broke the earlier 52-week high or low.', gu: 'આ સત્રમાં અગાઉનો 52 અઠવાડિયાનો હાઈ કે લો તૂટ્યો.' },
    example: { en: 'Earlier high ₹200 and today’s high ₹204.', gu: 'અગાઉનો હાઈ ₹200 અને આજનો હાઈ ₹204.' },
    usage: { en: 'Marked with a NEW tag in the near high/low screener tabs.', gu: 'હાઈ/લો નજીકની સ્ક્રીનર ટેબમાં NEW ટૅગથી દેખાય છે.' },
    sections: ['bhavcopy-screener'], related: ['week-52-high', 'week-52-low']
  },

  // ---- Indices and valuation ----------------------------------------
  {
    id: 'index', term: 'Index', category: 'term', aliases: ['Index Name', 'Index Date', 'Benchmark', 'Indices'], gu: 'ઇન્ડેક્સ (સૂચકાંક)',
    definition: { en: 'A single number tracking the combined movement of a chosen group of stocks.', gu: 'પસંદ કરેલા શેરના સમૂહની સંયુક્ત ચાલ બતાવતો એક આંક.' },
    example: { en: 'Nifty 50 tracks 50 large companies.', gu: 'નિફ્ટી 50 મોટી 50 કંપનીઓને ટ્રેક કરે છે.' },
    usage: { en: 'Listed in the indices table and used to filter the screener to index members.', gu: 'ઇન્ડેક્સ ટેબલમાં દેખાય છે અને સ્ક્રીનરને ઇન્ડેક્સના શેર સુધી ફિલ્ટર કરવા વપરાય છે.' },
    sections: ['nse-indices', 'bhavcopy-screener'], related: ['sectoral-index', 'index-members']
  },
  {
    id: 'sectoral-index', term: 'Sectoral Index', category: 'term', gu: 'સેક્ટર ઇન્ડેક્સ',
    definition: { en: 'An index made only of companies from one industry.', gu: 'ફક્ત એક જ ઉદ્યોગની કંપનીઓનો ઇન્ડેક્સ.' },
    example: { en: 'A bank index moves with bank shares.', gu: 'બેંક ઇન્ડેક્સ બેંકના શેર સાથે ચાલે છે.' },
    usage: { en: 'Used by the sector heatmap and valuation table.', gu: 'સેક્ટર હીટમેપ અને વેલ્યુએશન ટેબલમાં વપરાય છે.' },
    sections: ['nse-indices'], related: ['index', 'sector-heatmap']
  },
  {
    id: 'index-members', term: 'Index Members', category: 'term', aliases: ['Constituents'], gu: 'ઇન્ડેક્સમાં સામેલ શેર',
    definition: { en: 'The companies that currently make up an index.', gu: 'હાલમાં ઇન્ડેક્સમાં સામેલ કંપનીઓ.' },
    example: { en: 'A 50-stock index has 50 members.', gu: '50 શેરના ઇન્ડેક્સમાં 50 સભ્ય હોય છે.' },
    usage: { en: 'The screener index filter and heatmap drill-down show them.', gu: 'સ્ક્રીનરનું ઇન્ડેક્સ ફિલ્ટર અને હીટમેપ તેને બતાવે છે.' },
    sections: ['nse-indices', 'bhavcopy-screener'], related: ['index', 'sector']
  },
  {
    id: 'pe-ratio', term: 'P/E Ratio', category: 'abbreviation', fullForm: 'Price-to-Earnings ratio', aliases: ['P/E', 'Adjusted P/E', 'SYMBOL P/E'], gu: 'ભાવ-કમાણી ગુણોત્તર',
    definition: { en: 'Price divided by earnings per share. It shows how much buyers pay for ₹1 of profit.', gu: 'ભાવને શેર દીઠ કમાણીથી ભાગતાં મળે. ₹1 ના નફા માટે કેટલું ચૂકવાય છે તે બતાવે છે.' },
    example: { en: 'Price ₹200 and earnings ₹10 a share gives a P/E of 20.', gu: 'ભાવ ₹200 અને શેર દીઠ કમાણી ₹10 તો P/E 20.' },
    usage: { en: 'Shown for indices and individual securities. Compare it with similar companies; a low value alone does not mean cheap.', gu: 'ઇન્ડેક્સ અને શેર માટે દેખાય છે. સમાન કંપનીઓ સાથે સરખાવો; ફક્ત ઓછો આંક એટલે સસ્તું એમ નહીં.' },
    sections: ['nse-indices', 'security-terminal'], related: ['pb-ratio', 'dividend-yield', 'valuation']
  },
  {
    id: 'pb-ratio', term: 'P/B Ratio', category: 'abbreviation', fullForm: 'Price-to-Book ratio', aliases: ['P/B'], gu: 'ભાવ-ચોપડે કિંમત ગુણોત્તર',
    definition: { en: 'Price divided by book value per share, which is assets minus debts per share.', gu: 'ભાવને શેર દીઠ બુક વેલ્યુ (સંપત્તિમાંથી દેવું બાદ) થી ભાગતાં મળે.' },
    example: { en: 'Price ₹300 and book value ₹100 gives a P/B of 3.', gu: 'ભાવ ₹300 અને બુક વેલ્યુ ₹100 તો P/B 3.' },
    usage: { en: 'Shown in the indices and valuation tables.', gu: 'ઇન્ડેક્સ અને વેલ્યુએશન ટેબલમાં દેખાય છે.' },
    sections: ['nse-indices'], related: ['pe-ratio', 'valuation']
  },
  {
    id: 'dividend-yield', term: 'Dividend Yield', category: 'term', aliases: ['Div Yield'], gu: 'ડિવિડન્ડ યીલ્ડ',
    definition: { en: 'Yearly dividend as a percentage of the price.', gu: 'વાર્ષિક ડિવિડન્ડ ભાવના કેટલા ટકા છે.' },
    example: { en: '₹4 dividend on a ₹200 share is a 2% yield.', gu: '₹200 ના શેર પર ₹4 ડિવિડન્ડ એટલે 2% યીલ્ડ.' },
    usage: { en: 'Shown in the indices and valuation tables.', gu: 'ઇન્ડેક્સ અને વેલ્યુએશન ટેબલમાં દેખાય છે.' },
    sections: ['nse-indices'], related: ['pe-ratio', 'valuation']
  },
  {
    id: 'valuation', term: 'Valuation', category: 'term', aliases: ['Index Valuation'], gu: 'મૂલ્યાંકન',
    definition: { en: 'Judging how expensive something is compared with its earnings, assets or dividends.', gu: 'કમાણી, સંપત્તિ કે ડિવિડન્ડની સરખામણીએ કિંમત કેટલી મોંઘી છે તેનો અંદાજ.' },
    example: { en: 'An index at P/E 30 costs more per rupee of profit than one at P/E 15.', gu: 'P/E 30 વાળો ઇન્ડેક્સ P/E 15 વાળા કરતાં નફાના દરેક રૂપિયા માટે મોંઘો છે.' },
    usage: { en: 'The Index Valuation table ranks by P/E, P/B, yield or change. Some index types publish no valuation figures.', gu: 'Index Valuation ટેબલ P/E, P/B, યીલ્ડ કે ફેરફાર પ્રમાણે ક્રમ આપે છે. કેટલાક ઇન્ડેક્સ માટે આંકડા પ્રકાશિત થતા નથી.' },
    sections: ['nse-indices'], related: ['pe-ratio', 'pb-ratio', 'dividend-yield']
  },
  {
    id: 'sector', term: 'Sector', category: 'term', aliases: ['FMCG', 'NBFC', 'PSU Bank', 'Private Bank', 'Unclassified'], gu: 'સેક્ટર (ક્ષેત્ર)',
    definition: { en: 'A group of companies in the same line of business. FMCG means fast-moving consumer goods, NBFC a non-banking financial company, and PSU Bank a government-owned bank.', gu: 'સમાન ધંધાની કંપનીઓનો સમૂહ. FMCG એટલે ઝડપથી વેચાતી વપરાશની વસ્તુઓ, NBFC એટલે બેંક સિવાયની નાણાં કંપની અને PSU બેંક એટલે સરકારી બેંક.' },
    example: { en: 'Soap and biscuit makers belong to FMCG.', gu: 'સાબુ અને બિસ્કિટ બનાવતી કંપનીઓ FMCG માં આવે.' },
    usage: { en: 'The screener has a sector column, filter and summary. Securities outside NSE’s Total Market list are unclassified.', gu: 'સ્ક્રીનરમાં સેક્ટર કોલમ, ફિલ્ટર અને સારાંશ છે. NSE ની Total Market યાદી બહારના શેર અવર્ગીકૃત રહે છે.' },
    sections: ['nse-indices', 'bhavcopy-screener'], related: ['sectoral-index', 'sector-heatmap']
  },
  {
    id: 'sector-heatmap', term: 'Sector Heatmap', category: 'term', gu: 'સેક્ટર હીટમેપ',
    definition: { en: 'Coloured tiles that show which sectors rose or fell, with stronger colour for bigger moves.', gu: 'કયા સેક્ટર વધ્યા કે ઘટ્યા તે બતાવતા રંગીન ખાના; મોટી ચાલ માટે ઘેરો રંગ.' },
    example: { en: 'A dark green tile rose more than a pale green one.', gu: 'ઘેરું લીલું ખાનું આછા લીલા કરતાં વધુ વધ્યું.' },
    usage: { en: 'Click a tile to list the index members below.', gu: 'ખાના પર ક્લિક કરતાં નીચે તે ઇન્ડેક્સના શેર દેખાય છે.' },
    sections: ['nse-indices'], related: ['sectoral-index', 'change-percentage']
  },

  // ---- Risk and surveillance ----------------------------------------
  {
    id: 'price-band', term: 'Price Band', category: 'term', aliases: ['Circuit limit', 'Band'], gu: 'ભાવ મર્યાદા (સર્કિટ)',
    definition: { en: 'The most a security’s price may move up or down in one day.', gu: 'એક દિવસમાં ભાવ વધુમાં વધુ કેટલો ઉપર કે નીચે જઈ શકે.' },
    example: { en: 'With a 10% band and previous close ₹100, trades stay between ₹90 and ₹110.', gu: '10% બેન્ડ અને અગાઉનો ક્લોઝ ₹100 હોય તો સોદા ₹90 થી ₹110 વચ્ચે રહે.' },
    usage: { en: 'Shown as ±N% in the security view.', gu: 'સિક્યુરિટી વ્યૂમાં ±N% તરીકે દેખાય છે.' },
    sections: ['security-terminal'], related: ['prev-close', 'volatility']
  },
  {
    id: 'volatility', term: 'Volatility (Daily and Annualised)', category: 'term', aliases: ['Daily Volatility', 'Annualised Volatility'], gu: 'ભાવની વધઘટ',
    definition: { en: 'How sharply the price tends to swing. The annualised figure restates it on a yearly scale.', gu: 'ભાવ સામાન્ય રીતે કેટલો ઝડપથી ઉપર-નીચે થાય છે. વાર્ષિક આંક તેને એક વર્ષના પ્રમાણમાં બતાવે છે.' },
    example: { en: 'A 3% daily volatility stock usually swings more than a 1% one.', gu: '3% દૈનિક વોલેટિલિટી વાળો શેર 1% વાળા કરતાં સામાન્ય રીતે વધુ હલે છે.' },
    usage: { en: 'Taken from NSE’s volatility file.', gu: 'NSE ની વોલેટિલિટી ફાઇલમાંથી લેવાય છે.' },
    sections: ['security-terminal'], related: ['price-band']
  },
  {
    id: 'fo-ban', term: 'F&O Ban', category: 'term', aliases: ['In ban', 'Not in ban'], gu: 'F&O પ્રતિબંધ',
    definition: { en: 'When open positions in a stock’s derivatives cross a set limit, new positions are restricted until they reduce. The cash share still trades.', gu: 'શેરના ડેરિવેટિવ્ઝમાં ખુલ્લી પોઝિશન નક્કી મર્યાદા વટે ત્યારે તે ઘટે ત્યાં સુધી નવી પોઝિશન પર રોક લાગે છે. કેશ બજારમાં શેર ટ્રેડ થાય છે.' },
    example: { en: 'During a ban, traders mainly close existing futures or option positions.', gu: 'પ્રતિબંધ દરમિયાન ટ્રેડર મુખ્યત્વે હાલની ફ્યુચર કે ઓપ્શન પોઝિશન બંધ કરે છે.' },
    usage: { en: 'The security view shows whether the symbol is on the dated ban list.', gu: 'સિમ્બોલ તે તારીખની પ્રતિબંધ યાદીમાં છે કે નહીં તે સિક્યુરિટી વ્યૂ બતાવે છે.' },
    sections: ['security-terminal'], related: ['open-interest', 'futures-and-options']
  },
  {
    id: 'surveillance-flags', term: 'Surveillance Flags', category: 'term', aliases: ['No flags'], gu: 'દેખરેખ ચેતવણીઓ',
    definition: { en: 'Markers the exchange puts on securities that need extra watching. A flag is a caution, not proof of wrongdoing.', gu: 'વધારાની દેખરેખની જરૂર હોય તેવી સિક્યુરિટી પર એક્સચેન્જનું નિશાન. આ સાવચેતી છે, ગેરરીતિનો પુરાવો નથી.' },
    example: { en: 'A flagged stock may require more margin.', gu: 'ફ્લેગ વાળા શેરમાં વધુ માર્જિન જોઈ શકે.' },
    usage: { en: 'Shown as chips in the security view. “No flags” means none were found in the report.', gu: 'સિક્યુરિટી વ્યૂમાં ટૅગ રૂપે દેખાય છે. “No flags” એટલે રિપોર્ટમાં કોઈ ચેતવણી નથી.' },
    sections: ['security-terminal'], related: ['asm', 'gsm', 'esm', 'irp']
  },
  {
    id: 'asm', term: 'ASM', category: 'abbreviation', fullForm: 'Additional Surveillance Measure', aliases: ['Long-term ASM', 'Short-term ASM'], gu: 'વધારાની દેખરેખ વ્યવસ્થા',
    definition: { en: 'Extra controls on securities showing unusual price or volume behaviour. It has long-term and short-term lists with stages.', gu: 'ભાવ કે વોલ્યુમમાં અસામાન્ય હલચલ વાળી સિક્યુરિટી પર વધારાના નિયંત્રણ. તેમાં લાંબા અને ટૂંકા ગાળાની યાદી તથા સ્ટેજ હોય છે.' },
    example: { en: '“Short-term ASM • stage 1” is the first stage of the short-term list.', gu: '“Short-term ASM • stage 1” એટલે ટૂંકા ગાળાની યાદીનો પહેલો તબક્કો.' },
    usage: { en: 'Shown as a surveillance flag with its stage number.', gu: 'સ્ટેજ નંબર સાથે સર્વેલન્સ ફ્લેગ તરીકે દેખાય છે.' },
    sections: ['security-terminal'], related: ['surveillance-flags', 'gsm']
  },
  {
    id: 'gsm', term: 'GSM', category: 'abbreviation', fullForm: 'Graded Surveillance Measure', gu: 'તબક્કાવાર દેખરેખ',
    definition: { en: 'Step-by-step restrictions on securities whose price looks out of line with the company’s financial strength.', gu: 'કંપનીની નાણાકીય સ્થિતિ સાથે ભાવ બંધબેસતો ન લાગે તેવી સિક્યુરિટી પર તબક્કાવાર નિયંત્રણ.' },
    example: { en: 'Higher stages bring tighter trading rules.', gu: 'ઊંચા સ્ટેજમાં ટ્રેડિંગના નિયમ વધુ કડક બને છે.' },
    usage: { en: 'Shown as a surveillance flag with its stage number.', gu: 'સ્ટેજ નંબર સાથે સર્વેલન્સ ફ્લેગ તરીકે દેખાય છે.' },
    sections: ['security-terminal'], related: ['surveillance-flags', 'asm']
  },
  {
    id: 'esm', term: 'ESM', category: 'abbreviation', fullForm: 'Enhanced Surveillance Measure', gu: 'સઘન દેખરેખ વ્યવસ્થા',
    definition: { en: 'Tighter controls aimed mainly at very small companies with sharp price movements.', gu: 'મુખ્યત્વે ભાવમાં તીવ્ર વધઘટ વાળી ખૂબ નાની કંપનીઓ માટે કડક નિયંત્રણ.' },
    example: { en: 'An ESM stock may have a narrower price band.', gu: 'ESM વાળા શેરની ભાવ મર્યાદા સાંકડી હોઈ શકે.' },
    usage: { en: 'Shown as a surveillance flag with its stage number.', gu: 'સ્ટેજ નંબર સાથે સર્વેલન્સ ફ્લેગ તરીકે દેખાય છે.' },
    sections: ['security-terminal'], related: ['surveillance-flags', 'price-band']
  },
  {
    id: 'irp', term: 'IRP', category: 'abbreviation', fullForm: 'Insolvency Resolution Process', gu: 'નાદારી નિરાકરણ પ્રક્રિયા',
    definition: { en: 'A legal process for a company that cannot repay its debts. Shareholders can lose most or all of their money.', gu: 'દેવું ચૂકવી ન શકતી કંપની માટેની કાનૂની પ્રક્રિયા. શેરધારકો મોટાભાગની કે બધી રકમ ગુમાવી શકે છે.' },
    example: { en: 'Lenders look for a new owner or the company is wound up.', gu: 'લેણદારો નવો માલિક શોધે છે અથવા કંપની બંધ થાય છે.' },
    usage: { en: 'Shown as a serious surveillance flag.', gu: 'ગંભીર સર્વેલન્સ ફ્લેગ તરીકે દેખાય છે.' },
    sections: ['security-terminal'], related: ['surveillance-flags']
  },
  {
    id: 'short-selling', term: 'Short Selling', category: 'term', gu: 'શોર્ટ સેલિંગ',
    definition: { en: 'Selling borrowed shares first and buying them back later, hoping the price falls.', gu: 'ભાવ ઘટવાની આશાએ પહેલા ઉધાર લીધેલા શેર વેચવા અને પછી પાછા ખરીદવા.' },
    example: { en: 'Sell at ₹100, buy back at ₹90 and the gain is ₹10 before costs. If the price rises, you lose.', gu: '₹100 પર વેચો, ₹90 પર પાછા ખરીદો તો ખર્ચ પહેલા ₹10 નફો. ભાવ વધે તો નુકસાન.' },
    usage: { en: 'Shares reported short-sold, with their trade date and, when dates match, the share of session volume.', gu: 'શોર્ટ વેચાયેલા શેર, ટ્રેડ તારીખ અને તારીખ મળતી હોય તો સત્ર વોલ્યુમમાં તેનો ભાગ.' },
    sections: ['security-terminal'], related: ['short', 'short-covering']
  },

  // ---- Institutions and deals ---------------------------------------
  {
    id: 'fii', term: 'FII / FPI', category: 'abbreviation', fullForm: 'Foreign Institutional Investor / Foreign Portfolio Investor', gu: 'વિદેશી સંસ્થાકીય રોકાણકાર',
    definition: { en: 'Large overseas investors, such as funds, that invest in Indian markets.', gu: 'ભારતીય બજારમાં રોકાણ કરતા ફંડ જેવા મોટા વિદેશી રોકાણકારો.' },
    example: { en: 'A foreign pension fund buying Indian shares is an FPI.', gu: 'ભારતીય શેર ખરીદતું વિદેશી પેન્શન ફંડ FPI છે.' },
    usage: { en: 'Cash flows, derivative positions and history charts.', gu: 'કેશ ફ્લો, ડેરિવેટિવ પોઝિશન અને હિસ્ટ્રી ચાર્ટ.' },
    sections: ['fii-dii'], related: ['dii', 'net-buyer', 'participants']
  },
  {
    id: 'dii', term: 'DII', category: 'abbreviation', fullForm: 'Domestic Institutional Investor', gu: 'સ્થાનિક સંસ્થાકીય રોકાણકાર',
    definition: { en: 'Large Indian investors such as mutual funds, insurers and banks.', gu: 'મ્યુચ્યુઅલ ફંડ, વીમા કંપની અને બેંક જેવા મોટા ભારતીય રોકાણકારો.' },
    example: { en: 'A mutual fund buying shares with investors’ money is a DII.', gu: 'રોકાણકારોના પૈસાથી શેર ખરીદતું મ્યુચ્યુઅલ ફંડ DII છે.' },
    usage: { en: 'Compared with FII in the cash market figures.', gu: 'કેશ માર્કેટના આંકડામાં FII સાથે સરખાવાય છે.' },
    sections: ['fii-dii'], related: ['fii', 'net-buyer', 'participants']
  },
  {
    id: 'participants', term: 'Participant Types (Client, Pro)', category: 'term', aliases: ['Pro', 'Client', 'Proprietary'], gu: 'બજારના ભાગીદાર પ્રકાર',
    definition: { en: 'NSE groups derivative traders as Client (ordinary customers of brokers), Pro (brokers trading their own money), FII and DII. In deal reports, “Client” instead means the named buyer or seller.', gu: 'NSE ડેરિવેટિવ ટ્રેડરને Client (બ્રોકરના સામાન્ય ગ્રાહક), Pro (પોતાના પૈસે ટ્રેડ કરતા બ્રોકર), FII અને DII માં વહેંચે છે. ડીલ રિપોર્ટમાં “Client” એટલે નામવાળો ખરીદનાર કે વેચનાર.' },
    example: { en: 'Your own futures trade counts under Client.', gu: 'તમારો ફ્યુચર સોદો Client માં ગણાય.' },
    usage: { en: 'Columns of the Futures & Options by Participant table.', gu: 'Futures & Options by Participant ટેબલના કોલમ.' },
    sections: ['fii-dii', 'deals'], related: ['fii', 'dii', 'open-interest']
  },
  {
    id: 'cash-market', term: 'Cash Market', category: 'term', aliases: ['Cash Flow', 'Equity segment'], gu: 'કેશ બજાર',
    definition: { en: 'Where actual shares are bought and sold, as opposed to futures and options contracts.', gu: 'જ્યાં ફ્યુચર-ઓપ્શન કોન્ટ્રાક્ટને બદલે સાચા શેરની લે-વેચ થાય છે.' },
    example: { en: 'Buying 10 shares into your demat account is a cash market trade.', gu: 'ડીમેટ ખાતામાં 10 શેર ખરીદવા એ કેશ બજારનો સોદો છે.' },
    usage: { en: 'FII/DII buy, sell and net values, for all exchanges or NSE only.', gu: 'બધા એક્સચેન્જ કે ફક્ત NSE માટે FII/DII ની ખરીદ, વેચાણ અને નેટ રકમ.' },
    sections: ['fii-dii'], related: ['fii', 'dii', 'net-buyer']
  },
  {
    id: 'net-buyer', term: 'Net Buyer / Net Seller', category: 'term', aliases: ['Net', 'Net ₹ Cr', 'Net flow'], gu: 'ચોખ્ખા ખરીદનાર કે વેચનાર',
    definition: { en: 'Net is the amount bought minus the amount sold. Positive means net buyer and negative means net seller.', gu: 'નેટ એટલે ખરીદીમાંથી વેચાણ બાદ. ધન હોય તો નેટ બાયર, ઋણ હોય તો નેટ સેલર.' },
    example: { en: 'Buying ₹900 Cr and selling ₹700 Cr is a net buy of ₹200 Cr.', gu: '₹900 કરોડ ખરીદી અને ₹700 કરોડ વેચાણ એટલે ₹200 કરોડ નેટ ખરીદી.' },
    usage: { en: 'Summarised for FII and DII, including history totals.', gu: 'FII અને DII માટે હિસ્ટ્રીના સરવાળા સાથે બતાવાય છે.' },
    sections: ['fii-dii'], related: ['fii', 'dii', 'net-contracts']
  },
  {
    id: 'net-contracts', term: 'Net Contracts (Long − Short)', category: 'term', aliases: ['Net futures position'], gu: 'ચોખ્ખા કોન્ટ્રાક્ટ',
    definition: { en: 'Long contracts minus short contracts. Positive leans towards a rise and negative towards a fall.', gu: 'લોંગ કોન્ટ્રાક્ટમાંથી શોર્ટ બાદ. ધન આંક તેજી તરફ અને ઋણ મંદી તરફ ઝુકાવ બતાવે છે.' },
    example: { en: '40,000 long and 55,000 short is −15,000 net.', gu: '40,000 લોંગ અને 55,000 શોર્ટ એટલે −15,000 નેટ.' },
    usage: { en: 'Participant table and the FII/DII net futures trend chart.', gu: 'પાર્ટિસિપન્ટ ટેબલ અને FII/DII નેટ ફ્યુચર ટ્રેન્ડ ચાર્ટ.' },
    sections: ['fii-dii'], related: ['long', 'short', 'open-interest']
  },
  {
    id: 'notional-value', term: 'Notional Value', category: 'term', aliases: ['Notional option value'], gu: 'કોન્ટ્રાક્ટની કુલ અંદાજિત કિંમત',
    definition: { en: 'The full value a contract controls (strike × quantity), not the premium actually paid.', gu: 'કોન્ટ્રાક્ટ જેટલી કુલ કિંમત આવરે તે (સ્ટ્રાઇક × સંખ્યા), ચૂકવેલું પ્રીમિયમ નહીં.' },
    example: { en: 'Strike ₹1,000 × 500 units is ₹5 lakh notional, though the premium may be far smaller.', gu: 'સ્ટ્રાઇક ₹1,000 × 500 યુનિટ એટલે ₹5 લાખ, ભલે પ્રીમિયમ ઘણું ઓછું હોય.' },
    usage: { en: 'Applies to option values in the FII derivatives statistics.', gu: 'FII ડેરિવેટિવ આંકડામાં ઓપ્શનની કિંમત માટે લાગુ પડે છે.' },
    sections: ['fii-dii'], related: ['strike-price', 'premium']
  },
  {
    id: 'bulk-deal', term: 'Bulk Deal', category: 'term', gu: 'બલ્ક ડીલ',
    definition: { en: 'A reported trade where one client’s buying or selling in a company exceeds 0.5% of its listed shares in a day.', gu: 'એક ગ્રાહકની એક દિવસની ખરીદી કે વેચાણ કંપનીના લિસ્ટેડ શેરના 0.5% થી વધે તે નોંધાયેલો સોદો.' },
    example: { en: 'For a company with 1 crore shares, more than 50,000 shares qualifies.', gu: '1 કરોડ શેર વાળી કંપનીમાં 50,000 થી વધુ શેર બલ્ક ડીલ ગણાય.' },
    usage: { en: 'Latest session’s deals, filtered by buy or sell.', gu: 'છેલ્લા સત્રની ડીલ, ખરીદ કે વેચાણ પ્રમાણે ફિલ્ટર કરી શકાય.' },
    sections: ['deals'], related: ['block-deal', 'quantity']
  },
  {
    id: 'block-deal', term: 'Block Deal', category: 'term', gu: 'બ્લોક ડીલ',
    definition: { en: 'A very large trade between two parties done through a separate trading window under special price and size rules.', gu: 'બે પક્ષ વચ્ચેનો ખૂબ મોટો સોદો, જે ભાવ અને કદના ખાસ નિયમો સાથે અલગ ટ્રેડિંગ વિન્ડોમાં થાય છે.' },
    example: { en: 'One fund transfers a large holding to another in a single arranged trade.', gu: 'એક ફંડ બીજા ફંડને મોટો હિસ્સો એક જ નક્કી કરેલા સોદામાં આપે છે.' },
    usage: { en: 'Shown on the Block tab of the deals section.', gu: 'ડીલ વિભાગની Block ટેબમાં દેખાય છે.' },
    sections: ['deals'], related: ['bulk-deal', 'quantity']
  },
  {
    id: 'quantity', term: 'Quantity and Deal Price', category: 'term', aliases: ['Quantity', 'Price'], gu: 'સંખ્યા અને સોદા ભાવ',
    definition: { en: 'How many shares were traded in a deal and at what price each.', gu: 'ડીલમાં કેટલા શેર અને કયા ભાવે ટ્રેડ થયા.' },
    example: { en: '2,00,000 shares at ₹150 is a value of ₹3 Cr.', gu: '₹150 પર 2,00,000 શેર એટલે ₹3 કરોડ.' },
    usage: { en: 'Deal value in ₹ Cr is quantity × price ÷ 1,00,00,000.', gu: 'ડીલ વેલ્યુ ₹ કરોડમાં = સંખ્યા × ભાવ ÷ 1,00,00,000.' },
    sections: ['deals'], related: ['bulk-deal', 'block-deal', 'crore']
  },

  // ---- Futures and options ------------------------------------------
  {
    id: 'futures-and-options', term: 'F&O', category: 'abbreviation', fullForm: 'Futures and Options', aliases: ['Derivatives'], gu: 'ફ્યુચર્સ અને ઓપ્શન્સ',
    definition: { en: 'Contracts whose value depends on a share or index. They carry high risk and losses can be large.', gu: 'શેર કે ઇન્ડેક્સ પર આધારિત કિંમત વાળા કોન્ટ્રાક્ટ. તેમાં જોખમ ઊંચું છે અને નુકસાન મોટું થઈ શકે.' },
    example: { en: 'A future on ABC moves with ABC’s share price.', gu: 'ABC નો ફ્યુચર ABC ના શેર ભાવ સાથે ચાલે છે.' },
    usage: { en: 'Option chain, OI build-up and participant positions.', gu: 'ઓપ્શન ચેઇન, OI બિલ્ડ-અપ અને પાર્ટિસિપન્ટ પોઝિશન.' },
    sections: ['fo', 'fii-dii'], related: ['future', 'call-option', 'put-option', 'underlying']
  },
  {
    id: 'underlying', term: 'Underlying', category: 'term', gu: 'મૂળ સિક્યુરિટી',
    definition: { en: 'The share or index on which a derivative contract is based.', gu: 'જે શેર કે ઇન્ડેક્સ પર ડેરિવેટિવ કોન્ટ્રાક્ટ આધારિત છે.' },
    example: { en: 'For an ABC call option, ABC shares are the underlying.', gu: 'ABC કૉલ ઓપ્શન માટે ABC નો શેર મૂળ સિક્યુરિટી છે.' },
    usage: { en: 'You pick an underlying symbol to load its option chain.', gu: 'ઓપ્શન ચેઇન જોવા મૂળ સિમ્બોલ પસંદ કરો.' },
    sections: ['fo'], related: ['spot', 'futures-and-options']
  },
  {
    id: 'spot', term: 'Spot Price', category: 'term', aliases: ['Spot'], gu: 'હાજર ભાવ',
    definition: { en: 'The current cash market price of the underlying. Here it is the value at the end of the session.', gu: 'મૂળ સિક્યુરિટીનો કેશ બજાર ભાવ. અહીં તે સત્રના અંતનો આંક છે.' },
    example: { en: 'Spot ₹1,000 while the future trades at ₹1,006.', gu: 'સ્પોટ ₹1,000 અને ફ્યુચર ₹1,006.' },
    usage: { en: 'A card above the option chain, and the strike nearest to it is highlighted.', gu: 'ઓપ્શન ચેઇન ઉપરનું કાર્ડ; તેની સૌથી નજીકની સ્ટ્રાઇક હાઇલાઇટ થાય છે.' },
    sections: ['fo'], related: ['underlying', 'future', 'in-the-money']
  },
  {
    id: 'future', term: 'Future', category: 'term', aliases: ['Fut', 'Futures', 'Index Futures', 'Stock Futures'], gu: 'ફ્યુચર કોન્ટ્રાક્ટ',
    definition: { en: 'An agreement to buy or sell at a set price on a later date. Index futures are based on an index and stock futures on one share.', gu: 'ભવિષ્યની તારીખે નક્કી ભાવે ખરીદવા કે વેચવાનો કરાર. ઇન્ડેક્સ ફ્યુચર ઇન્ડેક્સ પર અને સ્ટોક ફ્યુચર એક શેર પર હોય છે.' },
    example: { en: 'Buy a future at ₹500; at ₹520 the gain is ₹20 per unit.', gu: '₹500 પર ફ્યુચર ખરીદો; ભાવ ₹520 થાય તો યુનિટ દીઠ ₹20 નફો.' },
    usage: { en: 'The nearest expiry future is shown with Spot, and futures drive the build-up table.', gu: 'સૌથી નજીકની એક્સપાયરીનો ફ્યુચર સ્પોટ સાથે દેખાય છે; બિલ્ડ-અપ ટેબલ ફ્યુચર પર આધારિત છે.' },
    sections: ['fo', 'fii-dii'], related: ['expiry', 'lot-size', 'oi-build-up']
  },
  {
    id: 'call-option', term: 'Call Option (CE)', category: 'term', aliases: ['Call', 'CE', 'Index Calls', 'Stock Calls'], gu: 'કૉલ ઓપ્શન',
    definition: { en: 'The right, but not the duty, to buy at the strike price. CE marks a European-style call, exercised only at expiry.', gu: 'સ્ટ્રાઇક ભાવે ખરીદવાનો હક, ફરજ નહીં. CE એટલે યુરોપિયન શૈલીનો કૉલ, જે ફક્ત એક્સપાયરી પર એક્સરસાઇઝ થાય.' },
    example: { en: 'A ₹500 call gains value when the price rises well above ₹500.', gu: 'ભાવ ₹500 થી સારો એવો ઉપર જાય ત્યારે ₹500 ના કૉલની કિંમત વધે.' },
    usage: { en: 'The left side of the option chain.', gu: 'ઓપ્શન ચેઇનની ડાબી બાજુ.' },
    sections: ['fo', 'fii-dii'], related: ['put-option', 'strike-price', 'premium']
  },
  {
    id: 'put-option', term: 'Put Option (PE)', category: 'term', aliases: ['Put', 'PE', 'Index Puts', 'Stock Puts'], gu: 'પુટ ઓપ્શન',
    definition: { en: 'The right, but not the duty, to sell at the strike price. PE marks a European-style put. In the option chain PE means this, not the P/E ratio.', gu: 'સ્ટ્રાઇક ભાવે વેચવાનો હક, ફરજ નહીં. PE એટલે યુરોપિયન શૈલીનો પુટ. ઓપ્શન ચેઇનમાં PE નો અર્થ આ છે, P/E રેશિયો નહીં.' },
    example: { en: 'A ₹500 put gains value when the price falls well below ₹500.', gu: 'ભાવ ₹500 થી સારો એવો નીચે જાય ત્યારે ₹500 ના પુટની કિંમત વધે.' },
    usage: { en: 'The right side of the option chain.', gu: 'ઓપ્શન ચેઇનની જમણી બાજુ.' },
    sections: ['fo', 'fii-dii'], related: ['call-option', 'strike-price', 'hedge']
  },
  {
    id: 'premium', term: 'Premium (Option Price)', category: 'term', gu: 'પ્રીમિયમ',
    definition: { en: 'The price paid to buy an option. A buyer can lose all of it, while a seller can lose much more.', gu: 'ઓપ્શન ખરીદવા ચૂકવાતી કિંમત. ખરીદનાર આખું પ્રીમિયમ ગુમાવી શકે, જ્યારે વેચનારનું નુકસાન ઘણું વધુ હોઈ શકે.' },
    example: { en: 'A premium of ₹12 on a lot of 500 costs ₹6,000.', gu: '500 ના લોટ પર ₹12 પ્રીમિયમ એટલે ₹6,000.' },
    usage: { en: 'The closing price columns of the option chain.', gu: 'ઓપ્શન ચેઇનના બંધ ભાવના કોલમ.' },
    sections: ['fo'], related: ['call-option', 'put-option', 'lot-size']
  },
  {
    id: 'option-chain', term: 'Option Chain', category: 'term', gu: 'ઓપ્શન ચેઇન',
    definition: { en: 'A table of call and put contracts at every strike for one underlying and expiry.', gu: 'એક મૂળ સિક્યુરિટી અને એક્સપાયરી માટે દરેક સ્ટ્રાઇકના કૉલ અને પુટનું ટેબલ.' },
    example: { en: 'Strikes ₹480, ₹500 and ₹520 each show a call and a put.', gu: '₹480, ₹500 અને ₹520 દરેક સ્ટ્રાઇક પર કૉલ અને પુટ દેખાય.' },
    usage: { en: 'Shows strikes around the spot price, or all strikes.', gu: 'સ્પોટ આસપાસની અથવા બધી સ્ટ્રાઇક બતાવે છે.' },
    sections: ['fo'], related: ['strike-price', 'expiry', 'open-interest']
  },
  {
    id: 'strike-price', term: 'Strike Price', category: 'term', aliases: ['Strike'], gu: 'સ્ટ્રાઇક ભાવ',
    definition: { en: 'The fixed price at which an option can be exercised.', gu: 'ઓપ્શન જે નક્કી ભાવે એક્સરસાઇઝ થઈ શકે તે.' },
    example: { en: 'In “ABC 500 CE”, 500 is the strike.', gu: '“ABC 500 CE” માં 500 સ્ટ્રાઇક છે.' },
    usage: { en: 'The middle column of the option chain.', gu: 'ઓપ્શન ચેઇનનો વચ્ચેનો કોલમ.' },
    sections: ['fo'], related: ['option-chain', 'in-the-money']
  },
  {
    id: 'expiry', term: 'Expiry', category: 'term', gu: 'મુદત પૂરી થવાની તારીખ',
    definition: { en: 'The date on which a futures or options contract ends.', gu: 'ફ્યુચર કે ઓપ્શન કોન્ટ્રાક્ટ પૂરો થવાની તારીખ.' },
    example: { en: 'An option that expires worthless leaves its buyer with a loss of the premium.', gu: 'ઓપ્શન શૂન્ય કિંમતે એક્સપાયર થાય તો ખરીદનાર પ્રીમિયમ ગુમાવે.' },
    usage: { en: 'Choose the expiry above the option chain.', gu: 'ઓપ્શન ચેઇન ઉપરથી એક્સપાયરી પસંદ કરો.' },
    sections: ['fo'], related: ['future', 'option-chain', 'rollover']
  },
  {
    id: 'lot-size', term: 'Lot Size', category: 'term', gu: 'લોટ સાઇઝ',
    definition: { en: 'The fixed number of units in one contract.', gu: 'એક કોન્ટ્રાક્ટમાં રહેલા યુનિટની નક્કી સંખ્યા.' },
    example: { en: 'With a lot of 250, a ₹4 price move changes one contract by ₹1,000.', gu: '250 ના લોટમાં ₹4 ની ચાલથી એક કોન્ટ્રાક્ટમાં ₹1,000 નો ફેર પડે.' },
    usage: { en: 'A card above the option chain.', gu: 'ઓપ્શન ચેઇન ઉપરનું કાર્ડ.' },
    sections: ['fo'], related: ['future', 'premium']
  },
  {
    id: 'in-the-money', term: 'In-the-Money (ITM)', category: 'term', aliases: ['ITM'], gu: 'ઇન-ધ-મની',
    definition: { en: 'An option that would have value if exercised now: a call with strike below the price, or a put with strike above it.', gu: 'હમણાં એક્સરસાઇઝ કરતાં કિંમત ધરાવતો ઓપ્શન: ભાવથી નીચી સ્ટ્રાઇકનો કૉલ અથવા ઊંચી સ્ટ્રાઇકનો પુટ.' },
    example: { en: 'Price ₹500: the ₹480 call and the ₹520 put are in-the-money.', gu: 'ભાવ ₹500 હોય તો ₹480 નો કૉલ અને ₹520 નો પુટ ઇન-ધ-મની.' },
    usage: { en: 'These cells are shaded in the option chain.', gu: 'ઓપ્શન ચેઇનમાં આ ખાના છાયાંકિત હોય છે.' },
    sections: ['fo'], related: ['strike-price', 'spot']
  },
  {
    id: 'open-interest', term: 'Open Interest (OI)', category: 'term', aliases: ['OI', 'Highest Call OI', 'Highest Put OI'], gu: 'ઓપન ઇન્ટરેસ્ટ',
    definition: { en: 'The number of contracts still open and not yet closed or settled.', gu: 'હજુ બંધ કે સેટલ ન થયેલા કોન્ટ્રાક્ટની સંખ્યા.' },
    example: { en: 'A new buyer and new seller add 1 to OI; when both later close out, OI falls by 1.', gu: 'નવો ખરીદનાર અને નવો વેચનાર મળે તો OI 1 વધે; પછી બંને બંધ કરે તો 1 ઘટે.' },
    usage: { en: 'Option chain, highest OI strikes, build-up table and participant positions.', gu: 'ઓપ્શન ચેઇન, સૌથી વધુ OI વાળી સ્ટ્રાઇક, બિલ્ડ-અપ ટેબલ અને પાર્ટિસિપન્ટ પોઝિશન.' },
    sections: ['fo', 'fii-dii'], related: ['oi-change', 'pcr', 'max-pain', 'volume']
  },
  {
    id: 'oi-change', term: 'Change in OI', category: 'term', aliases: ['Chg OI', 'OI Change %'], gu: 'OI માં ફેરફાર',
    definition: { en: 'How many open contracts were added or removed compared with the previous session.', gu: 'અગાઉના સત્રની સરખામણીએ કેટલા ખુલ્લા કોન્ટ્રાક્ટ ઉમેરાયા કે ઘટ્યા.' },
    example: { en: 'OI from 1,000 to 1,200 is +200, or +20%.', gu: 'OI 1,000 થી 1,200 થાય તો +200, એટલે +20%.' },
    usage: { en: 'Percentage is change ÷ previous OI × 100.', gu: 'ટકાવારી = ફેરફાર ÷ અગાઉનો OI × 100.' },
    sections: ['fo'], related: ['open-interest', 'oi-build-up']
  },
  {
    id: 'pcr', term: 'PCR', category: 'abbreviation', fullForm: 'Put-Call Ratio', aliases: ['PCR (OI)', 'PCR (Volume)'], gu: 'પુટ-કૉલ ગુણોત્તર',
    definition: { en: 'Puts divided by calls, measured by open interest or by volume. On its own it does not predict direction.', gu: 'ઓપન ઇન્ટરેસ્ટ કે વોલ્યુમ પ્રમાણે પુટને કૉલથી ભાગતાં મળે. ફક્ત તેના આધારે દિશા નક્કી થતી નથી.' },
    example: { en: '12,000 put OI and 10,000 call OI gives a PCR of 1.2.', gu: 'પુટ OI 12,000 અને કૉલ OI 10,000 તો PCR 1.2.' },
    usage: { en: 'Cards above the option chain and a column in the build-up table.', gu: 'ઓપ્શન ચેઇન ઉપરના કાર્ડ અને બિલ્ડ-અપ ટેબલનો કોલમ.' },
    sections: ['fo'], related: ['open-interest', 'call-option', 'put-option']
  },
  {
    id: 'max-pain', term: 'Max Pain', category: 'term', gu: 'મેક્સ પેઇન',
    definition: { en: 'The strike at which option sellers would pay out the least in total if the contract expired there. It is a calculation, not a price forecast.', gu: 'જે સ્ટ્રાઇક પર એક્સપાયરી થાય તો ઓપ્શન વેચનારને કુલ સૌથી ઓછું ચૂકવવું પડે. આ ગણતરી છે, ભાવની આગાહી નહીં.' },
    example: { en: 'If total payout is smallest at ₹500, max pain is ₹500.', gu: 'કુલ ચૂકવણી ₹500 પર સૌથી ઓછી હોય તો મેક્સ પેઇન ₹500.' },
    usage: { en: 'Calculated from the call and put open interest of the selected expiry.', gu: 'પસંદ કરેલી એક્સપાયરીના કૉલ અને પુટ OI પરથી ગણાય છે.' },
    sections: ['fo'], related: ['open-interest', 'strike-price']
  },
  {
    id: 'oi-build-up', term: 'OI Build-up', category: 'term', aliases: ['Unchanged'], gu: 'OI બિલ્ડ-અપ',
    definition: { en: 'A reading that combines price direction with change in open interest to describe what positions were doing.', gu: 'પોઝિશનમાં શું થયું તે સમજવા ભાવની દિશા અને OI ના ફેરફારને સાથે જોવાની રીત.' },
    example: { en: 'Price up with OI up is called a long build-up.', gu: 'ભાવ અને OI બંને વધે તો લોંગ બિલ્ડ-અપ કહેવાય.' },
    usage: { en: 'Uses the nearest future’s price change and OI change summed over all expiries. If either is zero the signal is “Unchanged”.', gu: 'નજીકના ફ્યુચરના ભાવ ફેરફાર અને બધી એક્સપાયરીના કુલ OI ફેરફાર પર આધારિત. બેમાંથી કોઈ શૂન્ય હોય તો “Unchanged”.' },
    sections: ['fo'], related: ['long-build-up', 'short-build-up', 'short-covering', 'long-unwinding']
  },
  {
    id: 'long-build-up', term: 'Long Build-up', category: 'term', gu: 'લોંગ બિલ્ડ-અપ',
    definition: { en: 'Price rises and open interest rises: new positions are being added as the price goes up.', gu: 'ભાવ અને OI બંને વધે: ભાવ વધતાં નવી પોઝિશન ઉમેરાય છે.' },
    example: { en: 'Price +2% and OI +10%.', gu: 'ભાવ +2% અને OI +10%.' },
    usage: { en: 'One of the signal filters in the build-up table.', gu: 'બિલ્ડ-અપ ટેબલનું એક સિગ્નલ ફિલ્ટર.' },
    sections: ['fo'], related: ['oi-build-up', 'long', 'bullish']
  },
  {
    id: 'short-build-up', term: 'Short Build-up', category: 'term', gu: 'શોર્ટ બિલ્ડ-અપ',
    definition: { en: 'Price falls and open interest rises: new positions are being added as the price goes down.', gu: 'ભાવ ઘટે અને OI વધે: ભાવ ઘટતાં નવી પોઝિશન ઉમેરાય છે.' },
    example: { en: 'Price −2% and OI +10%.', gu: 'ભાવ −2% અને OI +10%.' },
    usage: { en: 'One of the signal filters in the build-up table.', gu: 'બિલ્ડ-અપ ટેબલનું એક સિગ્નલ ફિલ્ટર.' },
    sections: ['fo'], related: ['oi-build-up', 'short', 'bearish']
  },
  {
    id: 'short-covering', term: 'Short Covering', category: 'term', gu: 'શોર્ટ કવરિંગ',
    definition: { en: 'Price rises while open interest falls: short sellers are buying back to close.', gu: 'ભાવ વધે અને OI ઘટે: શોર્ટ કરનારા પોઝિશન બંધ કરવા પાછી ખરીદી કરે છે.' },
    example: { en: 'Price +3% and OI −8%.', gu: 'ભાવ +3% અને OI −8%.' },
    usage: { en: 'One of the signal filters in the build-up table.', gu: 'બિલ્ડ-અપ ટેબલનું એક સિગ્નલ ફિલ્ટર.' },
    sections: ['fo'], related: ['oi-build-up', 'short', 'short-selling']
  },
  {
    id: 'long-unwinding', term: 'Long Unwinding', category: 'term', gu: 'લોંગ અનવાઇન્ડિંગ',
    definition: { en: 'Price falls while open interest falls: holders of long positions are selling to get out.', gu: 'ભાવ અને OI બંને ઘટે: લોંગ પોઝિશન વાળા બહાર નીકળવા વેચે છે.' },
    example: { en: 'Price −3% and OI −8%.', gu: 'ભાવ −3% અને OI −8%.' },
    usage: { en: 'One of the signal filters in the build-up table.', gu: 'બિલ્ડ-અપ ટેબલનું એક સિગ્નલ ફિલ્ટર.' },
    sections: ['fo'], related: ['oi-build-up', 'long', 'square-off']
  },
  {
    id: 'rollover', term: 'Rollover', category: 'term', gu: 'રોલઓવર',
    definition: { en: 'Closing a position in an expiring contract and opening the same one in a later expiry.', gu: 'પૂરી થતી એક્સપાયરીની પોઝિશન બંધ કરી પછીની એક્સપાયરીમાં તેવી જ પોઝિશન ખોલવી.' },
    example: { en: 'Sell this month’s future and buy next month’s.', gu: 'આ મહિનાનો ફ્યુચર વેચી આવતા મહિનાનો ખરીદવો.' },
    usage: { en: 'The build-up table adds OI across expiries so rollover does not look like unwinding.', gu: 'રોલઓવર અનવાઇન્ડિંગ જેવું ન લાગે તે માટે બિલ્ડ-અપ ટેબલ બધી એક્સપાયરીનો OI જોડે છે.' },
    sections: ['fo'], related: ['expiry', 'open-interest']
  },

  // ---- Verbs and actions --------------------------------------------
  {
    id: 'buy', term: 'Buy', category: 'action', aliases: ['Bought', 'Buy Contracts'], gu: 'ખરીદવું',
    definition: { en: 'To pay for a security or contract and take it.', gu: 'રકમ ચૂકવી સિક્યુરિટી કે કોન્ટ્રાક્ટ લેવો.' },
    example: { en: 'Buy 10 shares at ₹100 for ₹1,000 plus charges.', gu: '₹100 પર 10 શેર ખરીદો: ₹1,000 અને ચાર્જ.' },
    usage: { en: 'Deal type filter, FII/DII buy values and derivative statistics.', gu: 'ડીલ પ્રકાર ફિલ્ટર, FII/DII ખરીદ રકમ અને ડેરિવેટિવ આંકડા.' },
    sections: ['deals', 'fii-dii'], related: ['sell', 'long', 'net-buyer']
  },
  {
    id: 'sell', term: 'Sell', category: 'action', aliases: ['Sold', 'Sell Contracts'], gu: 'વેચવું',
    definition: { en: 'To give up a security or contract in return for money.', gu: 'રકમના બદલામાં સિક્યુરિટી કે કોન્ટ્રાક્ટ આપી દેવો.' },
    example: { en: 'Sell those 10 shares at ₹110 and receive ₹1,100 less charges.', gu: 'તે 10 શેર ₹110 પર વેચો: ચાર્જ બાદ ₹1,100 મળે.' },
    usage: { en: 'Deal type filter, FII/DII sell values and derivative statistics.', gu: 'ડીલ પ્રકાર ફિલ્ટર, FII/DII વેચાણ રકમ અને ડેરિવેટિવ આંકડા.' },
    sections: ['deals', 'fii-dii'], related: ['buy', 'short', 'net-buyer']
  },
  {
    id: 'long', term: 'Go Long (Long Position)', category: 'action', aliases: ['Long'], gu: 'લોંગ જવું (તેજીની પોઝિશન)',
    definition: { en: 'To buy first, expecting to gain if the price rises.', gu: 'ભાવ વધશે તો નફો થશે એવી ધારણાએ પહેલા ખરીદવું.' },
    example: { en: 'Buy at ₹200 and sell at ₹215 for ₹15 before costs.', gu: '₹200 પર ખરીદી ₹215 પર વેચો તો ખર્ચ પહેલા ₹15 નફો.' },
    usage: { en: 'Appears in net contracts and long build-up.', gu: 'નેટ કોન્ટ્રાક્ટ અને લોંગ બિલ્ડ-અપમાં દેખાય છે.' },
    sections: ['fii-dii', 'fo'], related: ['short', 'long-build-up', 'net-contracts']
  },
  {
    id: 'short', term: 'Go Short (Short Position)', category: 'action', aliases: ['Short'], gu: 'શોર્ટ જવું (મંદીની પોઝિશન)',
    definition: { en: 'To sell first, expecting to buy back cheaper. The loss can be very large if the price rises.', gu: 'સસ્તામાં પાછું ખરીદવાની ધારણાએ પહેલા વેચવું. ભાવ વધે તો નુકસાન ખૂબ મોટું થઈ શકે.' },
    example: { en: 'Sell a future at ₹200 and buy it back at ₹185.', gu: '₹200 પર ફ્યુચર વેચી ₹185 પર પાછો ખરીદવો.' },
    usage: { en: 'Appears in net contracts, short build-up and short selling.', gu: 'નેટ કોન્ટ્રાક્ટ, શોર્ટ બિલ્ડ-અપ અને શોર્ટ સેલિંગમાં દેખાય છે.' },
    sections: ['fii-dii', 'fo', 'security-terminal'], related: ['long', 'short-selling', 'short-covering']
  },
  {
    id: 'hold', term: 'Hold', category: 'action', gu: 'રાખી મૂકવું',
    definition: { en: 'To keep what you own, neither buying more nor selling.', gu: 'વધુ ખરીદ્યા કે વેચ્યા વિના જે છે તે રાખવું.' },
    example: { en: 'Keeping shares for two years through ups and downs.', gu: 'ઉતાર-ચઢાવ વચ્ચે બે વર્ષ સુધી શેર રાખવા.' },
    sections: [], related: ['buy', 'sell']
  },
  {
    id: 'hedge', term: 'Hedge', category: 'action', gu: 'જોખમ સામે રક્ષણ લેવું',
    definition: { en: 'To take a second position that reduces the loss if the first one goes wrong. It has a cost.', gu: 'પહેલી પોઝિશન ખોટી પડે તો નુકસાન ઘટાડવા બીજી પોઝિશન લેવી. તેનો ખર્ચ હોય છે.' },
    example: { en: 'Owning shares and buying a put to limit the downside.', gu: 'શેર રાખીને ઘટાડાથી બચવા પુટ ખરીદવો.' },
    sections: [], related: ['put-option', 'future']
  },
  {
    id: 'accumulate', term: 'Accumulate', category: 'action', gu: 'ધીમે ધીમે ભેગું કરવું',
    definition: { en: 'To buy in small parts over time and build a larger holding.', gu: 'સમય જતાં થોડું-થોડું ખરીદી મોટો હિસ્સો બનાવવો.' },
    example: { en: 'Buying 20 shares every month for a year.', gu: 'એક વર્ષ સુધી દર મહિને 20 શેર ખરીદવા.' },
    sections: [], related: ['buy', 'distribute', 'delivery-percentage']
  },
  {
    id: 'distribute', term: 'Distribute', category: 'action', gu: 'ધીમે ધીમે વેચી કાઢવું',
    definition: { en: 'To sell a large holding in small parts over time, often to avoid pushing the price down.', gu: 'ભાવ ન ગગડે તે માટે મોટો હિસ્સો સમય જતાં થોડો-થોડો વેચવો.' },
    example: { en: 'Selling 1,00,000 shares across several weeks.', gu: '1,00,000 શેર ઘણા અઠવાડિયામાં વેચવા.' },
    sections: [], related: ['sell', 'accumulate']
  },
  {
    id: 'square-off', term: 'Square Off', category: 'action', gu: 'સોદો સરભર કરવો',
    definition: { en: 'To close an open position by doing the opposite trade.', gu: 'ઊલટો સોદો કરીને ખુલ્લી પોઝિશન બંધ કરવી.' },
    example: { en: 'Bought 100 shares in the morning and sold 100 before close.', gu: 'સવારે 100 શેર ખરીદી બંધ થાય તે પહેલા 100 વેચવા.' },
    sections: [], related: ['intraday', 'long-unwinding', 'short-covering']
  },
  {
    id: 'stop-loss', term: 'Stop Loss', category: 'action', gu: 'નુકસાન રોકવાનો ઓર્ડર',
    definition: { en: 'An order or rule to exit at a chosen price to limit loss. A fast-moving price can fill it at a worse level.', gu: 'નુકસાન મર્યાદિત કરવા નક્કી ભાવે બહાર નીકળવાનો ઓર્ડર. ઝડપી બજારમાં સોદો વધુ ખરાબ ભાવે થઈ શકે.' },
    example: { en: 'Buy at ₹100 with a stop loss at ₹95.', gu: '₹100 પર ખરીદી ₹95 નો સ્ટોપ લોસ મૂકવો.' },
    sections: [], related: ['sell', 'volatility']
  },
  {
    id: 'bullish', term: 'Bullish', category: 'term', gu: 'તેજીનું વલણ',
    definition: { en: 'Expecting or showing a rise in price.', gu: 'ભાવ વધવાની ધારણા કે સંકેત.' },
    example: { en: '“I am bullish on ABC” means the speaker expects it to rise.', gu: '“ABC પર તેજી છે” એટલે ભાવ વધવાની ધારણા.' },
    sections: [], related: ['bearish', 'long']
  },
  {
    id: 'bearish', term: 'Bearish', category: 'term', gu: 'મંદીનું વલણ',
    definition: { en: 'Expecting or showing a fall in price.', gu: 'ભાવ ઘટવાની ધારણા કે સંકેત.' },
    example: { en: '“The market looks bearish” means a fall is expected.', gu: '“બજારમાં મંદી લાગે છે” એટલે ઘટાડાની ધારણા.' },
    sections: [], related: ['bullish', 'short']
  }
];
