// 获取ETF实时行情（新浪财经数据源）
const https = require('https');

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers, body: '' };
    }

    const ticker = event.queryStringParameters?.ticker || '513500';
    
    // 新浪财经ETF代码映射
    const market = (ticker.startsWith('51') || ticker.startsWith('56')) ? 'sh' : 'sz';
    const sinaCode = `${market}${ticker}`;
    const url = `https://hq.sinajs.cn/list=${sinaCode}`;

    try {
        const data = await fetchSinaData(url);
        const match = data.match(/"([^"]*)"/);
        
        if (!match) throw new Error('解析失败');

        const fields = match[1].split(',');
        
        const result = {
            code: ticker,
            name: fields[0],
            lastPrice: parseFloat(fields[1]),
            open: parseFloat(fields[2]),
            high: parseFloat(fields[3]),
            low: parseFloat(fields[4]),
            prevClose: parseFloat(fields[5]),
            volume: parseInt(fields[8]) || 0,
            amount: parseFloat(fields[9]) || 0,
            change: parseFloat((fields[1] - fields[5]).toFixed(3)),
            changePercent: parseFloat(((fields[1] - fields[5]) / fields[5] * 100).toFixed(2))
        };

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true, data: result })
        };
    } catch (error) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ success: false, error: error.message, fallback: true })
        };
    }
};

function fetchSinaData(url) {
    return new Promise((resolve, reject) => {
        const options = {
            headers: {
                'Referer': 'https://finance.sina.com.cn',
                'User-Agent': 'Mozilla/5.0'
            }
        };
        https.get(url, options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(data));
            res.on('error', reject);
        }).on('error', reject);
    });
}